require('dotenv').config()
const express = require('express')
const path = require('path')
const sequelize = require('./src/config/database.js')
const mainRoutes = require('./src/routes')
const seedRecyclePoints = require('./src/seeders/seed')

require('./src/models')

if (!process.env.JWT_SECRET) {
  console.warn('Advertencia: JWT_SECRET no está definido en .env; se usará un secreto por defecto inseguro. Configúralo antes de desplegar a producción.')
}

const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use(express.static(path.join(__dirname, 'public')));

// API
app.use('/api', mainRoutes)

// Manejador de rutas no encontradas
app.use('/api', (req, res) => {
  res.status(404).json({
    error: "Ruta de API no encontrada"
  })
})

const PORT = process.env.PORT || 4000

// Inicialización
const startServer = async () => {
  try {
    // { force: true } SOLO si necesitas borrar y recrear las tablas
    await sequelize.sync({ force: false })
    console.log('Base de datos sincronizada con éxito.')

    await seedRecyclePoints() //Ejectamos el seeder para cargar los puntos a la base de datos

    app.listen(PORT, () => {
      console.log(`Servidor de EcoRuta corriendo en http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Error al conectar con la base de datos:', error)
  }
}

startServer()
