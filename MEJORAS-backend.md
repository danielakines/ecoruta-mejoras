# Mejoras de backend — 21 de agosto de 2026 (sesión 2)

Resumen técnico de los cambios de esta sesión sobre la carpeta "Ecoruta equipo" en Google Drive, enfocados en **backend**: corrección de la vulnerabilidad de autenticación pendiente, validaciones de entrada, comunas para los puntos limpios y un sistema de premios por kilos reciclados. Complementa `MEJORAS.md` (sesión anterior, de UI/UX) y la sección "Bitácora de uso de IA" del `README.md`.

## Corregido: `POST /api/recycle-points` sin autenticación

Era el problema de seguridad ya documentado en el `README.md` de la sesión anterior. `src/routes/recyclePoints.routes.js` ahora aplica `verifyToken` al método `POST` (el `GET` se mantiene público, para que cualquiera pueda ver los puntos limpios sin iniciar sesión).

## Validaciones de entrada agregadas

Antes, los tres controladores principales dejaban que errores de datos faltantes o mal formados llegaran crudos hasta Sequelize/PostgreSQL. Ahora cada uno valida antes de tocar la base de datos:

- `auth.controller.js` (`register`): exige `rut`, `nombreCompleto` y `password`; valida el RUT con dígito verificador (`src/utils/rut.js`) y la contraseña con mínimo 4 caracteres (igual que el frontend). Si el RUT ya existe, devuelve `409` con un mensaje claro en vez del error crudo de PostgreSQL.
- `recycle.controller.js` (`createRecyclePoint`): exige `nombre`, `comuna`, `direccion` y `materialesAceptados`.
- `contribution.controller.js` (`createContribution`): exige `puntoLimpioId`, `tipoMaterial` y `pesoKilos`, y valida que `pesoKilos` sea un número mayor a 0 (antes se podía enviar un peso negativo o `NaN`).

## RUT chileno: validación y normalización

Nuevo `src/utils/rut.js`: valida el formato y el dígito verificador (algoritmo módulo 11) y normaliza cualquier RUT al formato `12345678-9` antes de guardarlo o buscarlo. Antes, dos personas podían registrarse con el mismo RUT escrito distinto ("12.345.678-9" vs "12345678-9") y quedar como cuentas separadas, o fallar el login si el formato no coincidía exactamente con el usado en el registro.

## Contraseñas: salt rounds de bcrypt

`src/models/users.model.js` subió de 5 a 10 salt rounds (el estándar recomendado actualmente), sin cambiar la interfaz del modelo ni el flujo de login.

## Comunas para los puntos limpios

- Se agregó la columna `comuna` a `src/models/recyclePoint.model.js`.
- `recycle.controller.js` ahora acepta `?comuna=` como filtro opcional (case-insensitive, coincidencia parcial) en `GET /api/recycle-points`, y exige `comuna` al crear un punto limpio.
- `src/seeders/seed.js` se amplió de 3 a **16 puntos limpios en 16 comunas distintas**: Santiago, Independencia, Recoleta, Providencia, Ñuñoa, Las Condes, Vitacura, La Reina, San Miguel, La Florida, Maipú, Puente Alto, Peñalolén, Valparaíso, Viña del Mar y Concepción.
- **Importante:** si ya tenías la base de datos creada con la versión anterior del modelo (sin `comuna`), `sequelize.sync({ force: false })` no agrega la columna automáticamente. El `README.md` documenta las tres formas de resolverlo (recrear la base, usar `force: true` una vez, o un `ALTER TABLE` manual).

## Sistema de premios por kilos reciclados

Nuevo, sin agregar tablas ni requerir migraciones (se calcula al vuelo a partir de los aportes existentes):

- `src/utils/rewards.js`: define 7 niveles (de 🌱 Semilla Verde en 0 kg hasta 🌍 Héroe Verde en 500 kg) y calcula, dado un total de kilos, el nivel actual, el siguiente nivel y el porcentaje de progreso hacia él.
- `src/controllers/user.controller.js` (`getMyContributions`): la respuesta ahora incluye un objeto `premio` con esa información, calculado sobre el total histórico del usuario.
- Nuevo `src/controllers/rewards.controller.js` + `src/routes/rewards.routes.js`: endpoint público `GET /api/rewards/tiers` que devuelve la escalera completa de niveles, pensado para que el frontend pueda mostrar una pantalla de "logros" (esa pantalla todavía no existe en `public/`, queda como mejora de UI).

## Otras mejoras menores

- `GET /api/users/me/contributions` admite ahora `?limit=&offset=` opcionales para paginar el historial (mencionado como pendiente en el `README.md` anterior). Sin esos parámetros, el comportamiento es idéntico al de antes.
- `middlewares/authMiddleware.js` distingue un token expirado de uno inválido y devuelve un mensaje más claro en cada caso.
- `app.js` advierte en consola si `JWT_SECRET` no está definido en `.env`, en vez de usar en silencio un secreto por defecto.
- `package.json` (raíz): se renombró de `ejercicio_1_l4` (nombre heredado de un ejercicio de curso) a `ecoruta`, se agregó `description`, `author` y un script `start` para producción (antes solo existía `dev`).
- Se estandarizó el puerto del proyecto a **4000** en `.env.example`, `app.js` (valor por defecto si no hay `PORT` en `.env`) y `public/js/api.js` (`API_BASE` y el mensaje de error de conexión). Si tenías un `.env` con `PORT=3000`, actualízalo a `4000`.
- Se eliminaron `src/node_modules/` y `src/package-lock.json`: eran restos de un `npm install` corrido por error dentro de `src/` (sin un `package.json` propio ahí), no correspondían a ninguna dependencia real del proyecto y solo generaban confusión y peso extra en la carpeta de Drive.

## Cómo se verificó

No fue posible instalar dependencias de npm dentro de este entorno (el registro de paquetes está bloqueado por política de red de la sesión), así que no se pudo levantar el servidor completo con `npm run dev`. Sí se pudo:

- Verificar la sintaxis de los 21 archivos `.js` del backend con `node --check` (todos pasaron sin errores).
- Levantar una instancia real de PostgreSQL 16 en el entorno y crear la base `ecoruta_db` con las mismas credenciales que ya tenía el `.env` del proyecto (`DB_USER=postgres`, `DB_PASS=admi1234`), para que la configuración quedara lista para levantar el proyecto real sin cambios adicionales.
- Revisar manualmente la lógica de cada controlador y utilidad nueva (incluyendo el algoritmo de dígito verificador de RUT, contra RUTs de prueba conocidos como válidos).

**Recomendación para el equipo:** antes de dar por cerrada esta revisión, alguien con `npm install` disponible debería correr `npm run dev` una vez y probar el flujo completo con `src/Test/api.http` (incluye ahora los casos de comuna, premios y la ruta de puntos limpios protegida).

## Fuera de alcance (a propósito)

No se tocó nada del frontend salvo `public/js/api.js` (para actualizar el puerto a 4000), a pedido explícito del equipo. Mostrar el filtro por comuna, el nivel de premio del usuario y la escalera de logros en la interfaz queda pendiente como mejora de UI en una próxima sesión.
