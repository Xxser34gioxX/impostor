import React from 'react';

export function NavHost({ route, routes, fallback = null }) {
  const Screen = routes[route];
  if (!Screen) return fallback;
  return <Screen />;
}