const express = require('express')
const router = express.Router()
const { listRewardTiers } = require('../controllers/rewards.controller.js')

// GET /api/rewards/tiers (público)
router.get('/tiers', listRewardTiers)

// Exportación directa
module.exports = router
