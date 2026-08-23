const express = require('express')
const { getRecyclePoints, createRecyclePoint } = require('../controllers/recycle.controller.js')
const verifyToken = require('../middlewares/authMiddleware.js')
const router = express.Router()


router.get('/', getRecyclePoints) // GET /api/recycle-points (público, admite ?comuna=)
router.post('/', verifyToken, createRecyclePoint) // POST /api/recycle-points (requiere sesión)

// Exportación directa
module.exports = router
