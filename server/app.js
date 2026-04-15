require('dotenv').config()

const express = require('express')
const cors = require('cors')

const authRoutes = require('./routes/auth')
const productsRoutes = require('./routes/products')
const pointsRoutes = require('./routes/points')
const ordersRoutes = require('./routes/orders')
const categoriesRoutes = require('./routes/categories')
const adminAuthRoutes = require('./routes/admin/auth')
const adminEmployeesRoutes = require('./routes/admin/employees')
const adminProductsRoutes = require('./routes/admin/products')
const adminPointsRoutes = require('./routes/admin/points')
const adminCategoriesRoutes = require('./routes/admin/categories')

const authMiddleware = require('./middleware/auth')
const adminAuthMiddleware = require('./middleware/adminAuth')
const errorHandler = require('./middleware/errorHandler')

const app = express()

// 基础中间件
app.use(cors())
app.use(express.json())

// 公开路由
app.use('/api/auth', authRoutes)
app.use('/api/admin/auth', adminAuthRoutes)
app.use('/api/categories', categoriesRoutes)

// 员工端受保护路由
app.use('/api/products', authMiddleware, productsRoutes)
app.use('/api/points', authMiddleware, pointsRoutes)
app.use('/api/orders', authMiddleware, ordersRoutes)

// 管理员端路由
app.use('/api/admin/employees', adminAuthMiddleware, adminEmployeesRoutes)
app.use('/api/admin/products', adminAuthMiddleware, adminProductsRoutes)
app.use('/api/admin/points', adminAuthMiddleware, adminPointsRoutes)
app.use('/api/admin/categories', adminAuthMiddleware, adminCategoriesRoutes)

// 全局错误处理
app.use(errorHandler)

const PORT = process.env.PORT || 3000

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`AWSomeShop server running on port ${PORT}`)

    // 注册积分到期提醒定时任务
    try {
      const cron = require('node-cron')
      cron.schedule('0 9 * * *', async () => {
        try {
          const { runDailyNotification } = require('./services/notificationService')
          await runDailyNotification()
        } catch (err) {
          console.error('积分到期提醒任务执行失败:', err)
        }
      })
      console.log('积分到期提醒定时任务已注册（每日 09:00）')
    } catch (err) {
      console.warn('定时任务注册失败（notificationService 尚未实现）:', err.message)
    }
  })
}

module.exports = app
