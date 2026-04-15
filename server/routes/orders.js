const express = require('express')
const router = express.Router()

// POST /api/orders
router.post('/', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

// GET /api/orders
router.get('/', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

module.exports = router
