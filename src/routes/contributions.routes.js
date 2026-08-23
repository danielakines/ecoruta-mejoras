const express = require('express')
const router = express.Router()

const verifyToken = require('../middlewares/authMiddleware.js')
const { createContribution } = require('../controllers/contribution.controller.js')


router.post('/', verifyToken, createContribution) // POST /api/contributions

// Exportación directa
module.exports = router