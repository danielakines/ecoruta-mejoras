const express = require('express')
const { getRecyclePoints, createRecyclePoint } = require('../controllers/recycle.controller.js')
const router = express.Router()


router.get('/', getRecyclePoints) // GET /api/recycle-points 
router.post('/', createRecyclePoint) // POST /api/recycle-points 

// Exportación directa
module.exports = router