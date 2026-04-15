const express = require('express')
const router = express.Router()

// GET /api/products
router.get('/', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

// GET /api/products/:id
router.get('/:id', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

module.exports = router
