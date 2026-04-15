const express = require('express')
const router = express.Router()

// POST /api/admin/categories
router.post('/', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

// DELETE /api/admin/categories/:id
router.delete('/:id', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

module.exports = router
