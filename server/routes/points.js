const express = require('express')
const router = express.Router()

// GET /api/points/balance
router.get('/balance', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

// GET /api/points/history
router.get('/history', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

module.exports = router
