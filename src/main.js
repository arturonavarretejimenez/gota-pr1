// main.js
// Punto de entrada de la app. Une la interfaz (botones, textos),
// el almacenamiento, las funciones nativas y el sketch de p5.

import './style.css';
import { crearSketch } from './sketch.js';
import {
  leerVasosHoy,
  guardarVasosHoy,
  leerAjustes,
  guardarAjustes,
  leerHistorial,
  fechaHoy,
} from './storage.js';
import {
  vibrarVaso,
  vibrarQuitar,
  vibrarObjetivo,
  iniciarAcelerometro,
  pararAcelerometro,
} from './nativo.js';

// estado compartido con el sketch
const estado = {
  vasos: 0,
  objetivo: 8,
  agitar: true,
  dia: fechaHoy(),
};

// elementos del DOM
const contador = document.getElementById('contador');
const mensaje = document.getElementById('mensaje');
const fecha = document.getElementById('fecha');
const panel = document.getElementById('panel-ajustes');
const inputObjetivo = document.getElementById('input-objetivo');
const checkAgitar = document.getElementById('check-agitar');
const listaHistorial = document.getElementById('historial');

// mensajes segun el progreso
function textoMensaje() {
  const progreso = estado.vasos / estado.objetivo;
  if (progreso >= 1) return '¡Objetivo cumplido! 💧';
  if (progreso >= 0.75) return 'Ya casi lo tienes';
  if (progreso >= 0.5) return 'Vas por la mitad, sigue así';
  if (progreso > 0) return 'Buen comienzo';
  return 'Agita el móvil o pulsa + para añadir un vaso';
}

function actualizarTexto() {
  const litros = (estado.vasos * 0.25).toFixed(2).replace('.', ',');
  contador.textContent = `${estado.vasos} / ${estado.objetivo} vasos (${litros} L)`;
  mensaje.textContent = textoMensaje();
}

function mostrarFecha() {
  const opciones = { weekday: 'long', day: 'numeric', month: 'long' };
  fecha.textContent = new Date().toLocaleDateString('es-ES', opciones);
}

// ---------- acciones ----------

async function anadirVaso() {
  comprobarCambioDia();
  const antes = estado.vasos;
  estado.vasos++;
  actualizarTexto();
  await guardarVasosHoy(estado.vasos);

  // si justo ahora se llega al objetivo, vibracion especial
  if (antes < estado.objetivo && estado.vasos >= estado.objetivo) {
    vibrarObjetivo();
  } else {
    vibrarVaso();
  }
}

async function quitarVaso() {
  if (estado.vasos <= 0) return;
  estado.vasos--;
  actualizarTexto();
  await guardarVasosHoy(estado.vasos);
  vibrarQuitar();
}

// si la app se queda abierta y pasa la medianoche, empezamos el dia en 0
function comprobarCambioDia() {
  const hoy = fechaHoy();
  if (hoy !== estado.dia) {
    estado.dia = hoy;
    estado.vasos = 0;
    mostrarFecha();
  }
}

// ---------- ajustes ----------

async function abrirAjustes() {
  inputObjetivo.value = estado.objetivo;
  checkAgitar.checked = estado.agitar;

  // historial de los ultimos 7 dias guardados
  const historial = await leerHistorial();
  const dias = Object.keys(historial).sort().reverse().slice(0, 7);
  listaHistorial.innerHTML = '';
  if (dias.length === 0) {
    listaHistorial.innerHTML = '<li>Todavía no hay datos</li>';
  }
  dias.forEach((dia) => {
    const li = document.createElement('li');
    const vasos = historial[dia];
    const ok = vasos >= estado.objetivo ? ' ✔' : '';
    li.innerHTML = `<span>${dia}</span><span>${vasos} vasos${ok}</span>`;
    listaHistorial.appendChild(li);
  });

  panel.classList.remove('oculto');
}

async function cerrarAjustes() {
  let nuevoObjetivo = parseInt(inputObjetivo.value, 10);
  // validacion simple
  if (isNaN(nuevoObjetivo) || nuevoObjetivo < 1) nuevoObjetivo = 1;
  if (nuevoObjetivo > 20) nuevoObjetivo = 20;

  estado.objetivo = nuevoObjetivo;
  estado.agitar = checkAgitar.checked;
  await guardarAjustes({ objetivo: estado.objetivo, agitar: estado.agitar });

  // activar o desactivar el acelerometro para agitar
  await configurarAgitar();

  actualizarTexto();
  panel.classList.add('oculto');
}

// el acelerometro siempre se usa para inclinar el agua,
// pero solo se anade vaso al agitar si esta activado en ajustes
async function configurarAgitar() {
  await pararAcelerometro();
  await iniciarAcelerometro(() => {
    if (estado.agitar && panel.classList.contains('oculto')) {
      anadirVaso();
    }
  });
}

// ---------- inicio ----------

async function iniciar() {
  mostrarFecha();

  // cargar datos guardados
  const ajustes = await leerAjustes();
  estado.objetivo = ajustes.objetivo;
  estado.agitar = ajustes.agitar;
  estado.vasos = await leerVasosHoy();
  actualizarTexto();

  // eventos de los botones
  document.getElementById('btn-anadir').addEventListener('click', anadirVaso);
  document.getElementById('btn-quitar').addEventListener('click', quitarVaso);
  document.getElementById('btn-ajustes').addEventListener('click', abrirAjustes);
  document.getElementById('btn-cerrar').addEventListener('click', cerrarAjustes);

  // canvas de p5
  crearSketch(document.getElementById('canvas-container'), estado);

  await configurarAgitar();
}

iniciar();
