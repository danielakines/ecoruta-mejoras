const express = require('express')
const router = express.Router()
const verifyToken = require('../middlewares/authMiddleware.js')
const { getMyContributions } = require('../controllers/user.controller.js')

// GET /api/users/me/contributions
router.get('/me/contributions', verifyToken, getMyContributions)

// Exportación directa
module.exports = router