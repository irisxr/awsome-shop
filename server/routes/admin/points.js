const express = require('express')
const router = express.Router()

// POST /api/admin/points/grant
router.post('/grant', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

// POST /api/admin/points/deduct
router.post('/deduct', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

// GET /api/admin/points/records
router.get('/records', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

// GET /api/admin/points/records/:employeeId
router.get('/records/:employeeId', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

module.exports = router
