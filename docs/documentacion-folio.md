# PR1 – Gota: app de control de hidratación con Capacitor

Arturo Navarrete Jiménez de Cisneros · Desarrollo de aplicaciones interactivas · Aula 1

## 1. Del tutorial a mi app

Lo primero que hice fue el tutorial del Pomodoro Timer (Capacitor + Vite + p5.js con vibración) para tener el entorno funcionando y entender el flujo. Lo que me llevé del tutorial:

- la estructura de un proyecto Vite y como se añade la plataforma con `npx cap add android`,
- usar p5.js en **modo instancia** (en modo global me daba problemas con los módulos de Vite),
- el flujo de trabajo `npm run build` → `npx cap sync android` → `npx cap open android`.

A partir de ahí quería hacer algo en lo que el canvas sirviera para algo más que enseñar un número, y que tuviera sentido conectarlo luego con una API externa en la PR2.

## 2. Ideación

Estas son las ideas que estuve barajando:

| Idea | Funcionalidad nativa | Por qué sí / por qué no |
|---|---|---|
| Alarma con linterna | Linterna | Demasiado parecida al Pomodoro del tutorial |
| Espada láser | Acelerómetro | Divertida, pero no veia que API externa ponerle en la PR2 |
| **Control de agua (Gota)** | Vibración + acelerómetro | Es muy visual (un vaso que se llena), la usaría a diario y en la PR2 puedo usar el tiempo (temperatura) para ajustar el objetivo |

Al final me quedé con **Gota**. La metáfora es muy directa: un vaso que se va llenando con los vasos de agua que bebes en el día. Cada vaso son 250 ml y el objetivo por defecto son 8 (2 litros).

## 3. Desarrollo

### Estructura del código
Separé el código en módulos para que no quedara todo en un único archivo como en el tutorial:

- `storage.js` → guardar y leer datos con Preferences
- `nativo.js` → vibración (Haptics) y acelerómetro (Motion)
- `sketch.js` → el dibujo con p5.js
- `main.js` → junta todo y gestiona los botones

### Canvas generativo
- La superficie del agua es una forma con `beginShape()` y `vertex()` cuya altura sale de `noise(x, tiempo)`, por eso las olas nunca son iguales.
- Hay una segunda capa de olas más clara para dar algo de profundidad, y burbujas que suben desde el fondo.
- Para que el agua no se salga del vaso (que tiene forma de trapecio) usé `drawingContext.clip()`, que es la API de canvas que hay por debajo de p5.
- El nivel no salta de golpe al añadir un vaso, uso `lerp()` para que suba poco a poco.
- Con el acelerómetro el agua se inclina hacia el lado al que giras el móvil.
- Cuando llegas al objetivo el agua cambia a verde-turquesa y empiezan a caer gotas por la pantalla.

### Funcionalidades nativas (documentación de Capacitor que consulté)
- **Haptics** (https://capacitorjs.com/docs/apis/haptics): `impact()` al añadir y al quitar (con distinta intensidad) y `notification()` + `vibrate()` al cumplir el objetivo.
- **Motion** (https://capacitorjs.com/docs/apis/motion): escucho el evento `accel`. Uso `accelerationIncludingGravity` para inclinar el agua y `acceleration` para detectar cuando se agita el móvil, que añade un vaso.
- **Preferences** (https://capacitorjs.com/docs/apis/preferences): guardo el historial como un JSON del tipo `{ "2026-12-14": 5 }` y los ajustes (objetivo y si quieres que agitar añada vasos).

## 4. Problemas y soluciones

| Problema | Solución |
|---|---|
| `npx cap add android` daba el error "Capacitor CLI requires NodeJS >=24" | Actualicé Node a la versión 24 LTS |
| De noche la fecha cambiaba de día antes de las 00:00 | `toISOString()` trabaja en UTC; hice una función `fechaHoy()` que usa la hora local |
| Al agitar el móvil se añadían 2 o 3 vasos de golpe | Puse una espera de 1,5 s entre una detección y la siguiente |
| El agua se dibujaba por fuera del vaso | Recorte con `drawingContext.clip()` |
| Vite avisaba de "chunk larger than 500 kB" | Es p5.js, que ocupa bastante. Subí `chunkSizeWarningLimit` en `vite.config.js` |
| En la vibración de "objetivo cumplido" casi no se notaba nada | Añadí un `vibrate()` largo justo después de la notificación |

## 5. Pruebas

- **Navegador** (`npm run dev`): interfaz, guardado de datos y canvas. Aquí la vibración y el acelerómetro no funcionan, por eso los envolví en `try/catch`.
- **Pixel 11 con Android 17**: compilado con Android Studio. Vibración, acelerómetro (inclinar y agitar) y que los datos se mantienen al cerrar y volver a abrir la app.

Capturas de la app (vaso vacío, a medias, inclinado con el acelerómetro, objetivo cumplido y ajustes con el historial):

![Vaso vacío](capturas/01_vaso_vacio.png)
![Vaso a medias](capturas/02_vaso_a_medias.png)
![Agua inclinada con el acelerómetro](capturas/03_inclinado_acelerometro.png)
![Objetivo cumplido](capturas/04_objetivo_cumplido.png)
![Ajustes e historial](capturas/05_ajustes_historial.png)

## 6. Aprendizajes y conclusiones

Lo que más me ha costado ha sido montar el entorno: entre la versión de Node, Android Studio, el SDK y Gradle se me fue bastante tiempo antes de escribir una sola línea de la app. Una vez está todo bien instalado, el flujo de Capacitor es bastante cómodo porque casi todo se prueba en el navegador y solo pasas al móvil para lo nativo.

Me ha sorprendido lo poco que cuesta acceder a funciones del móvil: con instalar el plugin e importarlo ya puedes hacer vibrar el teléfono. Lo que sí he aprendido es que hay que pensar siempre en el caso de que la función no esté disponible (por ejemplo en el navegador del PC).

Cosas que cambiaría o mejoraría:

- La capa de olas clara termina en una linea recta que se nota un poco, querría hacerla con degradado.
- El umbral para detectar que se agita el móvil lo ajusté a ojo, en algunos móviles igual hay que cambiarlo.
- Que se pueda elegir el tamaño del vaso (no siempre 250 ml).

### Próximos pasos (PR2)
Conectar con la API de **Open-Meteo** (gratuita y sin API key) para consultar la temperatura de tu ubicación y subir el objetivo diario los días que hace calor.

## 7. Fuentes y uso de IA

### Fuentes
- Capacitor Docs – https://capacitorjs.com/docs (MIT)
- Vite Guide – https://vitejs.dev/guide/ (MIT)
- p5.js Reference – https://p5js.org/reference/ (p5.js bajo LGPL-2.1)
- Tutorial paso a paso Pomodoro Timer – materiales de la asignatura (UOC)
- Flanagan, D. (2020). *JavaScript: The Definitive Guide* (7.ª ed.). O'Reilly.

### Uso de IA
He usado **Claude (Anthropic)** como asistente para generar la estructura inicial del código y del sketch de p5.js, para resolver dudas sobre los plugins de Capacitor y para hacer el borrador del README y de esta documentación. Todo el código lo he revisado y probado en el Pixel 11 (Android 17).

### Recursos de terceros
No he usado imágenes, sonidos ni fuentes externas: todo el dibujo es generativo con p5.js y la tipografía es la del sistema.

| Recurso | Autor | Origen | Licencia |
|---|---|---|---|
| p5.js 2.4.0 | Processing Foundation y colaboradores | npm / p5js.org | LGPL-2.1 |
| Capacitor 9.2.0 y plugins Haptics, Motion, Preferences | Ionic | npm / capacitorjs.com | MIT |
| Vite 8.4.3 | Evan You y colaboradores | npm / vitejs.dev | MIT |

## 8. Datos de la entrega

- Terminal de pruebas: Google Pixel 11
- Versión de Android: Android 17
- Repositorio: https://github.com/arturonavarretejimenez/gota-pr1
