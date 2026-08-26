# mi-app-subida — Subida de imágenes con Express + Multer

Aplicación de práctica que expone un endpoint `POST /upload` para subir **una** imagen
y una página de prueba con Bootstrap 5 para cargarla desde el navegador.

## Estructura

```
mi-app-subida/
├─ uploads/            # destino de las imágenes (se crea si no existe)
│  └─ .gitkeep
├─ public/
│  └─ index.html       # formulario de prueba (Bootstrap 5)
├─ server.js
├─ package.json
└─ README.md
```

## Instalación y ejecución

```bash
cd mi-app-subida
npm install
npm run dev      # desarrollo, con recarga automática (nodemon)
npm start        # producción
```

El servidor queda en <http://localhost:3000> (o en el puerto de la variable de
entorno `PORT`). Abrir esa URL muestra el formulario de prueba.

## API

### `POST /upload`

- **Content-Type:** `multipart/form-data`
- **Campo del archivo:** `foto` (una sola imagen)

Respuesta de éxito (`201 Created`):

```json
{
  "ok": true,
  "mensaje": "Imagen subida correctamente.",
  "archivo": "1737039812345-482910233.png",
  "nombreOriginal": "gato.png",
  "tipo": "image/png",
  "tamano": 20481,
  "ruta": "/uploads/1737039812345-482910233.png"
}
```

Respuesta de error:

```json
{ "ok": false, "mensaje": "El archivo supera el límite de 5 MB." }
```

Las imágenes guardadas quedan accesibles en `GET /uploads/<archivo>`.

## Criterios de validación

Toda la validación se aplica en el **backend**: el atributo `accept="image/*"` del
formulario es solo una ayuda visual y el navegador o un cliente como `curl` pueden
saltárselo.

| Caso | Validación aplicada | Código HTTP | Mensaje |
|------|---------------------|-------------|---------|
| Imagen jpg/jpeg/png/gif de hasta 5 MB | MIME + extensión + firma del archivo | `201` | `Imagen subida correctamente.` |
| Extensión o MIME no permitido (ej. `.txt`, `.pdf`) | `fileFilter` de Multer | `415` | `Tipo de archivo no permitido. Solo se aceptan jpg, jpeg, png o gif.` |
| Archivo renombrado a `.png` pero que no es imagen | Firma (magic bytes) del archivo ya guardado; el archivo se elimina | `415` | `El archivo no es una imagen válida (jpg, jpeg, png o gif).` |
| Archivo mayor a 5 MB | `limits.fileSize` de Multer | `400` | `El archivo supera el límite de 5 MB.` |
| Petición sin archivo en el campo `foto` | Comprobación de `req.file` | `400` | `No se recibió ninguna imagen en el campo "foto".` |
| Archivo enviado en otro campo (ej. `imagen`) | `LIMIT_UNEXPECTED_FILE` de Multer | `400` | `Campo de archivo inesperado. Use el campo "foto".` |

Detalles de la implementación:

- **Tipos permitidos:** MIME `image/jpeg`, `image/png`, `image/gif` **y** extensión
  `.jpg`, `.jpeg`, `.png`, `.gif`. Deben coincidir ambos.
- **Verificación de contenido:** además del MIME declarado (que es manipulable), se
  leen los primeros bytes del archivo guardado para confirmar que es un JPEG, PNG o
  GIF real. Si no lo es, se borra del disco.
- **Límite de tamaño:** 5 MB (`5 * 1024 * 1024`), un solo archivo por petición.
  Multer elimina automáticamente el archivo parcial cuando se supera el límite.
- **Nombre único:** `Date.now()` + número aleatorio + extensión original en minúsculas,
  para evitar sobrescribir archivos con el mismo nombre.

## Pruebas rápidas con curl

```bash
# Éxito → 201
curl -i -F "foto=@./imagen.jpg" http://localhost:3000/upload

# Tipo no permitido → 415
curl -i -F "foto=@./documento.txt" http://localhost:3000/upload

# Mayor a 5 MB → 400
head -c 6291456 /dev/urandom > grande.png
curl -i -F "foto=@./grande.png" http://localhost:3000/upload

# Sin archivo → 400
curl -i -X POST http://localhost:3000/upload
```

## Notas

- La carpeta `uploads/` se versiona vacía mediante `.gitkeep`; su contenido está
  ignorado en `.gitignore`.
- Este proyecto es independiente de la aplicación EcoRuta que vive en la raíz del
  repositorio: tiene su propio `package.json` y sus propias dependencias.
