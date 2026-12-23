# Ambush — juegos para grupos

**Creator**: Sergio Lopez Feito — 2025

Proyecto React + Vite + Tailwind para juegos de grupo, con una app Android empaquetada con Capacitor.

Pasos rápidos (PowerShell):

```powershell
cd "C:\Users\sergi\Desktop\MisCosas\Planes y utiles\impostor"
npm install
npm run dev
```

Notas:
- Usa Tailwind CSS. Si usas VS Code instala las recomendaciones en `.vscode/extensions.json`.
- El código de la app vive en `src/`; `npx cap sync android` copia el build web al proyecto Android.
- `npm run build` genera la web de GitHub Pages; `npm run build:android` genera los recursos con rutas locales para el APK.
- GitHub Pages publica la versión web. Las versiones Android se publican como APK en GitHub Releases.

## Publicar una versión Android

La primera vez, crea una clave de firma y guárdala fuera del repositorio. No pierdas esta clave: Android la necesita para permitir instalar actualizaciones sobre la app ya instalada.

En PowerShell:

```powershell
keytool -genkeypair -v -keystore "$HOME\.android\impostor-release.keystore" -alias impostor -keyalg RSA -keysize 2048 -validity 10000
[Convert]::ToBase64String([IO.File]::ReadAllBytes("$HOME\.android\impostor-release.keystore")) | Set-Clipboard
```

Conserva la misma clave y contraseña para todas las versiones. En este equipo la contraseña se guarda fuera del repositorio en `$HOME\.android\impostor-release-password.txt`.

En GitHub, abre **Settings → Secrets and variables → Actions** y crea estos secretos:

- `ANDROID_KEYSTORE_BASE64`: el contenido copiado al portapapeles.
- `ANDROID_KEYSTORE_PASSWORD`: la contraseña guardada en el archivo indicado arriba.
- `ANDROID_KEY_ALIAS`: `impostor`.
- `ANDROID_KEY_PASSWORD`: la misma contraseña.

Para copiar los valores en PowerShell sin mostrarlos en pantalla:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("$HOME\.android\impostor-release.keystore")) | Set-Clipboard
Get-Content "$HOME\.android\impostor-release-password.txt" | Set-Clipboard
```

Para publicar una actualización:

1. Actualiza la versión de `package.json` y `package-lock.json`, por ejemplo con `npm version patch --no-git-tag-version`.
2. Confirma y sube esos cambios a `main`.
3. Crea y sube una etiqueta que coincida con la versión, por ejemplo `git tag v0.1.1` y `git push origin v0.1.1`.
4. GitHub Actions compilará el APK firmado y lo adjuntará a una GitHub Release. La app consulta las releases y ofrece descargar la nueva versión; Android todavía pedirá confirmar la instalación.
