# DuploStim!

Juego de memoria para todas las edades con 30 niveles, seis colecciones de ilustraciones SVG, mazos personalizados con fotos, audio procedural y funcionamiento offline. Está construido como PWA con Vite y desplegado automáticamente en GitHub Pages.

- **Desarrollador:** estimprog
- **Contacto:** [estimprog@gmail.com](mailto:estimprog@gmail.com)
- **Web:** [https://estimprog.github.io/web-personal/](https://estimprog.github.io/web-personal/)
- **Repositorio:** [github.com/estimprog/duplostim](https://github.com/estimprog/duplostim)
- **URL prevista en GitHub Pages:** [estimprog.github.io/duplostim](https://estimprog.github.io/duplostim/)

## Características

- **30 niveles progresivos** de 2×2 a 6×6, con estrellas, récords y desbloqueo secuencial.
- **Partida rápida** con colección y tamaño de tablero a elegir.
- **6 colecciones originales**: animales, vehículos, comidas y frutas, espacio, naturaleza y formas/colores. Cada una tiene 18 ilustraciones SVG inline, sin imágenes externas que puedan fallar.
- **Mazos personalizados** con fotos del dispositivo. Las imágenes se redimensionan a 300×300 en WebP/JPEG (calidad 0.8) con un canvas oculto y se guardan en **IndexedDB**.
- **Progreso local** en `localStorage`, con copia de seguridad opcional en **Google Drive (`appDataFolder`)** mediante Google Identity Services.
- **Copia de seguridad local** exportable e importable desde el dispositivo: incluye progreso, récords, preferencias y, opcionalmente, mazos y fotos. Los archivos `.duplostim` pueden protegerse con contraseña mediante PBKDF2 + AES-256-GCM; al recuperarlos se puede elegir entre combinar o reemplazar los datos.
- **PWA instalable y offline**: manifiesto, iconos PNG generados desde el SVG oficial y service worker cache-first para assets locales.
- **Diseño horizontal** con aviso animado al usar el dispositivo en vertical. El juego se pausa sin perder la partida.
- **Tablero adaptativo** mediante `ResizeObserver`: todas las cartas caben sin scroll en móviles, tablets y escritorio.
- **Sonido procedural** con Web Audio API, confeti, animaciones 3D y botones seguros de mantener pulsado.
- **Español e inglés**, con detección automática del navegador y selector manual.
- **Privacidad y anuncios**: sin cuentas para jugar y sin anuncios durante la partida activa. Incluye consentimiento de privacidad, política de cookies/almacenamiento y documentos legales bilingües. AdSense solo se carga con consentimiento y en pantallas de transición.
- **Legal accesible**: información de privacidad, cookies, términos y aviso legal dentro de la app y también como páginas estáticas (`privacy.html`, `cookies.html`, `terms.html`, `legal.html`).

## Requisitos

- Node.js 20.19+ o 22.12+ (probado con Node 24).
- npm 10 o superior.

## Instalación

```bash
npm install
npm run icons   # genera los PNG de public/icons desde public/favicon.svg
npm run legal   # genera las páginas legales estáticas bilingües
npm run dev     # servidor de desarrollo en http://localhost:5173
```

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo de Vite. |
| `npm run build` | Genera iconos, compila la app y crea `dist/sw.js` con la lista de precache. |
| `npm run preview` | Sirve la build de producción localmente. |
| `npm test` | Tests del motor de juego, tableros, progreso y cifrado de copias de seguridad. |
| `npm run audit:layout` | Verifica matemáticamente los 30 niveles en 667×375, 844×390 y 1024×768. |
| `npm run audit:i18n` | Comprueba diccionarios ES/EN, colecciones, niveles, manifiesto e iconos. |
| `npm run audit:icons` | Renderiza las 108 ilustraciones SVG para validar que son XML válido. |
| `npm run audit:legal` | Valida los documentos legales bilingües, el consentimiento por defecto y las páginas estáticas. |
| `npm run legal` | Regenera `privacy.html`, `cookies.html`, `terms.html` y `legal.html`. |
| `npm run audit` | Ejecuta todas las auditorías anteriores. |
| `npm run icons` | Regenera todos los iconos PNG de la PWA. |

## Configuración opcional (`.env`)

Copia `.env.example` a `.env` y rellena solo lo que necesites. El archivo `.env` está en `.gitignore`; `.env.example` sí se versiona.

```dotenv
VITE_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXXXXXXXXXX
VITE_ADSENSE_SLOT_ID=XXXXXXXXXX
VITE_GOOGLE_CLIENT_ID=https://googleusercontent.com
```

- **AdSense:** el script `adsbygoogle.js` solo se inyecta si el client ID empieza por `ca-`, ningún valor contiene `XXXX` y el usuario ha aceptado la categoría de anuncios. El espacio de anuncio aparece únicamente en la selección de niveles (fijo, sobre la rejilla) y en el modal de nivel completado, nunca durante la partida; si Google no rellena el hueco, el área se oculta. Puede haber una unidad por ubicación (`VITE_ADSENSE_SLOT_ID_LEVELS` y `VITE_ADSENSE_SLOT_ID_COMPLETE`, creadas en AdSense para el sitio), con reserva a la unidad general `VITE_ADSENSE_SLOT_ID`. El sitio aprobado en AdSense es `https://estimprog.github.io`.
- **Google Drive:** usa un cliente OAuth 2.0 de tipo *Web application* de Google Cloud. Para este proyecto, añade `https://estimprog.github.io` a *Authorized JavaScript origins* (sin ruta ni `/duplostim/`) y, para desarrollo, `http://localhost:5173`. La app solicita únicamente el scope `https://www.googleapis.com/auth/drive.appdata`. En la pantalla de consentimiento puedes usar `https://estimprog.github.io/duplostim/` como inicio, `https://estimprog.github.io/duplostim/privacy.html` como política de privacidad y `https://estimprog.github.io/duplostim/terms.html` como términos. El flujo de token de GIS solo necesita el Client ID: no pongas ningún Client Secret en el frontend ni en el repositorio.
- Puedes reutilizar el mismo Client ID de otra app del mismo proyecto de Google Cloud si añades este origen, pero el consentimiento mostrará el nombre del proyecto. Para una imagen más clara es recomendable crear un cliente OAuth específico llamado DuploStim!.
- Si los valores faltan o siguen siendo placeholders, la app queda en **Modo local** y todo sigue funcionando sin errores.
- **CMP de Google (EEE, Reino Unido y Suiza):** la app carga Funding Choices (la CMP certificada de Google, derivada del mismo ID de editor) justo antes de `adsbygoogle.js` y solo cuando el usuario ha aceptado anuncios en el banner propio. En AdSense (**Privacidad y mensajes → Reglamentos europeos**) hay que crear y publicar el mensaje para `estimprog.github.io` con la política de privacidad `https://estimprog.github.io/duplostim/privacy.html`, y activar «Maximizar cobertura del mensaje» como red de seguridad. Sin mensaje publicado, Funding Choices no muestra nada; en el EEE el usuario puede ver el mensaje de Google además del banner propio. Desde «Información legal» se puede revocar el consentimiento de Google con «Privacidad y cookies de Google».

## Copia de seguridad local

La pantalla **Copia de seguridad** (accesible desde el pie de la pantalla de inicio y desde Mis mazos) permite descargar un archivo `.duplostim` y recuperarlo más tarde desde el mismo dispositivo u otro.

**Qué incluye:**

- Progreso: niveles completados, desbloqueos, estrellas, récords, tiempos, intentos y totales.
- Preferencias, si se marcan: idioma, sonido y última selección de partida rápida.
- Mazos personalizados y fotos, si se marcan: nombres, fechas e imágenes ya comprimidas de IndexedDB.

**Qué no incluye:** la decisión de consentimiento, cookies de terceros, tokens de Google, cachés del service worker ni partidas en curso.

El archivo se comprime y se empaqueta en base64 aunque no se use contraseña. Si se activa la protección (recomendado), se deriva una clave con PBKDF2-SHA-256 (310.000 iteraciones, sal aleatoria) y se cifra con AES-256-GCM (IV aleatorio). La contraseña no se guarda en ningún sitio: si se pierde, la copia no se puede recuperar.

Al importar, la app muestra un resumen y permite **combinar** (conserva lo mejor de ambos lados) o **reemplazar** (con confirmación adicional) los datos actuales.

## Despliegue en GitHub Pages

1. Sube el repositorio a GitHub: `https://github.com/estimprog/duplostim`.
2. En **Settings → Pages**, elige **GitHub Actions** como origen.
3. Haz `push` a la rama `main`. El workflow `.github/workflows/deploy.yml` instala dependencias, compila y publica `dist/`.
4. Define `VITE_ADSENSE_CLIENT_ID`, `VITE_ADSENSE_SLOT_ID` y `VITE_GOOGLE_CLIENT_ID` como *repository variables* en GitHub. No subas el archivo `.env`.

La URL prevista es `https://estimprog.github.io/duplostim/`. La configuración de Vite usa `base: './'`, por lo que la app también funciona en `https://usuario.github.io/` o en cualquier subdirectorio.

## Estructura

```
public/                 favicon.svg, manifest.json e iconos generados
scripts/                generador de iconos, service worker y auditorías
src/
  app.js                arranque, navegación y servicios compartidos
  config.js             identidad, versión y configuración de la app
  core/                 niveles, motor de memoria, progreso, tablero y layout
  data/                 108 ilustraciones SVG inline en 6 colecciones
  i18n/                 diccionarios es.json / en.json y API de traducción
  legal/                documentos legales bilingües y renderizador compartido
  services/             audio, confetti, IndexedDB, Drive, Abacus, ads, consentimiento, backup, orientación
  styles/               base, layout, componentes, pantallas, juego, legal y copia de seguridad
  ui/                   componentes, modales y pantallas
tests/                  tests con node:test
```

## Datos y privacidad

El progreso y la configuración se guardan en el dispositivo. Los mazos y fotos se guardan en IndexedDB. Las fotos solo salen del dispositivo si el usuario activa manualmente una copia en Google Drive o guarda un archivo de copia local fuera de él.

El contador de visitas y los anuncios están desactivados por defecto y solo se cargan con consentimiento. La decisión se guarda durante un máximo de 12 meses y puede cambiarse desde «Información legal → Cambiar preferencias de cookies». La app no usa cookies propias; los detalles de cada almacenamiento y de los servicios de terceros están en `cookies.html`.

Puedes consultar la política completa en la app o en las páginas estáticas `privacy.html`, `cookies.html`, `terms.html` y `legal.html`.

## Licencia

MIT © 2026 estimprog
