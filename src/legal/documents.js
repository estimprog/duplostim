export const LEGAL_UPDATED = '2026-12-09';

const p = (text) => ({ type: 'p', text });
const ul = (items) => ({ type: 'ul', items });
const note = (text) => ({ type: 'note', text });
const links = (items) => ({ type: 'links', items });
const table = (headers, rows) => ({ type: 'table', headers, rows });

export const LEGAL_DOCS = [
  {
    id: 'privacy',
    icon: 'lock',
    es: {
      short: 'Privacidad',
      title: 'Política de privacidad',
      intro:
        'DuploStim! es un juego de memoria offline. Esta política explica qué datos se tratan, dónde se guardan y qué opciones tienes.',
      sections: [
        {
          heading: 'Responsable del tratamiento',
          blocks: [
            p('El responsable del tratamiento de los datos vinculados a DuploStim! es estimprog, desarrollador de la aplicación. Contacto: estimprog@gmail.com. Web: https://estimprog.github.io/web-personal/.'),
            p('No hay cuentas de usuario propias, servidores de juego ni bases de datos de jugadores gestionadas por el desarrollador.'),
          ],
        },
        {
          heading: 'Qué datos trata la aplicación',
          blocks: [
            ul([
              'Progreso, récords, idioma, sonido y preferencias: se guardan en tu navegador mediante localStorage.',
              'Mazos personalizados y fotos: se guardan en IndexedDB en tu dispositivo. No se envían al desarrollador.',
              'Copias locales: si usas la opción de copia de seguridad, se descarga un archivo .duplostim con tu progreso, preferencias y, si lo eliges, mazos y fotos. Puede protegerse con contraseña; tú decides dónde guardarlo.',
              'Contador de visitas: solo si lo aceptas, se hace una petición a abacus.jasoncameron.dev. El servicio recibe datos técnicos como la dirección IP, el agente de usuario y la fecha de la petición, y devuelve un número agregado. DuploStim! no usa ese número para identificarte.',
              'Google Drive: solo si conectas voluntariamente. Google Identity Services obtiene un token de acceso que se mantiene en memoria, y la copia se guarda en la carpeta privada appDataFolder de tu propia cuenta de Drive. El desarrollador no recibe acceso a tus fotos ni a tu cuenta.',
              'Anuncios: solo si AdSense está configurado en la instalación y das tu consentimiento. Google puede tratar identificadores del dispositivo, datos de navegación y cookies publicitarias. Los anuncios nunca aparecen durante una partida activa.',
              'Alojamiento: GitHub Pages, como proveedor de hosting, puede registrar datos técnicos de acceso conforme a sus propias políticas.',
            ]),
          ],
        },
        {
          heading: 'Para qué y con qué base legal',
          blocks: [
            ul([
              'Almacenamiento esencial y preferencias: son necesarios para prestar el juego y recordar tus elecciones.',
              'Contador de visitas y anuncios: solo con tu consentimiento. Puedes retirarlo en cualquier momento desde «Preferencias de privacidad».',
              'Conexión con Google Drive: cuando tú la solicitas, para crear o restaurar una copia de seguridad en tu propia cuenta.',
              'Seguridad, mantenimiento y diagnóstico técnico del alojamiento: interés legítimo en mantener el servicio disponible y seguro.',
            ]),
          ],
        },
        {
          heading: 'Cuánto tiempo se conservan',
          blocks: [
            ul([
              'Los datos locales permanecen en tu dispositivo hasta que borres los datos del sitio, desinstales la app o los elimines desde el navegador.',
              'Los archivos de copia de seguridad permanecen donde tú los guardes hasta que los borres.',
              'Tu decisión de consentimiento se conserva hasta que la cambies o pasen 12 meses, momento en el que se vuelve a solicitar.',
              'La copia de Drive permanece en tu cuenta hasta que la borres, sobrescribas o retires el acceso a la aplicación.',
              'El contador agregado y los registros técnicos de proveedores externos se conservan según sus propias políticas.',
            ]),
          ],
        },
        {
          heading: 'Terceros y transferencias internacionales',
          blocks: [
            p('La aplicación puede interactuar con Google (Drive, Identity y AdSense), con Abacus (contador de visitas) y con GitHub Pages (alojamiento). Cada proveedor aplica su propia política de privacidad. DuploStim! no vende datos personales.'),
            p('Google y GitHub son proveedores globales y pueden tratar datos fuera del Espacio Económico Europeo con los mecanismos de protección que publican. El desarrollador no opera servidores propios ni recibe tus fotos o tu progreso.'),
            links([
              { label: 'Privacidad de Google', href: 'https://policies.google.com/privacy' },
              { label: 'Cookies de Google', href: 'https://policies.google.com/technologies/cookies' },
              { label: 'Documentación de Abacus', href: 'https://jasoncameron.dev/abacus/' },
              { label: 'Privacidad de GitHub', href: 'https://docs.github.com/site-policy/privacy-policies' },
            ]),
          ],
        },
        {
          heading: 'Tus derechos',
          blocks: [
            p('Puedes solicitar acceso, rectificación, supresión, limitación, oposición y portabilidad de tus datos, así como retirar tu consentimiento. Escríbenos a estimprog@gmail.com indicando tu solicitud.'),
            p('Si resides en el Espacio Económico Europeo, también puedes reclamar ante tu autoridad de protección de datos (por ejemplo, la AEPD en España). Ten en cuenta que el desarrollador no dispone de tus datos locales ni de tu cuenta de Google; en muchos casos podrás ejercer el control directamente desde tu navegador, tu cuenta de Google o la configuración de la app.'),
          ],
        },
        {
          heading: 'Menores y uso familiar',
          blocks: [
            p('DuploStim! es para todas las edades y no solicita datos personales para jugar. Si eres menor de edad, pide ayuda a un adulto antes de conectar Google Drive o de subir fotos de otras personas.'),
          ],
        },
        {
          heading: 'Uso de datos de las API de Google',
          blocks: [
            p('DuploStim! cumple la Política de Datos de Usuario de los Servicios de API de Google, incluidos los requisitos de Uso Limitado. La información recibida de las API de Google solo se usa para la función solicitada por el usuario (crear o restaurar su copia en Drive) y no se vende, se usa para publicidad personalizada ni se comparte con terceros ajenos a esa función.'),
            note('English: DuploStim!\'s use and transfer of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements.'),
          ],
        },
        {
          heading: 'Cambios',
          blocks: [
            p(`Última actualización: ${LEGAL_UPDATED}. Si cambia el tratamiento de datos, se actualizará esta información y, cuando corresponda, se volverá a pedir consentimiento.`),
          ],
        },
      ],
    },
    en: {
      short: 'Privacy',
      title: 'Privacy policy',
      intro:
        'DuploStim! is an offline memory game. This policy explains what data is processed, where it is stored and what choices you have.',
      sections: [
        {
          heading: 'Data controller',
          blocks: [
            p('The controller for data linked to DuploStim! is estimprog, the app developer. Contact: estimprog@gmail.com. Website: https://estimprog.github.io/web-personal/.'),
            p('There are no developer-run player accounts, game servers or player databases.'),
          ],
        },
        {
          heading: 'What data the app processes',
          blocks: [
            ul([
              'Progress, best scores, language, sound and preferences: stored in your browser using localStorage.',
              'Custom decks and photos: stored in IndexedDB on your device. They are not sent to the developer.',
              'Local backups: if you use the backup option, a .duplostim file is downloaded with your progress, preferences and, if you choose, decks and photos. It can be password-protected; you decide where to keep it.',
              'Visit counter: only if you accept it, a request is sent to abacus.jasoncameron.dev. The service receives technical data such as your IP address, user agent and request time, and returns an aggregate number. DuploStim! does not use that number to identify you.',
              'Google Drive: only if you connect voluntarily. Google Identity Services obtains an access token kept in memory, and the backup is saved in the private appDataFolder of your own Drive account. The developer does not receive access to your photos or account.',
              'Ads: only if AdSense is configured in this installation and you consent. Google may process device identifiers, browsing data and advertising cookies. Ads never appear during active gameplay.',
              'Hosting: GitHub Pages, as hosting provider, may log technical access data under its own policies.',
            ]),
          ],
        },
        {
          heading: 'Purposes and legal bases',
          blocks: [
            ul([
              'Essential storage and preferences: needed to provide the game and remember your choices.',
              'Visit counter and ads: only with your consent. You can withdraw it at any time from “Privacy preferences”.',
              'Google Drive connection: at your request, to create or restore a backup in your own account.',
              'Hosting security, maintenance and diagnostics: legitimate interest in keeping the service available and secure.',
            ]),
          ],
        },
        {
          heading: 'How long data is kept',
          blocks: [
            ul([
              'Local data stays on your device until you clear site data, uninstall the app or remove it from your browser.',
              'Backup files stay wherever you save them until you delete them.',
              'Your consent choice is kept until you change it or 12 months pass, after which you are asked again.',
              'The Drive backup stays in your account until you delete it, overwrite it or revoke the app’s access.',
              'Aggregate counters and technical logs held by third-party providers follow their own policies.',
            ]),
          ],
        },
        {
          heading: 'Third parties and international transfers',
          blocks: [
            p('The app may interact with Google (Drive, Identity and AdSense), Abacus (visit counter) and GitHub Pages (hosting). Each provider applies its own privacy policy. DuploStim! does not sell personal data.'),
            p('Google and GitHub are global providers and may process data outside the European Economic Area using the safeguards they publish. The developer does not operate servers or receive your photos or progress.'),
            links([
              { label: 'Google Privacy', href: 'https://policies.google.com/privacy' },
              { label: 'Google Cookies', href: 'https://policies.google.com/technologies/cookies' },
              { label: 'Abacus documentation', href: 'https://jasoncameron.dev/abacus/' },
              { label: 'GitHub Privacy', href: 'https://docs.github.com/site-policy/privacy-policies' },
            ]),
          ],
        },
        {
          heading: 'Your rights',
          blocks: [
            p('You may request access, rectification, erasure, restriction, objection and portability, and withdraw consent. Write to estimprog@gmail.com with your request.'),
            p('If you live in the European Economic Area, you may also complain to your data protection authority (for example, the AEPD in Spain). Note that the developer does not hold your local data or your Google account; in many cases you can exercise control directly from your browser, Google account or the app settings.'),
          ],
        },
        {
          heading: 'Minors and family use',
          blocks: [
            p('DuploStim! is for all ages and does not ask for personal data to play. If you are a minor, ask an adult for help before connecting Google Drive or uploading photos of other people.'),
          ],
        },
        {
          heading: 'Google API data use',
          blocks: [
            p('DuploStim! follows the Google API Services User Data Policy, including the Limited Use requirements. Information received from Google APIs is used only for the feature requested by the user (creating or restoring their Drive backup) and is not sold, used for personalized advertising or shared with third parties unrelated to that feature.'),
            note('DuploStim!\'s use and transfer of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements.'),
          ],
        },
        {
          heading: 'Changes',
          blocks: [
            p(`Last updated: ${LEGAL_UPDATED}. If data processing changes, this information will be updated and, where required, consent will be requested again.`),
          ],
        },
      ],
    },
  },
  {
    id: 'cookies',
    icon: 'info',
    es: {
      short: 'Cookies',
      title: 'Cookies y almacenamiento local',
      intro:
        'DuploStim! no usa cookies propias. Para funcionar guarda datos en localStorage, sessionStorage, IndexedDB y la caché del service worker. Los servicios de terceros pueden usar cookies cuando tú los activas.',
      sections: [
        {
          heading: 'Almacenamiento esencial y de preferencias',
          blocks: [
            table(
              ['Nombre', 'Tipo', 'Finalidad', 'Duración'],
              [
                ['duplostim.consent.v1', 'localStorage', 'Guardar tus preferencias de privacidad', '12 meses'],
                ['duplostim.locale.v1', 'localStorage', 'Recordar el idioma', 'Hasta borrarlo'],
                ['duplostim.sound.v1', 'localStorage', 'Recordar si el sonido está activo', 'Hasta borrarlo'],
                ['duplostim.progress.v1', 'localStorage', 'Progreso, estrellas y récords', 'Hasta borrarlo'],
                ['duplostim.quick.v1', 'localStorage', 'Última colección y tablero elegidos', 'Hasta borrarlo'],
                ['duplostim.cloud.lastBackup.v1', 'localStorage', 'Fecha de la última copia en Drive', 'Hasta borrarlo'],
                ['duplostim.visits.v1', 'sessionStorage', 'Evitar pedir el contador más de una vez por sesión', 'Sesión del navegador'],
                ['duplostim-db', 'IndexedDB', 'Mazos personalizados y fotos', 'Hasta borrarlo'],
                ['duplostim-v*', 'Cache Storage', 'Archivos de la app para jugar offline', 'Hasta actualización o borrado'],
              ],
            ),
          ],
        },
        {
          heading: 'Servicios opcionales de terceros',
          blocks: [
            ul([
              'Abacus (abacus.jasoncameron.dev): contador de visitas. Solo se contacta si aceptas la categoría de contador de visitas. La app no le envía tus mazos, tu progreso ni tus fotos.',
              'Google Identity y Google Drive: solo cuando pulsas conectar. Google puede usar cookies de sesión y de cuenta para el proceso de inicio de sesión.',
              'Google AdSense: si está configurado y aceptas anuncios, Google puede usar cookies e identificadores para mostrar anuncios y medir su rendimiento. Los anuncios solo se cargan en pantallas de transición.',
              'GitHub Pages: el alojamiento puede usar registros técnicos del servidor, pero DuploStim! no instala cookies de GitHub.',
            ]),
            links([
              { label: 'Cómo usa Google las cookies', href: 'https://policies.google.com/technologies/cookies' },
              { label: 'Configuración de anuncios de Google', href: 'https://adssettings.google.com/' },
            ]),
          ],
        },
        {
          heading: 'Cómo cambiar o retirar tu elección',
          blocks: [
            p('Puedes abrir «Información legal» desde el pie de la pantalla de inicio y pulsar «Cambiar preferencias de cookies». También puedes borrar los datos del sitio desde la configuración de tu navegador.'),
            p('Si borras los datos del sitio, perderás el progreso y los mazos guardados en ese dispositivo, salvo que tengas una copia de seguridad en Google Drive.'),
          ],
        },
        {
          heading: 'Cambios',
          blocks: [p(`Última actualización: ${LEGAL_UPDATED}. Si se añade un nuevo servicio o una nueva categoría de almacenamiento, se actualizará esta política y se pedirá consentimiento cuando sea necesario.`)],
        },
      ],
    },
    en: {
      short: 'Cookies',
      title: 'Cookies and local storage',
      intro:
        'DuploStim! does not set its own cookies. To work, it stores data in localStorage, sessionStorage, IndexedDB and the service worker cache. Third-party services may use cookies when you activate them.',
      sections: [
        {
          heading: 'Essential and preference storage',
          blocks: [
            table(
              ['Name', 'Type', 'Purpose', 'Duration'],
              [
                ['duplostim.consent.v1', 'localStorage', 'Store your privacy choices', '12 months'],
                ['duplostim.locale.v1', 'localStorage', 'Remember the language', 'Until deleted'],
                ['duplostim.sound.v1', 'localStorage', 'Remember whether sound is on', 'Until deleted'],
                ['duplostim.progress.v1', 'localStorage', 'Progress, stars and best scores', 'Until deleted'],
                ['duplostim.quick.v1', 'localStorage', 'Last collection and board chosen', 'Until deleted'],
                ['duplostim.cloud.lastBackup.v1', 'localStorage', 'Date of the last Drive backup', 'Until deleted'],
                ['duplostim.visits.v1', 'sessionStorage', 'Avoid requesting the counter more than once per session', 'Browser session'],
                ['duplostim-db', 'IndexedDB', 'Custom decks and photos', 'Until deleted'],
                ['duplostim-v*', 'Cache Storage', 'App files for offline play', 'Until update or deletion'],
              ],
            ),
          ],
        },
        {
          heading: 'Optional third-party services',
          blocks: [
            ul([
              'Abacus (abacus.jasoncameron.dev): visit counter. It is contacted only if you accept the visit-counter category. The app does not send it your decks, progress or photos.',
              'Google Identity and Google Drive: only when you press connect. Google may use session and account cookies during sign-in.',
              'Google AdSense: if configured and you accept ads, Google may use cookies and identifiers to show ads and measure performance. Ads only load on transition screens.',
              'GitHub Pages: the host may keep technical server logs, but DuploStim! does not install GitHub cookies.',
            ]),
            links([
              { label: 'How Google uses cookies', href: 'https://policies.google.com/technologies/cookies' },
              { label: 'Google Ads settings', href: 'https://adssettings.google.com/' },
            ]),
          ],
        },
        {
          heading: 'How to change or withdraw your choice',
          blocks: [
            p('Open “Legal information” from the home footer and press “Change cookie preferences”. You can also clear site data in your browser settings.'),
            p('Clearing site data deletes progress and decks stored on that device unless you have a Google Drive backup.'),
          ],
        },
        {
          heading: 'Changes',
          blocks: [p(`Last updated: ${LEGAL_UPDATED}. If a new service or storage category is added, this policy will be updated and consent requested where required.`)],
        },
      ],
    },
  },
  {
    id: 'terms',
    icon: 'decks',
    es: {
      short: 'Términos',
      title: 'Términos de uso',
      intro: 'Estos términos explican las condiciones básicas para usar DuploStim!. Al usar la aplicación aceptas estas condiciones en la medida permitida por la ley.',
      sections: [
        {
          heading: 'Uso del juego',
          blocks: [
            p('DuploStim! es una aplicación gratuita de memoria y entretenimiento. Puedes usarla para fines personales y familiares. No se requiere cuenta propia ni pago para jugar.'),
            p('Necesitas un navegador compatible con JavaScript, almacenamiento local y, para algunas funciones, IndexedDB y service workers. Algunas funciones opcionales requieren conexión a internet.'),
          ],
        },
        {
          heading: 'Tus fotos y mazos',
          blocks: [
            p('Las fotos que subes siguen siendo tuyas. Al usarlas en un mazo solo nos concedes la autorización técnica necesaria para guardarlas, mostrarlas y, si tú lo pides, copiarlas a tu Google Drive. No adquirimos ningún derecho de propiedad sobre ellas.'),
            p('Eres responsable de las imágenes que subas: asegúrate de tener permiso para usarlas y de que no vulneran derechos de terceros, la intimidad de otras personas ni la ley aplicable.'),
          ],
        },
        {
          heading: 'Propiedad intelectual',
          blocks: [
            p('El nombre DuploStim!, sus ilustraciones, textos y diseño pertenecen a estimprog. El código se distribuye bajo la licencia MIT incluida en el repositorio. No puedes presentar la app o sus materiales como propios ni redistribuirlos de forma engañosa.'),
          ],
        },
        {
          heading: 'Servicios de terceros',
          blocks: [
            p('Las funciones de Google Drive, Google Ads y GitHub Pages dependen de terceros y se rigen también por sus términos. Si no estás de acuerdo con ellos, puedes seguir usando el juego en modo local sin conectar esos servicios.'),
          ],
        },
        {
          heading: 'Disponibilidad y garantías',
          blocks: [
            p('La aplicación se ofrece «tal cual» y «según disponibilidad». Procuramos que funcione correctamente, pero no garantizamos que esté libre de errores, interrupciones o pérdida de datos. Guarda copias de tus mazos si son importantes.'),
            p('En la medida permitida por la ley, el desarrollador no responde de daños indirectos, pérdida de datos por borrar el almacenamiento del navegador o por un fallo de un servicio de terceros. Nada de esto limita los derechos que la ley te reconozca como consumidor.'),
          ],
        },
        {
          heading: 'Cambios y terminación',
          blocks: [
            p('Podemos actualizar el juego y estos términos. La fecha de la versión vigente aparece al inicio de la información legal. Puedes dejar de usar la app en cualquier momento y borrar tus datos locales.'),
          ],
        },
        {
          heading: 'Ley aplicable y contacto',
          blocks: [
            p('Se aplicará la legislación que resulte obligatoria en tu lugar de residencia, sin excluir las protecciones que la ley te reconozca. Para cualquier consulta: estimprog@gmail.com.'),
            p(`Última actualización: ${LEGAL_UPDATED}.`),
          ],
        },
      ],
    },
    en: {
      short: 'Terms',
      title: 'Terms of use',
      intro: 'These terms explain the basic conditions for using DuploStim!. By using the app you accept these terms to the extent permitted by law.',
      sections: [
        {
          heading: 'Using the game',
          blocks: [
            p('DuploStim! is a free memory and entertainment app. You may use it for personal and family purposes. No account or payment is required to play.'),
            p('You need a browser that supports JavaScript and local storage and, for some features, IndexedDB and service workers. Some optional features require internet access.'),
          ],
        },
        {
          heading: 'Your photos and decks',
          blocks: [
            p('Photos you upload remain yours. Using them in a deck only gives the technical permission needed to store, display and, if you request it, copy them to your Google Drive. We acquire no ownership rights over them.'),
            p('You are responsible for the images you upload: make sure you have permission to use them and that they do not infringe third-party rights, other people’s privacy or applicable law.'),
          ],
        },
        {
          heading: 'Intellectual property',
          blocks: [
            p('The DuploStim! name, illustrations, text and design belong to estimprog. The source code is released under the MIT license included in the repository. You may not present the app or its materials as your own or redistribute them deceptively.'),
          ],
        },
        {
          heading: 'Third-party services',
          blocks: [
            p('Google Drive, Google Ads and GitHub Pages depend on third parties and are also governed by their terms. If you disagree with them, you can keep playing locally without connecting those services.'),
          ],
        },
        {
          heading: 'Availability and warranties',
          blocks: [
            p('The app is provided “as is” and “as available”. We aim for it to work well, but do not guarantee it will be error-free, uninterrupted or free of data loss. Keep a copy of important decks.'),
            p('To the extent permitted by law, the developer is not liable for indirect damages, data loss caused by clearing browser storage or a third-party service failure. Nothing here limits consumer rights granted by law.'),
          ],
        },
        {
          heading: 'Changes and termination',
          blocks: [
            p('We may update the game and these terms. The current date appears at the top of the legal information. You can stop using the app at any time and delete your local data.'),
          ],
        },
        {
          heading: 'Governing law and contact',
          blocks: [
            p('The law that is mandatory in your place of residence applies, without excluding any protections granted to you by law. Questions: estimprog@gmail.com.'),
            p(`Last updated: ${LEGAL_UPDATED}.`),
          ],
        },
      ],
    },
  },
  {
    id: 'legal',
    icon: 'info',
    es: {
      short: 'Aviso legal',
      title: 'Aviso legal',
      intro: 'Información sobre el titular y las condiciones de publicación de DuploStim!.',
      sections: [
        {
          heading: 'Titular y contacto',
          blocks: [
            p('Titular del proyecto: estimprog, desarrollador independiente. Correo: estimprog@gmail.com. Web: https://estimprog.github.io/web-personal/.'),
          ],
        },
        {
          heading: 'Objeto',
          blocks: [
            p('DuploStim! es una aplicación web progresiva gratuita de memoria, sin registro obligatorio. Esta información regula el acceso al juego y a sus contenidos.'),
          ],
        },
        {
          heading: 'Alojamiento',
          blocks: [
            p('La aplicación se publica mediante GitHub Pages, un servicio de GitHub, Inc. El alojamiento puede registrar datos técnicos de acceso según su propia política.'),
          ],
        },
        {
          heading: 'Propiedad intelectual',
          blocks: [
            p('Las ilustraciones, el nombre, el diseño y los textos de DuploStim! pertenecen a estimprog. El código fuente se distribuye bajo la licencia MIT. No se autoriza el uso comercial de la marca o de las ilustraciones sin permiso.'),
          ],
        },
        {
          heading: 'Publicidad y enlaces',
          blocks: [
            p('Cuando se configure, los anuncios de terceros se identifican como publicidad y solo aparecen en pantallas de transición, nunca durante la partida activa. Los enlaces a Google, Abacus o GitHub llevan a servicios ajenos que no controlamos.'),
          ],
        },
        {
          heading: 'Responsabilidad',
          blocks: [
            p('El titular procura mantener la información correcta y el servicio disponible, pero no garantiza la ausencia de errores o interrupciones. Las condiciones completas de uso están en los términos de uso.'),
            p(`Última actualización: ${LEGAL_UPDATED}.`),
          ],
        },
      ],
    },
    en: {
      short: 'Legal notice',
      title: 'Legal notice',
      intro: 'Information about the owner and the publication conditions of DuploStim!.',
      sections: [
        {
          heading: 'Owner and contact',
          blocks: [
            p('Project owner: estimprog, independent developer. Email: estimprog@gmail.com. Website: https://estimprog.github.io/web-personal/.'),
          ],
        },
        {
          heading: 'Purpose',
          blocks: [
            p('DuploStim! is a free progressive web memory app with no mandatory registration. This notice covers access to the game and its content.'),
          ],
        },
        {
          heading: 'Hosting',
          blocks: [
            p('The app is published through GitHub Pages, a service of GitHub, Inc. The host may log technical access data under its own policy.'),
          ],
        },
        {
          heading: 'Intellectual property',
          blocks: [
            p('The illustrations, name, design and text of DuploStim! belong to estimprog. The source code is distributed under the MIT license. Commercial use of the brand or illustrations is not authorized without permission.'),
          ],
        },
        {
          heading: 'Advertising and links',
          blocks: [
            p('When configured, third-party ads are labeled as advertising and appear only on transition screens, never during active play. Links to Google, Abacus or GitHub lead to services we do not control.'),
          ],
        },
        {
          heading: 'Liability',
          blocks: [
            p('The owner aims to keep information accurate and the service available, but does not guarantee that it will be error-free or uninterrupted. Full conditions of use are in the terms of use.'),
            p(`Last updated: ${LEGAL_UPDATED}.`),
          ],
        },
      ],
    },
  },
];

export function getLegalDoc(id) {
  return LEGAL_DOCS.find((doc) => doc.id === id) ?? LEGAL_DOCS[0];
}
