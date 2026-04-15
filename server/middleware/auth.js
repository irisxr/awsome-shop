const jwt = require('jsonwebtoken')

/**
 * JWT 认证中间件
 * 从 Authorization: Bearer <token> 提取并验证 token
 * 验证通过后将解析结果挂载到 req.user
 */
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: '未授权，请先登录' })
  }

  const token = authHeader.split(' ')[1]
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch (err) {
    return res.status(401).json({ message: 'Token 无效或已过期' })
  }
}

module.exports = authMiddleware
