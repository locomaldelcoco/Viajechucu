# Viajechucu

> Planificá viajes en grupo, sin el caos.

**Viajechucu** es una Progressive Web App (PWA) para planificar viajes grupales de forma colaborativa. Cada miembro puede proponer actividades, votar las del grupo, confirmar asistencia y ver el plan día a día — todo en tiempo real.

---

## ¿Qué problema resuelve?

Organizar un viaje en grupo termina siempre en el mismo caos: mil mensajes de WhatsApp, ideas que se pierden, nadie sabe quién confirmó qué. Viajechucu centraliza todo en un solo lugar.

---

## Features del MVP

| Feature | Detalle |
|---------|---------|
| **Auth con Google** | Login con un toque, sin contraseñas |
| **Crear o unirse a un viaje** | El admin genera un código de 6 caracteres para invitar al grupo |
| **Proponer actividades** | Título, lugar (autocomplete OpenStreetMap), día, hora, costo y notas |
| **Plan día a día** | Vista del itinerario organizada por fecha, generada desde las fechas del viaje |
| **Votar actividades** | Sistema de votos con barra de interés del grupo en tiempo real |
| **RSVP** | Confirmá Voy / Tal vez / No voy, persistido por usuario en Firestore |
| **Detalle de actividad** | Proposer, votantes, notas, y opción de eliminar (solo admin) |
| **Gestión de grupo** | Roles admin/miembro, expulsar miembros, código de invitación |
| **Mapa real** | Google Maps integrado con el destino del viaje |
| **Feed de movimientos** | Las últimas propuestas del grupo en la pantalla principal |
| **Salir del viaje** | Con manejo de edge cases (último miembro elimina el viaje) |
| **PWA instalable** | Funciona offline, instalable en Android e iOS |

---

## Stack técnico

```
Frontend   →  React 18 + Vite
Backend    →  Firebase Auth + Firestore
Mapas      →  Google Maps Embed API
PWA        →  Service Worker (network-first) + Web App Manifest
Deploy     →  Vercel (build automático en cada push)
```

---

## Arquitectura

El código está organizado en capas. Cada capa solo depende de las que están debajo.

```
src/
├── domain/        Reglas de negocio puras (sin React ni Firebase)
├── data/          Acceso a Firestore: auth y repositorios por entidad
├── application/   Casos de uso: combinan reglas del dominio y repositorios
├── ui/
│   ├── components/  Piezas visuales reutilizables (Icon, Avatar, TabBar…)
│   ├── screens/     Una pantalla por archivo
│   ├── theme.js     Paleta y tipografía
│   └── format.js    Formato de fechas para mostrar
├── app/App.jsx    Router y estado global de la sesión
└── main.jsx       Punto de entrada

public/            Manifest, service worker e íconos
docs/              Requerimientos y documentación de diseño
design/            Prototipos de diseño (no forman parte de la app)
```

## Desarrollo local

Requiere Node.js 18 o superior.

```bash
npm install
npm run dev      # servidor local con recarga automática
npm run build    # genera dist/ para producción
npm test         # tests de las reglas de negocio
npm run test:rules   # tests de las reglas de seguridad de Firestore (requiere Java)
```

Para probar la app entera sin tocar la base real, con los emuladores de Firebase:

```bash
npx firebase-tools emulators:start --only firestore,auth --project viajechucu
VITE_FIREBASE_EMULATORS=true npm run dev
```

En modo emulador, la consola del navegador ofrece `__signInAsTestUser('ana', 'Ana')` para entrar sin la ventana de Google.

## Seguridad

Las reglas de `firestore.rules` replican en la base de datos los permisos del dominio (`src/domain/permissions.js`), así se cumplen aunque alguien escriba en Firestore sin pasar por la app. Se publican desde Firebase Console → Firestore → Reglas, pegando el contenido del archivo.

Los códigos de invitación viven en `invites/{código}`: las reglas no pueden permitir buscar viajes por código sin permitir listarlos todos.

### Decisiones técnicas destacadas

- **Router por string**: `useState('home')` en lugar de React Router — navegación simple con `navParams`.
- **Sin `orderBy` en Firestore**: evita índices compuestos. El sorting se hace client-side.
- **Votos como mapa**: `votes: { [uid]: true }` — cada usuario escribe su propia clave, sin race conditions ni transacciones.
- **Actualizaciones optimistas**: votos y RSVP actualizan el estado local primero y hacen rollback si Firestore falla.
- **`referrerPolicy="no-referrer"`** en `<img>` para que las fotos de Google carguen correctamente.

---

## Modelo de datos (Firestore)

```
trips/{tripId}
  ├── name, destination, startDate, endDate
  ├── inviteCode (6 chars)
  ├── memberIds: [uid, ...]
  ├── members: { [uid]: { name, photoURL, role, joinedAt } }
  └── activities/{actId}
        ├── title, place, day (ISO), time, cost, notes, icon, color
        ├── proposer: { uid, name, photoURL }
        ├── votes:    { [uid]: true }
        └── rsvp:     { [uid]: 'going' | 'maybe' | 'notgoing' }
```

---

## Instalación PWA

La app detecta el contexto automáticamente:

- **Android / Chrome** → botón "Instalar" que dispara el prompt nativo del browser
- **iOS / Safari** → instrucciones: _Compartir ⬆ → Añadir a pantalla de inicio_
- **Ya instalada** → el banner desaparece solo

---

## Autor

**[@locomaldelcoco](https://github.com/locomaldelcoco)** — construido de 0 con IA como copilot de desarrollo.

*Porque para el próximo viaje grupal, ya no quiero armar otro grupo de WhatsApp.*
