// sketch.js
// Dibujo generativo con p5.js (modo instancia, porque con Vite y modulos
// el modo global da problemas).
//
// Se dibuja un vaso que se va llenando segun los vasos bebidos hoy.
// - La superficie del agua son olas hechas con noise() que cambian con el tiempo.
// - El agua se inclina con el acelerometro del movil.
// - Salen burbujas desde el fondo.
// - Cuando se llega al objetivo cambia el color y caen gotitas de "celebracion".

import p5 from 'p5';
import { inclinacion } from './nativo.js';

/**
 * Crea el sketch dentro del contenedor.
 * @param {HTMLElement} contenedor
 * @param {Object} estado objeto compartido con main.js ({ vasos, objetivo })
 */
export function crearSketch(contenedor, estado) {
  return new p5((p) => {
    let nivelActual = 0; // nivel que se dibuja (0..1), va persiguiendo al nivel real
    let inclinacionSuave = 0;
    let burbujas = [];
    let gotas = []; // gotas de celebracion

    // medidas del vaso, se recalculan al cambiar el tamano
    let vaso = {};

    function calcularVaso() {
      const alto = p.height * 0.85;
      const anchoArriba = Math.min(p.width * 0.7, alto * 0.75);
      vaso = {
        cx: p.width / 2,
        arriba: (p.height - alto) / 2,
        abajo: (p.height + alto) / 2,
        anchoArriba: anchoArriba,
        anchoAbajo: anchoArriba * 0.7,
      };
    }

    // devuelve el borde izq y der del vaso a una altura y
    function bordesVaso(y) {
      const t = p.map(y, vaso.arriba, vaso.abajo, 0, 1);
      const ancho = p.lerp(vaso.anchoArriba, vaso.anchoAbajo, t);
      return { izq: vaso.cx - ancho / 2, der: vaso.cx + ancho / 2 };
    }

    // camino del vaso con la API de canvas, lo uso para recortar el agua
    function caminoVaso(ctx) {
      const a = bordesVaso(vaso.arriba);
      const b = bordesVaso(vaso.abajo);
      ctx.beginPath();
      ctx.moveTo(a.izq, vaso.arriba);
      ctx.lineTo(a.der, vaso.arriba);
      ctx.lineTo(b.der, vaso.abajo);
      ctx.lineTo(b.izq, vaso.abajo);
      ctx.closePath();
    }

    p.setup = () => {
      const c = p.createCanvas(contenedor.clientWidth, contenedor.clientHeight);
      c.parent(contenedor);
      calcularVaso();
    };

    p.windowResized = () => {
      p.resizeCanvas(contenedor.clientWidth, contenedor.clientHeight);
      calcularVaso();
    };

    p.draw = () => {
      p.clear();

      const objetivoCumplido = estado.vasos >= estado.objetivo;
      const nivelReal = p.constrain(estado.vasos / estado.objetivo, 0, 1);

      // animacion suave del nivel y de la inclinacion
      nivelActual = p.lerp(nivelActual, nivelReal, 0.05);
      // inclinacion.x va de -10 a 10 aprox. Lo invierto para que el agua
      // "caiga" hacia el lado correcto
      inclinacionSuave = p.lerp(inclinacionSuave, -inclinacion.x, 0.1);

      dibujarAgua(objetivoCumplido);
      dibujarVaso();
      dibujarMarcas();

      if (objetivoCumplido) {
        if (p.frameCount % 6 === 0) nuevaGota();
      }
      actualizarGotas();
    };

    function dibujarAgua(cumplido) {
      if (nivelActual < 0.005) return;

      const ctx = p.drawingContext;
      const altoVaso = vaso.abajo - vaso.arriba;
      const yNivel = vaso.abajo - altoVaso * nivelActual * 0.95;
      const t = p.millis() / 1000;

      ctx.save();
      caminoVaso(ctx);
      ctx.clip();

      // color: azul normal, y verde-turquesa cuando se cumple el objetivo
      const colorAgua = cumplido ? p.color(64, 224, 208, 210) : p.color(56, 152, 236, 200);

      p.noStroke();
      p.fill(colorAgua);
      p.beginShape();
      const izq = vaso.cx - vaso.anchoArriba / 2;
      const der = vaso.cx + vaso.anchoArriba / 2;
      for (let x = izq; x <= der; x += 6) {
        const ola = p.map(p.noise(x * 0.01, t * 0.6), 0, 1, -12, 12);
        const tilt = (x - vaso.cx) * inclinacionSuave * 0.03;
        p.vertex(x, yNivel + ola + tilt);
      }
      p.vertex(der, vaso.abajo);
      p.vertex(izq, vaso.abajo);
      p.endShape(p.CLOSE);

      // segunda capa de olas un poco mas clara, para dar sensacion de profundidad
      p.fill(255, 255, 255, 40);
      p.beginShape();
      for (let x = izq; x <= der; x += 6) {
        const ola = p.map(p.noise(x * 0.015 + 100, t * 0.9), 0, 1, -8, 8);
        const tilt = (x - vaso.cx) * inclinacionSuave * 0.03;
        p.vertex(x, yNivel + ola + tilt + 6);
      }
      p.vertex(der, yNivel + 40);
      p.vertex(izq, yNivel + 40);
      p.endShape(p.CLOSE);

      // burbujas
      if (p.random() < 0.15) {
        const b = bordesVaso(vaso.abajo);
        burbujas.push({
          x: p.random(b.izq + 10, b.der - 10),
          y: vaso.abajo - 5,
          r: p.random(3, 9),
          vel: p.random(0.6, 1.8),
        });
      }
      p.noFill();
      p.stroke(255, 255, 255, 150);
      p.strokeWeight(1.5);
      for (let i = burbujas.length - 1; i >= 0; i--) {
        const bur = burbujas[i];
        bur.y -= bur.vel;
        bur.x += p.sin(p.frameCount * 0.1 + bur.r) * 0.4;
        p.circle(bur.x, bur.y, bur.r);
        if (bur.y < yNivel) burbujas.splice(i, 1);
      }

      ctx.restore();
    }

    function dibujarVaso() {
      const a = bordesVaso(vaso.arriba);
      const b = bordesVaso(vaso.abajo);
      p.noFill();
      p.stroke(244, 249, 255, 220);
      p.strokeWeight(4);
      p.line(a.izq, vaso.arriba, b.izq, vaso.abajo);
      p.line(a.der, vaso.arriba, b.der, vaso.abajo);
      p.line(b.izq, vaso.abajo, b.der, vaso.abajo);
      // brillo del cristal
      p.stroke(255, 255, 255, 60);
      p.strokeWeight(8);
      p.line(a.izq + 18, vaso.arriba + 20, b.izq + 14, vaso.abajo - 30);
    }

    // rayitas en el lateral del vaso, una por cada vaso del objetivo
    function dibujarMarcas() {
      const altoVaso = vaso.abajo - vaso.arriba;
      p.stroke(244, 249, 255, 120);
      p.strokeWeight(2);
      for (let i = 1; i <= estado.objetivo; i++) {
        const y = vaso.abajo - altoVaso * 0.95 * (i / estado.objetivo);
        const borde = bordesVaso(y);
        p.line(borde.der - 14, y, borde.der - 2, y);
      }
    }

    function nuevaGota() {
      gotas.push({
        x: p.random(p.width),
        y: -10,
        vel: p.random(2, 5),
        tam: p.random(6, 12),
      });
    }

    function actualizarGotas() {
      p.noStroke();
      p.fill(142, 202, 230, 180);
      for (let i = gotas.length - 1; i >= 0; i--) {
        const g = gotas[i];
        g.y += g.vel;
        // forma de gota: circulo + triangulo arriba
        p.circle(g.x, g.y, g.tam);
        p.triangle(g.x - g.tam / 2, g.y, g.x + g.tam / 2, g.y, g.x, g.y - g.tam);
        if (g.y > p.height + 20) gotas.splice(i, 1);
      }
    }
  });
}
