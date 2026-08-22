# 🌱 EcoRuta

Plataforma web full-stack de trazabilidad de reciclaje ciudadano. Permite a los vecinos de una ciudad crear una cuenta, consultar los puntos limpios disponibles y registrar los aportes de reciclaje que van realizando, con un historial personal de impacto (kilos y tipo de material).

**Equipo de desarrollo:** Daniela Martínez · Ellymar Mendoza · Diego Pinilla · Dámazo Sepúlveda

## Tabla de contenidos

- [Stack tecnológico](#stack-tecnológico)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Puesta en marcha](#puesta-en-marcha)
- [Variables de entorno](#variables-de-entorno)
- [Datos de ejemplo (seed)](#datos-de-ejemplo-seed)
- [Endpoints de la API](#endpoints-de-la-api)
- [Modelo de datos](#modelo-de-datos)
- [Seguridad](#seguridad)
- [Pruebas](#pruebas)
- [Problemas conocidos y mejoras futuras](#problemas-conocidos-y-mejoras-futuras)
- [Solución de problemas](#solución-de-problemas)
- [Bitácora de uso de IA](#bitácora-de-uso-de-ia)

## Stack tecnológico

| Capa | Tecnología |
| --- | --- |
| Frontend | HTML5, CSS3 y JavaScript (vanilla, sin frameworks) |
| Backend | Node.js + Express 5 |
| Base de datos | PostgreSQL, vía Sequelize ORM |
| Autenticación | JWT (`jsonwebtoken`) + contraseñas hasheadas con `bcryptjs` |
| Config | `dotenv` |

El backend sirve el frontend directamente desde `public/`, así que **un solo servidor** basta para levantar toda la aplicación.

## Estructura del proyecto

```
Ecoruta equipo/
├── app.js                      # Punto de entrada: levanta Express y sincroniza la BD
├── package.json
├── .env.example                 # Plantilla de variables de entorno
├── src/
│   ├── config/
│   │   └── database.js          # Conexión Sequelize a PostgreSQL
│   ├── controllers/
│   │   ├── auth.controller.js       # register, login
│   │   ├── recycle.controller.js    # listar/crear puntos limpios
│   │   ├── contribution.controller.js
│   │   └── user.controller.js       # historial personal
│   ├── middlewares/
│   │   └── authMiddleware.js    # verifica el JWT en rutas privadas
│   ├── models/                  # User, RecyclePoint, Contribution (Sequelize)
│   ├── routes/                  # un archivo de rutas por recurso + index.js
│   ├── seeders/
│   │   └── seed.js              # carga puntos limpios de ejemplo si la tabla está vacía
│   └── Test/
│       └── api.http             # peticiones de prueba (extensión REST Client de VS Code)
└── public/
    ├── index.html
    ├── css/style.css
    └── js/
        ├── api.js                # capa de acceso a la API (fetch + manejo de sesión)
        └── app.js                # lógica de interfaz: vistas, formularios, render de datos
```

## Puesta en marcha

Necesitas Node.js 18+ y una instancia de PostgreSQL accesible (local o en la nube).

1. Instala las dependencias:
   ```
   npm install
   ```
2. Crea una base de datos vacía en tu PostgreSQL (por ejemplo `ecoruta_db`, ver más abajo).
3. Copia `.env.example` a `.env` y completa los datos de conexión y el secreto de JWT:
   ```
   cp .env.example .env
   ```
4. Levanta el servidor en modo desarrollo (se reinicia solo al guardar cambios, gracias a `node --watch`):
   ```
   npm run dev
   ```
5. Abre `http://localhost:3000` — el mismo backend sirve el frontend, no hace falta Live Server ni un segundo proceso.

Al iniciar, Sequelize sincroniza los modelos con la base de datos (`sequelize.sync({ force: false })`, es decir, no borra datos existentes) y el seeder carga 3 puntos limpios de ejemplo si la tabla está vacía.

## Variables de entorno

Definidas en `.env` (ver `.env.example`):

| Variable | Descripción | Ejemplo |
| --- | --- | --- |
| `PORT` | Puerto en el que corre el servidor Express | `3000` |
| `DB_NAME` | Nombre de la base de datos PostgreSQL | `ecoruta_db` |
| `DB_USER` | Usuario de PostgreSQL | `postgres` |
| `DB_PASS` | Contraseña de PostgreSQL | *(la tuya)* |
| `DB_HOST` | Host de la base de datos | `localhost` |
| `DB_PORT` | Puerto de PostgreSQL | `5432` |
| `JWT_SECRET` | Secreto usado para firmar los tokens JWT | *(una cadena larga y aleatoria)* |

`src/config/database.js` fuerza a que `DB_PASS` sea siempre string antes de pasarlo a `pg`, porque la autenticación SCRAM de PostgreSQL falla si llega como número.

## Datos de ejemplo (seed)

`src/seeders/seed.js` siembra automáticamente 3 puntos limpios la primera vez que la tabla `RecyclePoints` está vacía:

- Punto Limpio Plaza de Armas — Cartón, Vidrio, Plástico PET, Latas
- EcoEstación Parque Norte — Papel, Cartón, Baterías, Pilas
- Centro de Reciclaje Comunitario — Vidrio, Latas, Electrónicos pequeños

**No se crea ningún usuario de prueba.** Para probar la aplicación hay que registrar una cuenta nueva desde la pestaña "Crear cuenta" (esto se corrigió en la página de inicio, que antes mostraba una cuenta demo inexistente — ver [Bitácora de uso de IA](#bitácora-de-uso-de-ia)).

## Endpoints de la API

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Público | Registra un nuevo ciudadano |
| POST | `/api/auth/login` | Público | Valida credenciales, devuelve `token` y los datos del `usuario` |
| GET | `/api/recycle-points` | Público | Lista los puntos limpios disponibles |
| POST | `/api/recycle-points` | Público* | Crea un punto limpio |
| POST | `/api/contributions` | Privado (JWT) | Registra un aporte de reciclaje |
| GET | `/api/users/me/contributions` | Privado (JWT) | Historial personal + totales (kilos y cantidad de aportes) |

\* Ver nota de seguridad en [Problemas conocidos](#problemas-conocidos-y-mejoras-futuras): esta ruta debería requerir autenticación.

Las rutas privadas esperan el header `Authorization: Bearer <token>`.

## Modelo de datos

- **User**: `rut` (único), `nombreCompleto`, `password` (hasheada con bcrypt antes de guardarse, hook `beforeCreate`).
- **RecyclePoint**: `nombre`, `direccion`, `materialesAceptados`.
- **Contribution**: `tipoMaterial`, `pesoKilos`, `fechaRegistro`, más las llaves foráneas `userId` y `puntoLimpioId`.

Relaciones: un `User` tiene muchos `Contribution` (1:N) y un `RecyclePoint` tiene muchos `Contribution` (1:N). `Contribution` es la entidad intermedia que conecta usuario y punto limpio.

## Seguridad

- Las contraseñas nunca se guardan en texto plano: se hashean con `bcryptjs` en un hook `beforeCreate` del modelo `User`.
- El login compara la contraseña con `bcrypt.compare` y, si es válida, firma un JWT de 2 horas de duración.
- Las rutas privadas exigen ese JWT (`middlewares/authMiddleware.js`); el `userId` de cada aporte se obtiene siempre del token decodificado, nunca del body de la petición, para que nadie pueda registrar aportes a nombre de otra persona.

## Pruebas

En `src/Test/api.http` hay peticiones listas para ejecutar con la extensión **REST Client** de VS Code (o cualquier cliente HTTP compatible con archivos `.http`), cubriendo registro, login y los endpoints de puntos limpios y aportes.

## Problemas conocidos y mejoras futuras

Detectados durante la revisión de UI/UX y documentación de esta sesión, dejados como *pendientes* deliberadamente (no se tocó lógica de negocio salvo el fix puntual de login descrito en la bitácora):

- `POST /api/recycle-points` no pasa por `authMiddleware`, por lo que cualquier persona (sin iniciar sesión) puede crear puntos limpios. Sería razonable protegerlo o limitarlo a un rol de administrador.
- No existen endpoints `DELETE` para aportes ni puntos limpios en esta versión (sí existían en una iteración anterior del proyecto), así que una vez registrado un aporte no se puede borrar desde la app.
- No hay recuperación de contraseña ni edición de perfil.
- El frontend no pagina el historial de aportes; con muchos registros, la lista de historial podría volverse larga (ya tiene `max-height` con scroll interno, pero no hay paginación en la API).
- No hay un archivo `docker-compose.yml` en esta versión del proyecto: requiere una instancia de PostgreSQL ya disponible (local o en la nube).

## Solución de problemas

- **"No se pudo conectar con el servidor"** en el frontend: confirma que `npm run dev` esté corriendo y que `API_BASE` en `public/js/api.js` (`http://localhost:3000/api`) coincida con el puerto de tu `.env`.
- **Error de autenticación con PostgreSQL (SCRAM)**: revisa que `DB_PASS` en tu `.env` no esté vacío y sea texto plano (sin comillas).
- **"Ruta de API no encontrada"**: revisa que la URL incluya el prefijo `/api` y el método HTTP correcto (ver tabla de endpoints).
- **El saludo del panel muestra "Reciclador" en vez de tu nombre**: asegúrate de tener la versión más reciente de `src/controllers/auth.controller.js`, que ahora incluye los datos del usuario en la respuesta del login (ver bitácora).

## Bitácora de uso de IA

Este proyecto se construyó originalmente con la asistencia de Claude (Anthropic) como par de programación: generación del backend, ajustes de estilo y estructura de carpetas, migración de la base de datos, creación del frontend y depuración de errores.

**Sesión del 21 de agosto de 2026 — mejoras de UI/UX y documentación**, también con Claude:

- Se creó este `README.md` (no existía documentación de este proyecto) y `MEJORAS.md` con el detalle línea por línea de los cambios.
- Se pulió `public/css/style.css` y `public/index.html`: estados de foco visibles para accesibilidad, enlace "saltar al contenido", regiones `aria-live` en mensajes de error/éxito, favicon, meta descripción, soporte para `prefers-reduced-motion`.
- Se mejoró `public/js/app.js`: estados de carga/vacío/error con ícono en vez de texto plano, íconos por tipo de material (♻️ 🍾 📦 📄 🥤 🥫 🔋 💻), botones de formulario que se deshabilitan y muestran "Enviando..." mientras la petición está en curso (evita envíos duplicados).
- Se corrigió el texto de la pantalla de login, que anunciaba una "cuenta de prueba" (`11.111.111-1` / `demo1234`) que en realidad no existe en esta versión del proyecto (el seeder solo crea puntos limpios, no usuarios).
- Se corrigió `src/controllers/auth.controller.js`: el login ahora también devuelve los datos básicos del usuario (`usuario: { id, rut, nombreCompleto }`) junto al token. Antes solo devolvía el token, por lo que el frontend no podía mostrar el nombre real de la persona que inició sesión y recurría a un valor genérico ("Reciclador"). Es el único cambio de lógica de backend hecho en esta sesión; todo lo demás fue CSS, HTML y JS de interfaz.

No se modificaron rutas, modelos, ni la lógica de negocio de aportes o puntos limpios.
