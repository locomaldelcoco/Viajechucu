# Viajechucu — Requerimientos funcionales

**Alcance:** planificar viajes en grupo de forma colaborativa. Los miembros proponen actividades, votan, confirman asistencia y consultan el plan día por día. Cada viajero puede tener varios viajes y conservar un historial.

**Estados:**
- ✅ **Implementado**: la app ya lo hace.
- 🟡 **Parcial**: existe, pero incompleto o con limitaciones.
- 🆕 **A implementar**: requerimiento nuevo, ya aprobado.
- ❌ **Descartado**: se evaluó y no se va a implementar.

**Prioridad de lo pendiente:**
- **Esencial**: sin esto la app queda incoherente, insegura o trabada para un uso real. Va antes de publicar.
- **Importante**: mejora la experiencia, pero la app cumple su propósito sin esto.

---

## Actores

| Actor | Descripción |
|---|---|
| **Visitante** | Persona que abre la app sin iniciar sesión. |
| **Viajero** | Usuario autenticado. Puede crear viajes, unirse a viajes y consultar su historial. |
| **Miembro** | Viajero que pertenece a un viaje determinado. |
| **Administrador** | Miembro con permisos de gestión sobre un viaje. Un viaje puede tener varios. |
| **Sistema de notificaciones** | Actor secundario: avisa cuando hay actividades nuevas. |

Cada actor de la lista hereda los permisos del anterior (Administrador ⊂ Miembro ⊂ Viajero). Los roles valen **por viaje**: alguien puede ser administrador de un viaje y miembro común de otro.

---

## RF-01 · Autenticación

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-01.1 | El sistema debe permitir iniciar sesión con una cuenta de Google. | Visitante | ✅ |
| RF-01.2 | El sistema debe registrar al usuario (nombre, email, foto) la primera vez que inicia sesión. | Sistema | ✅ |
| RF-01.3 | El sistema debe permitir cerrar sesión. | Viajero | ✅ |

## RF-02 · Gestión de un viaje

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-02.1 | El sistema debe permitir crear un viaje indicando nombre (obligatorio), destino y rango de fechas (opcionales). Las fechas no pueden ser anteriores al día actual (RN-11). | Viajero | ✅ |
| RF-02.2 | Al crear un viaje, el sistema debe asignar el rol de administrador a su creador. | Sistema | ✅ |
| RF-02.3 | El sistema debe generar un código de invitación único de 6 caracteres por viaje. | Sistema | ✅ |
| RF-02.4 | El sistema debe sugerir destinos mientras el usuario escribe (autocompletado). | Viajero | ✅ |
| RF-02.5 | El sistema debe permitir al administrador cambiar las fechas de un viaje no finalizado, o quitarlas si todavía no empezó (RN-13 a RN-17). | Administrador | ✅ |
| RF-02.6 | El sistema debe permitir modificar el nombre y el destino de un viaje no finalizado. | Administrador | 🆕 · Importante |
| RF-02.7 | El sistema debe mostrar el destino del viaje en un mapa. | Miembro | ✅ |
| RF-02.8 | El sistema debe permitir al administrador elegir el tema de colores de un viaje no finalizado entre paletas de países. Todo el grupo ve el viaje con ese tema. | Administrador | ✅ |

## RF-03 · Varios viajes e historial

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-03.1 | El sistema debe permitir que un viajero pertenezca a varios viajes a la vez. | Viajero | ✅ |
| RF-03.2 | El sistema debe mostrar la lista de viajes del viajero, agrupados por estado (ver RN-02). | Viajero | ✅ |
| RF-03.3 | El sistema debe permitir marcar un viaje como **actual**; es el que se abre al entrar a la app. | Viajero | ✅ |
| RF-03.4 | Si el viajero no eligió un viaje actual, el sistema debe elegirlo automáticamente (ver RN-03). | Sistema | ✅ |
| RF-03.5 | El sistema debe calcular el estado de cada viaje a partir de sus fechas (ver RN-02). | Sistema | ✅ |
| RF-03.6 | El sistema debe permitir consultar los viajes finalizados (historial) con su plan, actividades y miembros. | Viajero | ✅ |

## RF-04 · Miembros y roles

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-04.1 | El sistema debe permitir unirse a un viaje ingresando su código de invitación. | Viajero | ✅ |
| RF-04.2 | El sistema debe rechazar códigos inexistentes con un mensaje claro. | Sistema | ✅ |
| RF-04.3 | El sistema debe mostrar la lista de miembros con su rol. | Miembro | ✅ |
| RF-04.4 | El sistema debe mostrar el código de invitación a todos los miembros y permitir copiarlo o compartir un link para unirse. | Miembro | ✅ |
| RF-04.5 | El sistema debe permitir a cualquier miembro, administradores incluidos, salir del viaje. | Miembro | ✅ |
| RF-04.6 | Si el último miembro sale, el sistema debe eliminar el viaje. | Sistema | ✅ |
| RF-04.7 | El sistema debe permitir a un administrador expulsar a un miembro. | Administrador | ✅ |
| RF-04.8 | El sistema debe permitir que un viaje tenga más de un administrador. | Sistema | ✅ |
| RF-04.9 | El sistema debe permitir a un administrador nombrar administrador a otro miembro. | Administrador | ✅ |
| RF-04.10 | El sistema debe permitir a un administrador quitarle el rol a otro administrador. | Administrador | 🆕 · Importante |
| RF-04.11 | Si el último administrador sale, el sistema debe asignar el rol automáticamente (ver RN-06). | Sistema | ✅ |
| RF-04.12 | El sistema debe permitir a un administrador regenerar el código de invitación. | Administrador | 🆕 · Importante |
| RF-04.13 | El sistema debe permitir unirse a un viaje abriendo un link de invitación. Si la persona no inició sesión, primero debe autenticarse. | Viajero | ✅ |

## RF-05 · Permisos del grupo

Inspirados en la configuración de grupos de WhatsApp. Los configura un administrador para cada viaje.

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-05.1 | ~~El sistema debe permitir definir quién puede editar la información del viaje.~~ | Administrador | ❌ (los datos del viaje solo los edita un administrador, RN-07) |
| RF-05.2 | El sistema debe permitir definir quién puede **proponer actividades**: *todos los miembros* o *solo administradores*. | Administrador | 🆕 · Importante |
| RF-05.3 | El sistema debe permitir activar la **aprobación de nuevos miembros**: quien use el código queda pendiente hasta que un administrador lo acepte o rechace. | Administrador | 🆕 · Importante |

## RF-06 · Actividades

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-06.1 | El sistema debe permitir proponer una actividad eligiendo un tipo (comida, paseo, alojamiento, etc.). | Según RF-05.2 | ✅ |
| RF-06.2 | La actividad debe tener título, y opcionalmente lugar, día, hora, costo en pesos argentinos y notas. | Miembro | ✅ |
| RF-06.3 | El sistema debe registrar quién propuso cada actividad. | Sistema | ✅ |
| RF-06.4 | El sistema debe mostrar el detalle de una actividad (proponente, votos, asistencia, notas). | Miembro | ✅ |
| RF-06.5 | El sistema debe permitir eliminar una actividad a su proponente o a un administrador. | Miembro / Administrador | ✅ |
| RF-06.6 | El sistema debe permitir modificar cualquier dato de una actividad, incluido el día asignado, a su proponente o a un administrador. | Miembro / Administrador | ✅ |

## RF-07 · Votación y asistencia

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-07.1 | El sistema debe permitir votar una actividad y quitar el voto. | Miembro | ✅ |
| RF-07.2 | El sistema debe mostrar el nivel de interés del grupo por actividad (votos / miembros). | Miembro | ✅ |
| RF-07.3 | El sistema debe permitir confirmar asistencia (*Voy*, *Tal vez*, *No voy*) y cambiarla. | Miembro | ✅ |
| RF-07.4 | El sistema debe guardar la asistencia de cada miembro por actividad. | Sistema | ✅ |

## RF-08 · Plan del viaje

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-08.1 | El sistema debe mostrar las actividades agrupadas por día dentro del rango del viaje. | Miembro | ✅ |
| RF-08.2 | Dentro de cada día, el sistema debe ordenar las actividades por hora. | Sistema | ✅ |
| RF-08.3 | El sistema debe mostrar aparte las actividades sin día asignado. | Miembro | ✅ |
| RF-08.4 | El sistema debe mostrar en la pantalla principal las últimas propuestas del viaje actual. | Miembro | ✅ |
| RF-08.5 | El sistema debe mostrar el costo total estimado del viaje por persona. | Miembro | 🆕 · Importante |

## RF-09 · Notificaciones

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-09.1 | El sistema debe avisar a los miembros cuando otro miembro propone una actividad. | Sist. notificaciones | 🟡 (solo con la app abierta) · Importante |
| RF-09.2 | El sistema no debe notificar al propio proponente. | Sistema | ✅ |

## RF-10 · Aplicación y soporte

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-10.1 | El sistema debe poder instalarse como app (Android con botón, iOS con instrucciones). | Visitante | ✅ |
| RF-10.2 | El sistema debe permitir reportar fallas y enviar sugerencias. | Viajero | ✅ |
| RF-10.3 | El sistema debe permitir a cada usuario alternar entre modo claro y modo oscuro. | Viajero | 🆕 · Importante |

---

## Reglas de negocio

| ID | Regla |
|---|---|
| RN-01 | Un viajero tiene **como máximo un** viaje actual. Marcar otro reemplaza al anterior. |
| RN-02 | El estado de un viaje se calcula por fechas: **Planificado** (sin fechas o antes del inicio), **En curso** (entre inicio y fin, ambos incluidos) y **Finalizado** (después del fin). |
| RN-03 | Si el viajero no eligió un viaje actual, se toma el viaje *En curso*. Si no hay, el *Planificado* que empieza antes. Si tampoco hay, el último creado. |
| RN-04 | Un viaje *Finalizado* forma parte del historial y es **definitivo y de solo lectura**: no se proponen, editan ni votan actividades, no se puede reabrir, nadie puede salir ni ser expulsado y no se suman miembros nuevos. |
| RN-05 | Mientras un viaje tenga miembros, debe tener **al menos un** administrador. No se le puede quitar el rol al único administrador. |
| RN-06 | Si sale el último administrador, pasa a serlo el miembro con más antigüedad en el viaje. |
| RN-07 | Solo los administradores editan los datos del viaje (nombre, destino, fechas). Los miembros proponen actividades, votan, confirman asistencia y editan sus propias actividades. Por defecto, la aprobación de nuevos miembros está *desactivada*. |
| RN-08 | Una actividad solo la pueden modificar o eliminar su proponente y los administradores. |
| RN-09 | Regenerar el código de invitación invalida el anterior. |
| RN-10 | Los montos se expresan en pesos argentinos. |
| RN-11 | Al crear un viaje o cargar sus fechas, no se pueden elegir fechas anteriores al día actual. La única excepción es terminar antes un viaje en curso (RN-15). |
| RN-12 | El código y el link de invitación solo los ven los miembros del viaje. Para unirse, por código o por link, siempre hay que iniciar sesión. |
| RN-13 | Al cambiar la fecha de salida, las actividades con día se corren la misma cantidad de días. Las que después quedan fuera del viaje pasan a *Sin día*. Antes de guardar, el admin ve un resumen de qué se mueve. Votos, confirmaciones y notas se conservan. |
| RN-14 | En un viaje *En curso*, la salida queda fija y solo se cambia el regreso. |
| RN-15 | Si el regreso de un viaje *En curso* se pone antes de hoy, el viaje se finaliza en el acto. Requiere una segunda confirmación escribiendo el nombre del viaje. Las actividades que quedan sin día se **eliminan**, porque no se realizaron, y la confirmación le muestra al admin cuáles son. |
| RN-16 | Actualmente un viaje puede durar como máximo 30 días. |
| RN-17 | Las fechas se pueden quitar solo en un viaje *Planificado*. Todas sus actividades pasan a *Sin día*, conservando votos, confirmaciones y notas, y el admin lo confirma antes. |
| RN-18 | Cuando un viaje termina solo porque pasaron sus fechas, las actividades sin día no se eliminan: quedan visibles en el historial como *no realizadas*. |
| RN-19 | El tema de colores es del viaje y lo elige un administrador. Un viaje sin tema, o las pantallas que no son de un viaje, usan el tema *Original*. Cada tema debe mantener el texto legible (contraste WCAG AA). |

---

## Resumen

| Estado | Cantidad |
|---|---|
| ✅ Implementado | 44 |
| 🟡 Parcial | 1 |
| 🆕 A implementar | 7 |
| ❌ Descartado | 1 |
| **Total** | **53** |

### Decisiones tomadas
1. **Varios viajes por usuario**, con uno marcado como *actual* y un historial de viajes finalizados (RF-03, RN-01 a RN-04).
   Un viaje finalizado es definitivo, y no se pueden cargar fechas pasadas (RN-04, RN-11).
2. **Administración al estilo WhatsApp:** varios administradores, nombrar y quitar admins, asignación automática y permisos configurables del grupo (RF-04.8 a RF-04.12, RF-05.2, RF-05.3, RN-05 a RN-07). Los datos del viaje solo los edita un administrador..
3. **Edición:** se pueden modificar los datos del viaje y de las actividades (RF-02.6, RF-06.6, RN-08).

> **Siguiente paso:** casos de uso, a partir de estos requerimientos.
