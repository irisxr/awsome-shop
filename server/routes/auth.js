const express = require('express')
const router = express.Router()

// POST /api/auth/login
router.post('/login', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  res.json({ message: '已退出登录' })
})

module.exports = router
