// storage.js
// Funciones para guardar y leer datos con el plugin Preferences de Capacitor.
// En el navegador (npm run dev) Preferences usa localStorage por debajo,
// y en Android usa SharedPreferences, asi que el mismo codigo sirve para los dos.

import { Preferences } from '@capacitor/preferences';

const CLAVE_HISTORIAL = 'historial';
const CLAVE_AJUSTES = 'ajustes';

// valores por defecto si es la primera vez que se abre la app
const AJUSTES_POR_DEFECTO = {
  objetivo: 8, // vasos de 250ml = 2 litros
  agitar: true,
};

/**
 * Devuelve la fecha de hoy como texto "AAAA-MM-DD" en hora local.
 * (Al principio usaba toISOString() pero eso va en UTC y de noche
 * me cambiaba de dia antes de tiempo)
 */
export function fechaHoy() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

/**
 * Lee el historial completo. Es un objeto del tipo { "2026-12-07": 5, ... }
 */
export async function leerHistorial() {
  const { value } = await Preferences.get({ key: CLAVE_HISTORIAL });
  if (!value) return {};
  try {
    return JSON.parse(value);
  } catch (e) {
    console.warn('Historial corrupto, empiezo de cero', e);
    return {};
  }
}

export async function guardarHistorial(historial) {
  await Preferences.set({
    key: CLAVE_HISTORIAL,
    value: JSON.stringify(historial),
  });
}

/**
 * Devuelve los vasos de hoy
 */
export async function leerVasosHoy() {
  const historial = await leerHistorial();
  return historial[fechaHoy()] || 0;
}

/**
 * Guarda los vasos de hoy en el historial
 */
export async function guardarVasosHoy(vasos) {
  const historial = await leerHistorial();
  historial[fechaHoy()] = vasos;
  await guardarHistorial(historial);
}

export async function leerAjustes() {
  const { value } = await Preferences.get({ key: CLAVE_AJUSTES });
  if (!value) return { ...AJUSTES_POR_DEFECTO };
  // mezclo con los de por defecto por si en el futuro anado mas ajustes
  return { ...AJUSTES_POR_DEFECTO, ...JSON.parse(value) };
}

export async function guardarAjustes(ajustes) {
  await Preferences.set({
    key: CLAVE_AJUSTES,
    value: JSON.stringify(ajustes),
  });
}
