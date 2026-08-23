# 🌱 EcoRuta

Plataforma web full-stack de trazabilidad de reciclaje ciudadano. Permite a los vecinos de una ciudad crear una cuenta, consultar los puntos limpios disponibles (en distintas comunas), registrar los aportes de reciclaje que van realizando y ganar niveles de un sistema de premios según los kilos acumulados.

**Equipo de desarrollo:** Daniela Martínez · Ellymar Mendoza · Diego Pinilla · Dámazo Sepúlveda

## Tabla de contenidos

- [Stack tecnológico](#stack-tecnológico)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Puesta en marcha](#puesta-en-marcha)
- [Variables de entorno](#variables-de-entorno)
- [Datos de ejemplo (seed)](#datos-de-ejemplo-seed)
- [Endpoints de la API](#endpoints-de-la-api)
- [Sistema de premios](#sistema-de-premios)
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
├── app.js                          # Punto de entrada: levanta Express y sincroniza la BD
├── package.json
├── .env.example                    # Plantilla de variables de entorno
├── src/
│   ├── config/
│   │   └── database.js             # Conexión Sequelize a PostgreSQL
│   ├── controllers/
│   │   ├── auth.controller.js      # register, login
│   │   ├── recycle.controller.js   # listar/crear puntos limpios (filtro por comuna)
│   │   ├── contribution.controller.js
│   │   ├── user.controller.js      # historial personal + nivel de premio
│   │   └── rewards.controller.js   # escalera de premios (pública)
│   ├── middlewares/
│   │   └── authMiddleware.js       # verifica el JWT en rutas privadas
│   ├── models/                     # User, RecyclePoint, Contribution (Sequelize)
│   ├── routes/                     # un archivo de rutas por recurso + index.js
│   ├── utils/
│   │   ├── rut.js                  # validación y formato de RUT chileno
│   │   └── rewards.js              # umbrales y cálculo del sistema de premios
│   ├── seeders/
│   │   └── seed.js                 # carga puntos limpios de ejemplo si la tabla está vacía
│   └── Test/
│       └── api.http                # peticiones de prueba (extensión REST Client de VS Code)
└── public/
    ├── index.html
    ├── css/style.css
    └── js/
        ├── api.js                  # capa de acceso a la API (fetch + manejo de sesión)
        └── app.js                  # lógica de interfaz: vistas, formularios, render de datos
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
   O en modo normal:
   ```
   npm start
   ```
5. Abre `http://localhost:4000` — el mismo backend sirve el frontend, no hace falta Live Server ni un segundo proceso.

Al iniciar, Sequelize sincroniza los modelos con la base de datos (`sequelize.sync({ force: false })`, es decir, no borra datos existentes) y el seeder carga los puntos limpios de ejemplo si la tabla está vacía.

> **Nota sobre el puerto:** el proyecto quedó estandarizado en el puerto **4000** (antes 3000), tanto en `.env.example`, `app.js` (fallback) y `public/js/api.js` (`API_BASE`). Si ya tenías un `.env` con `PORT=3000`, actualízalo a `4000` para que coincida con el frontend.

> **Si vienes de una versión anterior del proyecto:** se agregó la columna `comuna` al modelo `RecyclePoint`. Si ya tenías la tabla creada en tu base de datos, `sequelize.sync({ force: false })` **no** agrega columnas nuevas a una tabla existente. Tienes dos opciones: (a) borra la base de datos y vuelve a crearla (pierdes los datos), o (b) corre una sola vez con `{ force: true }` en `app.js` (también borra los datos), o (c) agrega la columna manualmente con `ALTER TABLE "RecyclePoints" ADD COLUMN comuna VARCHAR(255) NOT NULL DEFAULT 'Sin especificar';`.

## Variables de entorno

Definidas en `.env` (ver `.env.example`):

| Variable | Descripción | Ejemplo |
| --- | --- | --- |
| `PORT` | Puerto en el que corre el servidor Express | `4000` |
| `DB_NAME` | Nombre de la base de datos PostgreSQL | `ecoruta_db` |
| `DB_USER` | Usuario de PostgreSQL | `postgres` |
| `DB_PASS` | Contraseña de PostgreSQL | *(la tuya)* |
| `DB_HOST` | Host de la base de datos | `localhost` |
| `DB_PORT` | Puerto de PostgreSQL | `5432` |
| `JWT_SECRET` | Secreto usado para firmar los tokens JWT | *(una cadena larga y aleatoria)* |

`src/config/database.js` fuerza a que `DB_PASS` sea siempre string antes de pasarlo a `pg`, porque la autenticación SCRAM de PostgreSQL falla si llega como número. Si `JWT_SECRET` no está definido, el servidor arranca igual pero imprime una advertencia en consola (usa un secreto por defecto inseguro, solo apto para desarrollo).

## Datos de ejemplo (seed)

`src/seeders/seed.js` siembra automáticamente **16 puntos limpios en 16 comunas distintas** (Región Metropolitana, Valparaíso y Concepción) la primera vez que la tabla `RecyclePoints` está vacía: Santiago, Independencia, Recoleta, Providencia, Ñuñoa, Las Condes, Vitacura, La Reina, San Miguel, La Florida, Maipú, Puente Alto, Peñalolén, Valparaíso, Viña del Mar y Concepción.

**No se crea ningún usuario de prueba.** Para probar la aplicación hay que registrar una cuenta nueva desde la pestaña "Crear cuenta".

## Endpoints de la API

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Público | Registra un nuevo ciudadano (valida RUT y contraseña) |
| POST | `/api/auth/login` | Público | Valida credenciales, devuelve `token` y los datos del `usuario` |
| GET | `/api/recycle-points` | Público | Lista los puntos limpios disponibles. Admite `?comuna=` para filtrar (búsqueda parcial, sin distinguir mayúsculas) |
| POST | `/api/recycle-points` | Privado (JWT) | Crea un punto limpio (requiere `nombre`, `comuna`, `direccion`, `materialesAceptados`) |
| POST | `/api/contributions` | Privado (JWT) | Registra un aporte de reciclaje |
| GET | `/api/users/me/contributions` | Privado (JWT) | Historial personal, totales (kilos y cantidad de aportes) y nivel de premio actual. Admite `?limit=&offset=` opcionales para paginar |
| GET | `/api/rewards/tiers` | Público | Devuelve la escalera completa de niveles de premio |

Las rutas privadas esperan el header `Authorization: Bearer <token>`.

## Sistema de premios

Cada usuario avanza de nivel según el total acumulado de kilos reciclados (calculado a partir de todos sus aportes, sin necesidad de una tabla extra):

| Nivel | Nombre | Kilos mínimos |
| --- | --- | --- |
| 0 | 🌱 Semilla Verde | 0 |
| 1 | 🥉 Reciclador Bronce | 5 |
| 2 | 🥈 Reciclador Plata | 20 |
| 3 | 🥇 Reciclador Oro | 50 |
| 4 | 💎 Reciclador Platino | 100 |
| 5 | 🏆 Guardián EcoRuta | 250 |
| 6 | 🌍 Héroe Verde | 500 |

`GET /api/users/me/contributions` incluye un objeto `premio` con el nivel actual, el siguiente nivel (o `null` si ya se alcanzó el máximo) y el porcentaje de progreso hacia él. `GET /api/rewards/tiers` expone la escalera completa para que el frontend la pueda mostrar como una pantalla de "logros" (esta vista aún no está implementada en `public/`, queda como mejora futura de UI).

## Modelo de datos

- **User**: `rut` (único, validado y normalizado al formato `12345678-9`), `nombreCompleto`, `password` (hasheada con bcrypt, 10 salt rounds, antes de guardarse, hook `beforeCreate`).
- **RecyclePoint**: `nombre`, `comuna`, `direccion`, `materialesAceptados`.
- **Contribution**: `tipoMaterial`, `pesoKilos` (validado > 0), `fechaRegistro`, más las llaves foráneas `userId` y `puntoLimpioId`.

Relaciones: un `User` tiene muchos `Contribution` (1:N) y un `RecyclePoint` tiene muchos `Contribution` (1:N). `Contribution` es la entidad intermedia que conecta usuario y punto limpio.

## Seguridad

- Las contraseñas nunca se guardan en texto plano: se hashean con `bcryptjs` (10 salt rounds) en un hook `beforeCreate` del modelo `User`.
- El login compara la contraseña con `bcrypt.compare` y, si es válida, firma un JWT de 2 horas de duración.
- Las rutas privadas exigen ese JWT (`middlewares/authMiddleware.js`); el `userId` de cada aporte se obtiene siempre del token decodificado, nunca del body de la petición, para que nadie pueda registrar aportes a nombre de otra persona.
- `POST /api/recycle-points` ahora requiere sesión iniciada (antes era público; ver bitácora).
- El RUT se valida con el algoritmo de dígito verificador módulo 11 (`src/utils/rut.js`) antes de crear una cuenta, y se normaliza a un formato único para evitar duplicados por formato ("12.345.678-9" vs "12345678-9").
- Los errores de credenciales duplicadas (RUT ya registrado) devuelven un mensaje claro (`409 Conflict`) en vez de exponer el error crudo de la base de datos.

## Pruebas

En `src/Test/api.http` hay peticiones listas para ejecutar con la extensión **REST Client** de VS Code (o cualquier cliente HTTP compatible con archivos `.http`), cubriendo registro, login, puntos limpios (con y sin filtro de comuna), aportes, historial con premio y la escalera de premios.

## Problemas conocidos y mejoras futuras

- No existen endpoints `DELETE` para aportes ni puntos limpios en esta versión, así que una vez registrado un aporte no se puede borrar desde la app.
- No hay recuperación de contraseña ni edición de perfil.
- `POST /api/recycle-points` ahora requiere estar autenticado, pero cualquier usuario (no solo un administrador) puede crear puntos limpios. Sería razonable agregar un rol de administrador más adelante.
- El sistema de premios y los puntos por comuna ya están en la API, pero el frontend (`public/`) todavía no muestra ni el filtro por comuna ni el nivel de premio del usuario — queda como próxima mejora de UI.
- No hay un archivo `docker-compose.yml` en esta versión del proyecto: requiere una instancia de PostgreSQL ya disponible (local o en la nube).

## Solución de problemas

- **"No se pudo conectar con el servidor"** en el frontend: confirma que `npm run dev` esté corriendo y que `API_BASE` en `public/js/api.js` (`http://localhost:4000/api`) coincida con el puerto de tu `.env`.
- **Error de autenticación con PostgreSQL (SCRAM)**: revisa que `DB_PASS` en tu `.env` no esté vacío y sea texto plano (sin comillas).
- **"Ruta de API no encontrada"**: revisa que la URL incluya el prefijo `/api` y el método HTTP correcto (ver tabla de endpoints).
- **"column comuna does not exist"**: tu base de datos es de una versión anterior del proyecto sin la columna `comuna`; ver la nota en [Puesta en marcha](#puesta-en-marcha).
- **El saludo del panel muestra "Reciclador" en vez de tu nombre**: asegúrate de tener la versión más reciente de `src/controllers/auth.controller.js`, que incluye los datos del usuario en la respuesta del login.

## Bitácora de uso de IA

Este proyecto se construyó originalmente con la asistencia de Claude (Anthropic) como par de programación: generación del backend, ajustes de estilo y estructura de carpetas, migración de la base de datos, creación del frontend y depuración de errores.

**Sesión del 21 de agosto de 2026 — mejoras de UI/UX y documentación**, también con Claude: se creó el `README.md` y `MEJORAS.md` originales, se pulió `public/css/style.css` y `public/index.html` (accesibilidad, favicon, meta descripción), se mejoró `public/js/app.js` (estados de carga/vacío/error, íconos por material) y se corrigió `auth.controller.js` para que el login devuelva los datos del usuario.

**Sesión posterior del 21 de agosto de 2026 — revisión y refuerzo del backend**, también con Claude: ver el detalle completo en `MEJORAS-backend.md`. En resumen: se protegió `POST /api/recycle-points` con autenticación, se agregaron validaciones de entrada en los tres controladores principales, se subieron los salt rounds de bcrypt de 5 a 10, se agregó validación y normalización de RUT chileno, se agregó la columna `comuna` al modelo `RecyclePoint` junto con un filtro `?comuna=` y un seed ampliado a 16 puntos limpios en 16 comunas, se construyó un sistema de premios por kilos reciclados (`src/utils/rewards.js` + endpoint `GET /api/rewards/tiers` + campo `premio` en el historial), se agregó paginación opcional al historial, y se estandarizó el puerto del proyecto a 4000 en `.env.example`, `app.js` y `public/js/api.js`.
