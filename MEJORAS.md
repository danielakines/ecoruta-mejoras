# Mejoras aplicadas — 21 de agosto de 2026

Resumen técnico de los cambios de esta sesión, enfocados en **diseño/UI-UX** y **documentación**, sobre la carpeta "Ecoruta equipo" en Google Drive. Complementa la sección "Bitácora de uso de IA" del `README.md`.

## Archivos nuevos

- `README.md` — no existía documentación en esta versión del proyecto.
- `MEJORAS.md` — este archivo.

## Archivos modificados

### `public/index.html`

- Se agregó `<meta name="description">`, `<meta name="theme-color">` y un favicon (emoji 🌱 como SVG inline, sin depender de un archivo externo).
- Se agregó un enlace "Saltar al contenido" (`.skip-link`), visible solo al recibir foco por teclado — mejora de accesibilidad para personas que navegan con teclado o lector de pantalla.
- Se agregaron atributos `role="alert"` / `role="status"` y `aria-live="polite"` a los mensajes de error y éxito de los tres formularios, y a los contenedores de puntos limpios e historial, para que un lector de pantalla anuncie los cambios sin que la persona tenga que buscarlos.
- Se reemplazó el texto de "Cuenta de prueba ya cargada: 11.111.111-1 / demo1234" (inexacto: esta versión del seeder no crea ningún usuario) por una invitación genérica a registrarse.

### `public/css/style.css`

- Estados de foco visibles (`:focus-visible`) en botones y tabs — antes solo los `input`/`select` los tenían.
- Estilos para el nuevo `.skip-link`.
- `.state-box`: bloque reutilizable con ícono + texto centrado para los estados de "cargando", "vacío" y "error" de las listas (antes eran párrafos de texto plano sin jerarquía visual).
- `.material-chips` / `.material-chip`: convierte la cadena de materiales aceptados (ej. "Cartón, Vidrio, Latas") en chips individuales con ícono, en vez de un bloque de texto único.
- Estado deshabilitado para `.btn-primary` mientras un formulario está enviándose.
- Soporte para `prefers-reduced-motion: reduce`, que desactiva animaciones para personas que las tienen desactivadas a nivel de sistema operativo.

### `public/js/app.js`

- Nueva función `setBusy(button, busy, texto)`: deshabilita el botón de envío y cambia su texto ("Entrando...", "Creando cuenta...", "Registrando...") mientras la petición está en curso, y lo restaura al terminar (éxito o error). Evita que un doble clic dispare dos peticiones.
- Nueva función `materialIcon(texto)`: mapea palabras clave (vidrio, cartón, papel, plástico, lata/metal, pila/batería, electrónico) a un ícono; se usa tanto en la lista de puntos limpios como en el historial personal.
- Nueva función `materialChips(texto)`: separa la cadena de materiales aceptados por comas y genera los chips individuales.
- Nueva función `stateBox(kind, icono, texto, tag)`: genera el marcado de los estados de carga/vacío/error, reemplazando los `<p class="muted">` planos. Acepta un `tag` (`div` o `li`) porque se usa dentro de un `<div>` (puntos limpios) y de un `<ul>` (historial).
- `loadRecyclePoints()` y `loadHistory()` ahora usan `stateBox()` en sus tres estados (cargando/vacío/error) y `materialChips()` / `materialIcon()` al renderizar los datos.
- El mensaje de éxito al registrar un aporte ahora incluye el ícono del material registrado.

No se tocó `public/js/api.js`: la capa de acceso a la API ya funcionaba correctamente y no formaba parte del alcance de UI/UX.

### `src/controllers/auth.controller.js` (único cambio de backend)

- El endpoint `POST /api/auth/login` ahora responde también con `usuario: { id, rut, nombreCompleto }`, además del `token`. Antes solo devolvía el token, y el frontend (`app.js`) tenía que recurrir a un nombre genérico ("Reciclador") porque no recibía el nombre real de quien inició sesión. Este cambio hace que el saludo personalizado "Hola, {nombre}" del panel funcione siempre, sin tocar rutas, modelos ni la lógica de aportes/puntos limpios.

## Fuera de alcance (a propósito)

No se modificaron: rutas, modelos, middlewares (salvo lectura), seeders, configuración de base de datos, `package.json`, ni la lógica de negocio de aportes o puntos limpios. Los problemas de seguridad y funcionalidad detectados durante la revisión (por ejemplo, que `POST /api/recycle-points` no requiere autenticación) quedaron documentados en el `README.md`, sección "Problemas conocidos y mejoras futuras", para que el equipo decida cómo abordarlos.
