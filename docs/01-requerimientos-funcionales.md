# Viajechucu — Requerimientos funcionales

**Alcance:** planificar viajes en grupo de forma colaborativa. Los miembros proponen actividades, votan, confirman asistencia y consultan el plan día por día.

**Estados:**
- ✅ **Implementado**: la app ya lo hace.
- 🟡 **Parcial**: existe, pero incompleto o con limitaciones.
- 🆕 **Propuesto**: no existe; surge del análisis.

---

## Actores

| Actor | Descripción |
|---|---|
| **Visitante** | Persona que abre la app sin iniciar sesión. |
| **Viajero** | Usuario autenticado. Puede crear un viaje o unirse a uno. |
| **Miembro** | Viajero que pertenece a un viaje. |
| **Administrador** | Miembro que creó el viaje (o al que le pasaron el rol). Tiene permisos de gestión. |
| **Sistema de notificaciones** | Actor secundario: avisa cuando hay actividades nuevas. |

Cada actor de la lista hereda los permisos del anterior (Administrador ⊂ Miembro ⊂ Viajero).

---

## RF-01 · Autenticación

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-01.1 | El sistema debe permitir iniciar sesión con una cuenta de Google. | Visitante | ✅ |
| RF-01.2 | El sistema debe registrar al usuario (nombre, email, foto) la primera vez que inicia sesión. | Sistema | ✅ |
| RF-01.3 | El sistema debe permitir cerrar sesión. | Viajero | ✅ |

## RF-02 · Gestión de viajes

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-02.1 | El sistema debe permitir crear un viaje indicando nombre (obligatorio), destino y rango de fechas (opcionales). | Viajero | ✅ |
| RF-02.2 | Al crear un viaje, el sistema debe asignar el rol de administrador a su creador. | Sistema | ✅ |
| RF-02.3 | El sistema debe generar un código de invitación único de 6 caracteres por viaje. | Sistema | ✅ |
| RF-02.4 | El sistema debe sugerir destinos mientras el usuario escribe (autocompletado). | Viajero | ✅ |
| RF-02.5 | El sistema debe permitir al administrador definir o modificar las fechas del viaje. | Administrador | ✅ |
| RF-02.6 | El sistema debe permitir editar el nombre y el destino del viaje. | Administrador | 🆕 |
| RF-02.7 | El sistema debe permitir que un viajero participe en **varios viajes** y elija cuál ver. | Viajero | 🆕 (hoy: un viaje por usuario) |
| RF-02.8 | El sistema debe mostrar el destino del viaje en un mapa. | Miembro | ✅ |

## RF-03 · Miembros

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-03.1 | El sistema debe permitir unirse a un viaje ingresando su código de invitación. | Viajero | ✅ |
| RF-03.2 | El sistema debe rechazar códigos inexistentes con un mensaje claro. | Sistema | ✅ |
| RF-03.3 | El sistema debe mostrar la lista de miembros con su rol. | Miembro | ✅ |
| RF-03.4 | El sistema debe permitir al administrador expulsar a un miembro. | Administrador | ✅ |
| RF-03.5 | El sistema debe permitir a un miembro salir del viaje. | Miembro | ✅ |
| RF-03.6 | Si el último miembro sale, el sistema debe eliminar el viaje. | Sistema | ✅ |
| RF-03.7 | El sistema debe permitir al administrador transferir su rol a otro miembro. | Administrador | 🆕 (hoy el admin no puede salir si hay otros miembros, y no hay forma de ceder el rol) |
| RF-03.8 | El sistema debe permitir compartir el código de invitación (copiar o enviar). | Miembro | 🟡 (se puede copiar, no compartir directo) |

## RF-04 · Actividades

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-04.1 | El sistema debe permitir proponer una actividad eligiendo un tipo (comida, paseo, alojamiento, etc.). | Miembro | ✅ |
| RF-04.2 | La actividad debe tener título, y opcionalmente lugar, día, hora, costo en pesos argentinos y notas. | Miembro | ✅ |
| RF-04.3 | El sistema debe registrar quién propuso cada actividad. | Sistema | ✅ |
| RF-04.4 | El sistema debe mostrar el detalle de una actividad (proponente, votos, asistencia, notas). | Miembro | ✅ |
| RF-04.5 | El sistema debe permitir al administrador eliminar cualquier actividad. | Administrador | ✅ |
| RF-04.6 | El sistema debe permitir al proponente editar o eliminar su propia actividad. | Miembro | 🆕 |
| RF-04.7 | El sistema debe permitir asignar un día a una actividad que no lo tiene. | Miembro | 🆕 |

## RF-05 · Votación y asistencia

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-05.1 | El sistema debe permitir votar una actividad y quitar el voto. | Miembro | ✅ |
| RF-05.2 | El sistema debe mostrar el nivel de interés del grupo por actividad (votos / miembros). | Miembro | ✅ |
| RF-05.3 | El sistema debe permitir confirmar asistencia: *Voy*, *Tal vez* o *No voy*. | Miembro | ✅ |
| RF-05.4 | El sistema debe guardar la asistencia de cada miembro por actividad. | Sistema | ✅ |

## RF-06 · Plan del viaje

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-06.1 | El sistema debe mostrar las actividades agrupadas por día dentro del rango del viaje. | Miembro | ✅ |
| RF-06.2 | Dentro de cada día, el sistema debe ordenar las actividades por hora. | Sistema | ✅ |
| RF-06.3 | El sistema debe mostrar aparte las actividades sin día asignado. | Miembro | ✅ |
| RF-06.4 | El sistema debe mostrar en la pantalla principal las últimas propuestas del grupo. | Miembro | ✅ |
| RF-06.5 | El sistema debe mostrar el costo total estimado del viaje por persona. | Miembro | 🆕 |

## RF-07 · Notificaciones

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-07.1 | El sistema debe avisar a los miembros cuando otro miembro propone una actividad. | Sist. notificaciones | 🟡 (solo con la app abierta) |
| RF-07.2 | El sistema no debe notificar al propio proponente. | Sistema | ✅ |

## RF-08 · Aplicación y soporte

| ID | Requerimiento | Actor | Estado |
|---|---|---|---|
| RF-08.1 | El sistema debe poder instalarse como app (Android con botón, iOS con instrucciones). | Visitante | ✅ |
| RF-08.2 | El sistema debe permitir reportar fallas y enviar sugerencias. | Viajero | ✅ |

---

## Resumen

| Estado | Cantidad |
|---|---|
| ✅ Implementado | 31 |
| 🟡 Parcial | 2 |
| 🆕 Propuesto | 6 |

### Hallazgos del análisis
1. **Un solo viaje por usuario (RF-02.7):** limita el alcance y condiciona el modelo de datos. Es la decisión de diseño de mayor impacto.
2. **Rol de administrador bloqueado (RF-03.7):** el admin no puede salir del viaje mientras haya otros miembros, y no tiene cómo ceder el rol.
3. **Edición inexistente (RF-02.6, RF-04.6, RF-04.7):** casi todo se puede crear o borrar, pero no modificar.

> **Siguiente paso:** casos de uso, a partir de estos requerimientos.
