const authMiddleware = require('./auth')

/**
 * 管理员权限中间件
 * 在 authMiddleware 基础上检查 req.user.isAdmin === true
 */
function adminAuthMiddleware(req, res, next) {
  authMiddleware(req, res, () => {
    if (!req.user || req.user.isAdmin !== true) {
      return res.status(403).json({ message: '权限不足，需要管理员权限' })
    }
    next()
  })
}

module.exports = adminAuthMiddleware
