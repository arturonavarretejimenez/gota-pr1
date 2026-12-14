// nativo.js
// Aqui junto todo lo que usa funcionalidades nativas del movil:
//  - Haptics -> vibracion
//  - Motion  -> acelerometro (para inclinar el agua y detectar si se agita el movil)

import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Motion } from '@capacitor/motion';

// ---------- VIBRACION ----------

// vibracion corta cuando se anade un vaso
export async function vibrarVaso() {
  try {
    await Haptics.impact({ style: ImpactStyle.Medium });
  } catch (e) {
    // en el navegador del PC no hay vibracion, no pasa nada
    console.log('Haptics no disponible', e);
  }
}

// vibracion mas suave al quitar un vaso
export async function vibrarQuitar() {
  try {
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch (e) {
    console.log('Haptics no disponible', e);
  }
}

// vibracion "de exito" cuando se llega al objetivo del dia
export async function vibrarObjetivo() {
  try {
    await Haptics.notification({ type: NotificationType.Success });
    // le pongo una vibracion larga despues porque en mi movil la de
    // notification casi no se notaba
    setTimeout(() => Haptics.vibrate({ duration: 400 }), 300);
  } catch (e) {
    console.log('Haptics no disponible', e);
  }
}

// ---------- ACELEROMETRO ----------

// ultima lectura del acelerometro, la usa el sketch para inclinar el agua
export const inclinacion = { x: 0, y: 0 };

const UMBRAL_AGITAR = 18; // m/s2, lo he ido ajustando probando en el movil
const ESPERA_AGITAR = 1500; // ms entre un "agitar" y el siguiente
let ultimoAgitado = 0;
let listener = null;

/**
 * Empieza a escuchar el acelerometro.
 * @param {Function} alAgitar funcion que se llama cuando se detecta que se agita el movil
 */
export async function iniciarAcelerometro(alAgitar) {
  // en iOS hay que pedir permiso (en Android no hace falta).
  // Lo dejo preparado aunque yo solo he probado en Android.
  if (typeof DeviceMotionEvent !== 'undefined' &&
      typeof DeviceMotionEvent.requestPermission === 'function') {
    try {
      await DeviceMotionEvent.requestPermission();
    } catch (e) {
      console.warn('Permiso de movimiento denegado', e);
      return;
    }
  }

  listener = await Motion.addListener('accel', (evento) => {
    const g = evento.accelerationIncludingGravity;
    if (!g) return;

    // guardo la inclinacion (con gravedad) para el dibujo
    inclinacion.x = g.x || 0;
    inclinacion.y = g.y || 0;

    // para detectar agitar uso la aceleracion SIN gravedad si existe
    const a = evento.acceleration;
    let fuerza;
    if (a && a.x !== null && a.x !== undefined) {
      fuerza = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
    } else {
      // algunos moviles no la dan, entonces resto la gravedad aprox (9.81)
      fuerza = Math.abs(Math.sqrt(g.x * g.x + g.y * g.y + g.z * g.z) - 9.81);
    }

    const ahora = Date.now();
    if (fuerza > UMBRAL_AGITAR && ahora - ultimoAgitado > ESPERA_AGITAR) {
      ultimoAgitado = ahora;
      alAgitar();
    }
  });
}

export async function pararAcelerometro() {
  if (listener) {
    await listener.remove();
    listener = null;
  }
}
