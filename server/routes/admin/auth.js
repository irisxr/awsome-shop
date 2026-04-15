const express = require('express')
const router = express.Router()

// POST /api/admin/auth/login
router.post('/login', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

module.exports = router
