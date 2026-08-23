const jwt = require('jsonwebtoken')

const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization']
    if (!authHeader) throw new Error("Sin cabecera de autorización")

    const token = authHeader.split(' ')[1]
    if (!token) throw new Error("Token no proporcionado")

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'eco_secret')
    req.user = decoded
    next()
  } catch (error) {
    const mensaje = error.name === 'TokenExpiredError'
      ? 'Tu sesión expiró. Inicia sesión nuevamente.'
      : 'Acceso denegado. Token inválido.'

    return res.status(401).json({
      error: mensaje
    })
  }
}

// Exportamos la función directamente
module.exports = verifyToken
