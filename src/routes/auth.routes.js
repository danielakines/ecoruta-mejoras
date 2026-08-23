const express = require('express')
const router = express.Router()
const { register, login } = require('../controllers/auth.controller.js')


router.post('/register', register) // POST /api/auth/register
router.post('/login', login) // POST /api/auth/login

// Exportación directa
module.exports = router