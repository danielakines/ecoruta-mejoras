const express = require('express')
const path = require('path')
const fs = require('fs')
const multer = require('multer')

const app = express()
const PORT = process.env.PORT || 3000

// Carpeta de destino: se crea si no existe
const UPLOAD_DIR = path.join(__dirname, 'uploads')
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const MAX_SIZE = 5 * 1024 * 1024 // 5 MB
const MIMES_PERMITIDOS = ['image/jpeg', 'image/png', 'image/gif']
const EXTENSIONES_PERMITIDAS = ['.jpg', '.jpeg', '.png', '.gif']

// Error de validación propio para diferenciarlo de los errores de Multer (415 vs 400)
class TipoNoPermitidoError extends Error {
  constructor(mensaje) {
    super(mensaje)
    this.name = 'TipoNoPermitidoError'
  }
}

// Almacenamiento en disco con nombre único
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    const unico = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`
    cb(null, unico)
  }
})

// Se validan MIME declarado y extensión: ambos deben estar en la lista blanca
const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase()
  if (!MIMES_PERMITIDOS.includes(file.mimetype) || !EXTENSIONES_PERMITIDAS.includes(ext)) {
    return cb(new TipoNoPermitidoError('Tipo de archivo no permitido. Solo se aceptan jpg, jpeg, png o gif.'))
  }
  cb(null, true)
}

const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE, files: 1 },
  fileFilter
})

// El MIME que envía el navegador es manipulable: se confirma leyendo la firma
// (magic bytes) del archivo ya guardado.
const FIRMAS = [
  { ext: 'jpg', bytes: [0xff, 0xd8, 0xff] },
  { ext: 'png', bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { ext: 'gif', bytes: [0x47, 0x49, 0x46, 0x38] }
]

const esImagenReal = (rutaArchivo) => {
  const fd = fs.openSync(rutaArchivo, 'r')
  try {
    const buffer = Buffer.alloc(8)
    const leidos = fs.readSync(fd, buffer, 0, 8, 0)
    return FIRMAS.some(({ bytes }) =>
      leidos >= bytes.length && bytes.every((b, i) => buffer[i] === b)
    )
  } finally {
    fs.closeSync(fd)
  }
}

// Estáticos: formulario de prueba y acceso a las imágenes subidas
app.use(express.static(path.join(__dirname, 'public')))
app.use('/uploads', express.static(UPLOAD_DIR))

// Endpoint de subida: un solo archivo en el campo "foto"
app.post('/upload', upload.single('foto'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ ok: false, mensaje: 'No se recibió ninguna imagen en el campo "foto".' })
  }

  if (!esImagenReal(req.file.path)) {
    fs.unlinkSync(req.file.path)
    return res.status(415).json({
      ok: false,
      mensaje: 'El archivo no es una imagen válida (jpg, jpeg, png o gif).'
    })
  }

  res.status(201).json({
    ok: true,
    mensaje: 'Imagen subida correctamente.',
    archivo: req.file.filename,
    nombreOriginal: req.file.originalname,
    tipo: req.file.mimetype,
    tamano: req.file.size,
    ruta: `/uploads/${req.file.filename}`
  })
})

// Manejo de errores de subida
app.use((err, _req, res, next) => {
  if (res.headersSent) return next(err)

  if (err instanceof multer.MulterError) {
    const mensajes = {
      LIMIT_FILE_SIZE: 'El archivo supera el límite de 5 MB.',
      LIMIT_FILE_COUNT: 'Solo se permite subir una imagen a la vez.',
      LIMIT_UNEXPECTED_FILE: 'Campo de archivo inesperado. Use el campo "foto".'
    }
    return res.status(400).json({ ok: false, mensaje: mensajes[err.code] || err.message })
  }

  if (err instanceof TipoNoPermitidoError) {
    return res.status(415).json({ ok: false, mensaje: err.message })
  }

  console.error(err)
  res.status(500).json({ ok: false, mensaje: 'Error interno del servidor.' })
})

if (require.main === module) {
  app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`))
}

module.exports = app
