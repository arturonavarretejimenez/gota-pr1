# 💧 Gota – app de control de hidratación

PR1 de la asignatura **Desarrollo de aplicaciones interactivas** (Grado Multimedia, UOC).

Gota es una app móvil sencilla para apuntar los vasos de agua que bebes durante el día. Un vaso dibujado con **p5.js** se va llenando con olas generativas, el agua se inclina cuando mueves el móvil y, si lo agitas, se añade un vaso. Al llegar al objetivo diario el móvil vibra y empiezan a caer gotas.

## Capturas

| Vacío | A medias | Inclinado | Objetivo cumplido | Ajustes |
|---|---|---|---|---|
| ![](docs/capturas/01_vaso_vacio.png) | ![](docs/capturas/02_vaso_a_medias.png) | ![](docs/capturas/03_inclinado_acelerometro.png) | ![](docs/capturas/04_objetivo_cumplido.png) | ![](docs/capturas/05_ajustes_historial.png) |

## Funcionalidades

- **Canvas generativo (p5.js):** el nivel del agua depende de los vasos bebidos; las olas usan `noise()` con el tiempo y hay burbujas que suben. Cuando se cumple el objetivo el agua cambia de color y caen gotas.
- **Funcionalidades nativas:**
  - **Vibración** (`@capacitor/haptics`): una vibración distinta al añadir, al quitar y al llegar al objetivo.
  - **Acelerómetro** (`@capacitor/motion`): inclina el agua según la posición del móvil y detecta si se agita para añadir un vaso (se puede desactivar).
- **Almacenamiento local** (`@capacitor/preferences`): se guarda el historial de vasos por día y los ajustes (objetivo y "agitar para añadir").
- **Ajustes:** objetivo diario (1–20 vasos de 250 ml) e historial de los últimos 7 días.

## Tecnologías

| Herramienta | Versión |
|---|---|
| Capacitor (core, cli, android) | 9.2.0 |
| @capacitor/haptics | 9.0.0 |
| @capacitor/motion | 9.0.2 |
| @capacitor/preferences | 9.0.2 |
| Vite | 8.4.3 |
| p5.js | 2.4.0 |

## Requisitos

- **Node.js 24 o superior** (Capacitor 9 no funciona con Node 22, a mí me dio error al principio)
- Android Studio con un SDK de Android instalado
- Un emulador o un móvil Android con la depuración USB activada

## Instalación y ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. Probar en el navegador (la vibración y el acelerómetro no funcionan en el PC)
npm run dev

# 3. Compilar y pasar a Android
npm run build
npx cap sync android
npx cap open android
```

En Android Studio, esperar a que termine Gradle y pulsar ▶ **Run** con el emulador o el móvil seleccionado.

> En el emulador el acelerómetro se puede simular desde *Extended controls → Virtual sensors*.

## Dispositivo de pruebas

Probado en un **Google Pixel 11 con Android 17**.

## Estructura del proyecto

```
├── index.html          # estructura de la interfaz
├── src/
│   ├── main.js         # punto de entrada: une interfaz, datos, nativo y sketch
│   ├── sketch.js       # dibujo generativo con p5.js (modo instancia)
│   ├── nativo.js       # vibración (Haptics) y acelerómetro (Motion)
│   ├── storage.js      # guardar/leer datos con Preferences
│   └── style.css
├── public/             # recursos estáticos
├── android/            # proyecto nativo generado por Capacitor
├── docs/               # documentación del proceso y capturas
├── capacitor.config.json
└── vite.config.js
```

## Uso

- **+** añade un vaso (250 ml) · **−** quita uno.
- Agita el móvil para añadir un vaso (hay una espera de 1,5 s para que no cuente dos veces).
- **⚙** abre los ajustes y el historial.

## Próximos pasos (PR2)

La idea es conectar con la API de [Open-Meteo](https://open-meteo.com/) (gratuita y sin API key) para consultar la temperatura de tu ubicación y subir el objetivo diario los días que haga calor.

Repositorio: https://github.com/arturonavarretejimenez/gota-pr1

## Licencia

Código bajo licencia [MIT](LICENSE). p5.js se distribuye bajo LGPL-2.1 y Capacitor bajo MIT.
