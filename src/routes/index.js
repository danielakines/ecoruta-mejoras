const express = require('express')
const router = express.Router()


const authRoutes = require('./auth.routes.js')
const userRoutes = require('./users.routes.js')
const recyclePointsRoutes = require('./recyclePoints.routes.js')
const contributionsRoutes = require('./contributions.routes.js')
const rewardsRoutes = require('./rewards.routes.js')

// Endpoints
router.use('/auth', authRoutes)
router.use('/users', userRoutes)
router.use('/recycle-points', recyclePointsRoutes)
router.use('/contributions', contributionsRoutes)
router.use('/rewards', rewardsRoutes)

// Exportación directa
module.exports = router
