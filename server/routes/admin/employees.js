const express = require('express')
const router = express.Router()

// GET /api/admin/employees
router.get('/', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

// POST /api/admin/employees
router.post('/', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

// PUT /api/admin/employees/:id
router.put('/:id', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

// PATCH /api/admin/employees/:id/status
router.patch('/:id/status', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

module.exports = router
