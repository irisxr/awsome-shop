/**
 * 全局错误处理中间件
 */
function errorHandler(err, req, res, next) {
  const status = err.status || 500
  const message = err.message || '服务器内部错误'

  const response = { message }

  // 生产环境不暴露堆栈信息
  if (process.env.NODE_ENV !== 'production' && err.stack) {
    response.stack = err.stack
  }

  res.status(status).json(response)
}

module.exports = errorHandler
