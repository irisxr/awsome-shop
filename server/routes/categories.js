const express = require('express')
const router = express.Router()

// GET /api/categories
router.get('/', (req, res, next) => {
  next({ status: 501, message: '待实现' })
})

module.exports = router
