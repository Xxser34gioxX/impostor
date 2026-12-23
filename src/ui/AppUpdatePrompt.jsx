import React, { useEffect, useState } from 'react';
import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';

const RELEASE_API = 'https://api.github.com/repos/Xxser34gioxX/impostor/releases/latest';
const RELEASE_PATH_PREFIX = '/Xxser34gioxX/impostor/releases/download/';
const APK_NAME = 'impostor.apk';
const CHECK_INTERVAL_MS = 12 * 60 * 60 * 1000;
const CHECKED_AT_KEY = `impostor.update-check.${__APP_VERSION__}`;

function parseVersion(version) {
  const match = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[\da-z.-]+)?(?:\+[\da-z.-]+)?$/i.exec(version);
  if (!match) return null;

  return match.slice(1, 4).map(Number);
}

function isNewerVersion(candidate, current) {
  const candidateParts = parseVersion(candidate);
  const currentParts = parseVersion(current);
  if (!candidateParts || !currentParts) return false;

  for (let index = 0; index < candidateParts.length; index += 1) {
    if (candidateParts[index] !== currentParts[index]) {
      return candidateParts[index] > currentParts[index];
    }
  }

  return false;
}

export default function AppUpdatePrompt() {
  const [release, setRelease] = useState(null);
  const [checkError, setCheckError] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const lastCheckedAt = Number(localStorage.getItem(CHECKED_AT_KEY) || 0);
    if (Date.now() - lastCheckedAt < CHECK_INTERVAL_MS) return undefined;

    const controller = new AbortController();

    async function checkForUpdates() {
      try {
        const response = await fetch(RELEASE_API, {
          headers: { Accept: 'application/vnd.github+json' },
          cache: 'no-store',
          signal: controller.signal,
        });

        if (response.status === 404) {
          localStorage.setItem(CHECKED_AT_KEY, String(Date.now()));
          return;
        }
        if (!response.ok) {
          throw new Error(`GitHub respondió con HTTP ${response.status}`);
        }

        const latest = await response.json();
        if (typeof latest.tag_name !== 'string' || !Array.isArray(latest.assets)) {
          throw new Error('La información de la release de GitHub no es válida');
        }

        localStorage.setItem(CHECKED_AT_KEY, String(Date.now()));
        if (!isNewerVersion(latest.tag_name, __APP_VERSION__)) return;

        const apk = latest.assets.find((asset) => asset.name === APK_NAME);
        if (!apk || typeof apk.browser_download_url !== 'string') {
          throw new Error(`La release ${latest.tag_name} no incluye ${APK_NAME}`);
        }

        const downloadUrl = new URL(apk.browser_download_url);
        if (
          downloadUrl.protocol !== 'https:' ||
          downloadUrl.hostname !== 'github.com' ||
          !downloadUrl.pathname.toLowerCase().startsWith(RELEASE_PATH_PREFIX.toLowerCase())
        ) {
          throw new Error('La URL de descarga de la release no es válida');
        }

        setRelease({ version: latest.tag_name.replace(/^v/, ''), downloadUrl: downloadUrl.href });
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('No se pudo comprobar si hay actualizaciones:', error);
        setCheckError(true);
      }
    }

    checkForUpdates();
    return () => controller.abort();
  }, [retryCount]);

  async function downloadUpdate() {
    try {
      await Browser.open({ url: release.downloadUrl });
      setDownloadError(false);
    } catch (error) {
      console.error('No se pudo abrir la descarga de la actualización:', error);
      setDownloadError(true);
    }
  }

  if (release) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4">
        <section
          aria-labelledby="app-update-title"
          aria-modal="true"
          className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 text-slate-900 shadow-2xl"
          role="dialog"
        >
          <div className="space-y-2">
            <h2 className="text-xl font-bold" id="app-update-title">
              Hay una versión nueva
            </h2>
            <p className="text-sm text-slate-600">
              La versión {release.version} está disponible. ¿Quieres descargarla?
            </p>
            <p className="text-xs text-slate-500">
              {Capacitor.isNativePlatform()
                ? 'Se abrirá la descarga del APK. Android te pedirá confirmar la instalación.'
                : 'Se abrirá GitHub para descargar el APK de Android.'}
            </p>
          </div>
          {downloadError && (
            <p className="text-sm text-red-700" role="alert">
              No se pudo abrir la descarga. Comprueba tu conexión e inténtalo de nuevo.
            </p>
          )}
          <div className="flex justify-end gap-3">
            <button
              className="rounded-lg px-4 py-2 font-medium text-slate-600 hover:bg-slate-100"
              onClick={() => setRelease(null)}
              type="button"
            >
              Ahora no
            </button>
            <button
              className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700"
              onClick={downloadUpdate}
              type="button"
            >
              Descargar
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (!checkError) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-[100] mx-auto flex max-w-lg items-center justify-between gap-3 rounded-xl bg-slate-900 p-4 text-sm text-white shadow-xl">
      <p role="status">No se pudo comprobar si hay actualizaciones. Revisa tu conexión.</p>
      <div className="flex shrink-0 gap-2">
        <button
          className="rounded-lg bg-white/10 px-3 py-2 hover:bg-white/20"
          onClick={() => setCheckError(false)}
          type="button"
        >
          Cerrar
        </button>
        <button
          className="rounded-lg bg-indigo-500 px-3 py-2 font-semibold hover:bg-indigo-400"
          onClick={() => {
            setCheckError(false);
            setRetryCount((count) => count + 1);
          }}
          type="button"
        >
          Reintentar
        </button>
      </div>
    </div>
  );
}
