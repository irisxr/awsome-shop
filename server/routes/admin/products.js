const express = require('express')
const router = express.Router()

// POST /api/admin/products
router.post('/', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

// PUT /api/admin/products/:id
router.put('/:id', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

// PATCH /api/admin/products/:id/status
router.patch('/:id/status', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

module.exports = router
