# 实现计划：AWSomeShop 员工积分兑换商城

## 概述

本实现计划将 AWSomeShop 设计文档拆解为一系列可由代码生成代理逐步执行的编码任务。任务按后端优先、前端在后的顺序排列，每个任务在前一任务基础上递进，最终完成所有模块的集成与串联。

技术栈：Vue 2 + Element UI + i18next（前端）、Node.js + Express（后端）、本地 JSON 文件（数据库）、JWT（会话）、proper-lockfile（并发控制）、nodemailer + node-cron（邮件通知）。

---

## 任务

- [x] 1. 初始化项目结构与基础配置
  - 创建 `awsome-shop/` 根目录，按设计文档建立 `client/` 和 `server/` 子目录结构
  - 初始化 `server/package.json`，安装依赖：`express`、`jsonwebtoken`、`bcrypt`、`uuid`、`proper-lockfile`、`nodemailer`、`node-cron`、`dotenv`、`cors`
  - 初始化 `client/package.json`（Vue CLI），安装依赖：`vue`、`vue-router`、`vuex`、`element-ui`、`axios`、`i18next`
  - 创建 `server/.env.example`，包含 `JWT_SECRET`、`ENCRYPTION_KEY`、`NODE_ENV`、`PORT` 占位符
  - 创建 `server/data/` 目录，初始化空数组 JSON 文件：`employees.json`、`products.json`、`categories.json`、`orders.json`，以及 `points.json`（`{"batches":[],"records":[]}`）
  - _需求：11.4_


- [x] 2. 实现后端基础设施：文件数据库、文件锁与加密工具
  - [x] 2.1 实现 `server/db/fileDb.js`：封装 JSON 文件的读写操作（`readJson(filePath)`、`writeJson(filePath, data)`）
    - 读取时解析 JSON，写入时序列化并原子写回
    - _需求：11.6_
  - [x] 2.2 实现 `server/db/lock.js`：封装 `proper-lockfile` 的 `withLock(filePath, fn)` 函数
    - 配置 `retries: { retries: 5, minTimeout: 100, maxTimeout: 500 }`，`stale: 10000`
    - 捕获 `ELOCKED` 错误并抛出 `{ status: 503, message: '系统繁忙，请稍后重试' }`
    - _需求：11.6_
  - [x] 2.3 实现 `server/utils/crypto.js`：AES-256-GCM 加密/解密工具（`encrypt(text)`、`decrypt(data)`）
    - 使用 `process.env.ENCRYPTION_KEY` 作为密钥，IV 随机生成，输出格式 `iv:tag:encrypted`
    - _需求：11.2_
  - [x] 2.4 实现 `server/middleware/auth.js` 和 `server/middleware/adminAuth.js`
    - `authMiddleware`：验证 `Authorization: Bearer <JWT>`，解析后挂载 `req.user`
    - `adminAuthMiddleware`：在 `authMiddleware` 基础上检查 `req.user.isAdmin === true`
    - _需求：1.3、6.3_
  - [x] 2.5 实现 `server/middleware/errorHandler.js`：全局错误处理中间件
    - 生产环境不暴露堆栈信息，按设计文档的 HTTP 状态码映射返回错误响应
    - _需求：11.1_
  - [x] 2.6 实现 `server/app.js`：Express 应用入口
    - 注册 CORS、JSON 解析、所有路由模块（占位，后续任务填充）、全局错误处理中间件
    - _需求：11.1_


- [ ] 3. 实现认证模块（后端）
  - [ ] 3.1 实现 `server/services/authService.js`
    - `login(username, password)`：从 `employees.json` 查找用户，`bcrypt.compare` 验证密码，检查 `isActive`，签发 JWT（`expiresIn: '8h'`）
    - 用户名不存在或密码错误时统一返回 `{ status: 401, message: '账号或密码错误' }`（不区分原因，防止枚举）
    - _需求：1.2、1.3、1.5、6.2、6.3_
  - [ ]* 3.2 为 `authService.login` 编写属性测试
    - **属性 1：无效凭证不创建会话**
    - **验证需求：1.3**
  - [ ] 3.3 实现 `server/routes/auth.js`：`POST /api/auth/login`、`POST /api/auth/logout`（客户端清除 Token，后端返回 200）
  - [ ] 3.4 实现 `server/routes/admin/auth.js`（或复用 auth.js）：`POST /api/admin/auth/login`，验证 `isAdmin === true`
    - _需求：6.1、6.2、6.3_


- [ ] 4. 实现员工账号管理模块（后端）
  - [ ] 4.1 实现 `server/services/employeeService.js`
    - `listEmployees()`：返回员工列表（不含 `passwordHash`）
    - `createEmployee({ username, password, name, email })`：检查用户名唯一性，`bcrypt.hash(password, 10)`，生成 UUID，写入 `employees.json`
    - `updateEmployee(id, { name, email, password? })`：编辑姓名、邮箱，可选重置密码（重新哈希）
    - `setEmployeeStatus(id, isActive)`：停用/启用账号
    - _需求：7.1、7.2、7.3、7.4、7.5_
  - [ ] 4.2 实现 `server/routes/admin/employees.js`
    - `GET /api/admin/employees`、`POST /api/admin/employees`、`PUT /api/admin/employees/:id`、`PATCH /api/admin/employees/:id/status`
    - 所有路由使用 `adminAuthMiddleware`
    - _需求：7.1、7.4、7.5、7.6_
  - [ ]* 4.3 为 `employeeService.createEmployee` 编写单元测试
    - 测试用户名重复时返回错误；测试密码哈希不可逆（属性 2）
    - **属性 2：密码哈希不可逆性**
    - **验证需求：1.5、9.2**


- [ ] 5. 实现产品与分类模块（后端）
  - [ ] 5.1 实现 `server/services/categoryService.js`
    - `listCategories()`、`createCategory({ name })`（name 为 `{ zh, en }` 双语对象）、`deleteCategory(id)`
    - _需求：8.8_
  - [ ] 5.2 实现 `server/services/productService.js`
    - `listProducts({ category, keyword })`：仅返回 `isActive: true` 的产品，支持 `categoryId` 过滤和关键词搜索（匹配 `name.zh`、`name.en`、`description.zh`、`description.en`）
    - `getProduct(id)`：返回单个产品详情
    - `createProduct(data)`：验证 `pointsPrice > 0`、`inventory >= 0`，写入 `products.json`
    - `updateProduct(id, data)`：编辑产品字段，同样验证价格和库存约束
    - `setProductStatus(id, isActive)`：上架/下架
    - _需求：2.1、2.2、2.3、8.1、8.2、8.3、8.4、8.5、8.6、8.7_
  - [ ]* 5.3 为 `productService.listProducts` 编写属性测试
    - **属性 3：分类过滤结果子集正确性**（过滤结果每个产品的 `categoryId` 等于目标分类，且结果是全量子集）
    - **验证需求：2.2、CP-8**
  - [ ]* 5.4 为 `productService.listProducts` 编写属性测试
    - **属性 4：搜索结果关键词包含性**（搜索结果每个产品名称或描述包含关键词，结果数量不超过全量）
    - **验证需求：2.3、CP-7**
  - [ ] 5.5 实现 `server/routes/products.js`（员工端）：`GET /api/products`、`GET /api/products/:id`，使用 `authMiddleware`
  - [ ] 5.6 实现 `server/routes/categories.js`：`GET /api/categories`（公开或需登录均可）
  - [ ] 5.7 实现 `server/routes/admin/products.js`：`POST /api/admin/products`、`PUT /api/admin/products/:id`、`PATCH /api/admin/products/:id/status`，使用 `adminAuthMiddleware`
  - [ ] 5.8 实现 `server/routes/admin/categories.js`：`POST /api/admin/categories`、`DELETE /api/admin/categories/:id`，使用 `adminAuthMiddleware`
    - _需求：8.8_


- [ ] 6. 实现积分模块（后端）
  - [ ] 6.1 实现 `server/services/pointsService.js` 核心计算函数
    - `calculateBalance(batches, today)`：对 `expiryDate >= today` 的批次求 `remaining` 之和（`expiryDate` 等于今天视为有效）
    - `deductPoints(batches, amount)`：按 FIFO（最早过期优先）扣减有效批次的 `remaining`，返回更新后的批次数组
    - `grantPoints(employeeId, { amount, expiryDate, reason, grantedBy })`：追加新 batch 和 record，使用文件锁
    - `adminDeductPoints(employeeId, { amount, reason, operatedBy })`：扣减积分并追加 record，使用文件锁
    - `getEmployeeHistory(employeeId)`：返回该员工的所有 records
    - _需求：3.1、3.2、3.4、9.1、9.2、9.4_
  - [ ]* 6.2 为 `pointsService.calculateBalance` 编写属性测试
    - **属性 5：有效积分余额排除过期批次**（余额等于 `expiryDate >= today` 批次的 `remaining` 之和）
    - **验证需求：3.4、4.7、CP-5**
  - [ ]* 6.3 为 `pointsService.deductPoints` 编写单元测试
    - 测试 FIFO 扣减顺序；测试积分不足时抛出错误；测试扣减后余额守恒
    - _需求：4.2、CP-1、CP-2_
  - [ ] 6.4 实现 `server/routes/points.js`（员工端）
    - `GET /api/points/balance`：返回当前员工有效积分余额
    - `GET /api/points/history`：返回员工积分变动明细（含过期标记）
    - 使用 `authMiddleware`，只能查询自己的数据
    - _需求：3.1、3.2、3.3、9.6_
  - [ ] 6.5 实现 `server/routes/admin/points.js`（管理员端）
    - `POST /api/admin/points/grant`、`POST /api/admin/points/deduct`
    - `GET /api/admin/points/records`、`GET /api/admin/points/records/:employeeId`
    - 使用 `adminAuthMiddleware`
    - _需求：9.1、9.2、9.3、9.4、9.5、9.7_


- [ ] 7. 实现兑换模块（后端，含并发控制）
  - [ ] 7.1 实现 `server/services/orderService.js`
    - `createOrder(employeeId, { productId, shippingName, shippingPhone, shippingAddress })`：
      1. 验证收货信息完整性（姓名、手机号、地址均不为空）
      2. 使用 `withLock` 同时锁定 `points.json` 和 `products.json`
      3. 读取产品，检查 `isActive` 且 `inventory > 0`
      4. 计算员工有效积分余额，检查余额 >= `pointsPrice`
      5. 调用 `deductPoints` 按 FIFO 扣减积分，写回 `points.json`
      6. 产品 `inventory -= 1`，写回 `products.json`
      7. 对 `shippingPhone` 和 `shippingAddress` 调用 `encrypt()` 加密后存储
      8. 追加订单记录（含 `productNameSnapshot`）到 `orders.json`
    - `getEmployeeOrders(employeeId)`：返回该员工订单，按 `createdAt` 倒序排列
    - _需求：4.1、4.2、4.3、4.4、4.5、4.6、5.1、5.2、11.2_
  - [ ]* 7.2 为 `orderService.createOrder` 编写属性测试
    - **属性 6：兑换成功后积分守恒**（余额减少量恰好等于 `pointsPrice`）
    - **验证需求：4.2、CP-1、CP-2**
  - [ ]* 7.3 为 `orderService.createOrder` 编写属性测试
    - **属性 7：积分不足时兑换被拒绝且状态不变**
    - **验证需求：4.3**
  - [ ]* 7.4 为 `orderService.createOrder` 编写属性测试
    - **属性 8：库存为零时兑换被拒绝且状态不变**
    - **验证需求：4.4、CP-3**
  - [ ]* 7.5 为 `orderService.getEmployeeOrders` 编写属性测试
    - **属性 9：订单列表按时间倒序排列**（任意相邻两条记录满足前者 `createdAt >= 后者 createdAt`）
    - **验证需求：5.2**
  - [ ]* 7.6 为并发兑换场景编写属性测试
    - **属性 10：并发兑换不超卖**（`Promise.all` 模拟并发，成功兑换数量不超过初始库存）
    - **验证需求：9.6、CP-3、CP-6**
  - [ ] 7.7 实现 `server/routes/orders.js`（员工端）
    - `POST /api/orders`、`GET /api/orders`，使用 `authMiddleware`
    - _需求：4.1、4.2、5.1、5.2_


- [ ] 8. 实现积分到期邮件提醒模块（后端）
  - [ ] 8.1 实现 `server/services/notificationService.js`
    - `scanExpiringBatches(today)`：扫描 `points.json` 中所有 `expiryDate` 在 `[today, today+7天]` 范围内且 `remaining > 0` 的批次，按 `employeeId` 分组
    - `sendExpiryEmail(employee, batches)`：使用 `nodemailer` 向员工邮箱发送汇总提醒邮件，列出每个批次的积分数量和过期日期
    - `runDailyNotification()`：整合扫描与发送，每个员工每天最多发一封；若员工无邮箱则跳过并记录日志
    - _需求：10.1、10.2、10.3、10.4、10.5_
  - [ ] 8.2 在 `server/app.js` 中注册 `node-cron` 定时任务，每日 09:00 调用 `runDailyNotification()`
    - Cron 表达式：`'0 9 * * *'`
    - _需求：10.1_
  - [ ]* 8.3 为 `notificationService.scanExpiringBatches` 编写单元测试
    - 测试边界：`expiryDate` 等于今天（有效）、等于今天+7天（有效）、等于今天+8天（不扫描）、`remaining = 0`（不扫描）
    - _需求：10.1_


- [ ] 9. 后端集成检查点
  - 确保所有后端路由已注册到 `server/app.js`
  - 运行所有单元测试和属性测试，确保全部通过
  - 使用 curl 或 Postman 手动验证：登录 → 获取 Token → 访问受保护接口 → 兑换流程
  - 确保所有测试通过，如有问题请向用户说明。


- [ ] 10. 实现前端基础设施：路由、状态管理与国际化
  - [ ] 10.1 实现 `client/src/i18n/index.js`：初始化 i18next，加载 `zh.json` 和 `en.json`，从 `localStorage` 读取语言偏好，封装为 Vue 插件（提供 `$t()` 方法）
    - 创建 `zh.json` 和 `en.json`，包含所有界面文案的翻译键（产品、积分、订单、错误提示等）
    - _需求：2.6、11.3_
  - [ ] 10.2 实现 `client/src/api/index.js`：封装 Axios 实例
    - 请求拦截器：从 `localStorage` 读取 Token，注入 `Authorization: Bearer <token>` 请求头
    - 响应拦截器：统一处理 401（跳转登录页）和其他错误
    - _需求：1.4_
  - [ ] 10.3 实现 Vuex store 模块
    - `store/modules/auth.js`：`token`、`user` 状态，`login`/`logout` action
    - `store/modules/products.js`：`list`、`categories`、`currentCategory`、`searchKeyword`、`loading` 状态
    - `store/modules/points.js`：`balance`、`records` 状态
    - `store/modules/orders.js`：`list` 状态
    - _需求：1.2、1.4_
  - [ ] 10.4 实现 `client/src/router/index.js`：配置所有路由（见设计文档路由表），添加导航守卫
    - 需登录路由：检查 Vuex `auth.token`，未登录跳转 `/login`
    - 需管理员路由：检查 `auth.user.isAdmin`，非管理员跳转 `/`
    - 新增 `/admin/employees` 路由指向 `EmployeeManage.vue`
    - _需求：1.2、6.2_


- [ ] 11. 实现登录页面（前端）
  - [ ] 11.1 实现 `client/src/views/Login.vue`：员工登录页
    - Element UI 表单，包含账号和密码输入框，提交时调用 `POST /api/auth/login`
    - 登录成功后将 Token 存入 Vuex 和 `localStorage`，跳转至 `/`
    - 登录失败时显示错误提示（使用 `$t()` 国际化）
    - _需求：1.1、1.2、1.3_
  - [ ] 11.2 实现 `client/src/views/AdminLogin.vue`：管理员登录页
    - 与员工登录页独立，调用 `POST /api/admin/auth/login`，成功后跳转至 `/admin`
    - _需求：6.1、6.2、6.3_
  - [ ] 11.3 实现 `client/src/components/LanguageSwitch.vue`：语言切换组件
    - 点击切换中/英文，调用 `i18next.changeLanguage()`，更新 `localStorage`，触发全局重渲染
    - _需求：2.6、11.3_


- [ ] 12. 实现产品浏览页面（前端）
  - [ ] 12.1 实现 `client/src/components/ProductCard.vue`：产品卡片组件
    - 展示产品名称（双语）、积分价格、所属分类
    - 库存为零时显示"缺货"标签（`$t('product.outOfStock')`），兑换按钮禁用
    - 库存大于零时兑换按钮可用
    - _需求：2.1、2.4、2.5_
  - [ ] 12.2 实现 `client/src/views/shop/ProductList.vue`：产品列表页
    - 页面加载时调用 `GET /api/categories` 和 `GET /api/products`，渲染分类过滤标签和产品卡片网格
    - 点击分类标签时更新 `currentCategory`，重新请求 `GET /api/products?category=xxx`
    - 搜索框输入关键词并提交时请求 `GET /api/products?keyword=xxx`
    - 顶部展示 `PointsBadge` 组件和 `LanguageSwitch` 组件
    - _需求：2.1、2.2、2.3、2.6_
  - [ ] 12.3 实现 `client/src/components/PointsBadge.vue`：积分余额展示组件
    - 调用 `GET /api/points/balance`，展示当前有效积分余额
    - _需求：3.1_


- [ ] 13. 实现产品兑换页面（前端）
  - [ ] 13.1 实现 `client/src/components/ShippingForm.vue`：收货信息表单组件
    - Element UI 表单，包含姓名、手机号、收货地址三个必填字段
    - 前端校验：三个字段均不为空，手机号格式验证
    - _需求：4.1、4.5_
  - [ ] 13.2 实现 `client/src/views/shop/ProductDetail.vue`：产品详情与兑换页
    - 调用 `GET /api/products/:id` 展示产品详情（名称、描述、积分价格、库存状态）
    - 嵌入 `ShippingForm` 组件，点击"立即兑换"时调用 `POST /api/orders`
    - 兑换成功后展示成功提示（含订单编号），使用 `$t('order.success')`
    - 积分不足时展示 `$t('error.insufficientPoints')`，库存不足时展示 `$t('error.outOfStock')`
    - _需求：4.1、4.2、4.3、4.4、4.5、4.6、4.7_


- [ ] 14. 实现积分与订单历史页面（前端）
  - [ ] 14.1 实现 `client/src/views/shop/PointsPage.vue`：积分余额与明细页
    - 调用 `GET /api/points/balance` 展示有效积分总余额
    - 调用 `GET /api/points/history` 展示积分变动明细列表（变动类型、数量、时间）
    - 对过期积分批次显示"已过期"标签
    - _需求：3.1、3.2、3.3、3.4_
  - [ ] 14.2 实现 `client/src/views/shop/OrderHistory.vue`：兑换历史页
    - 调用 `GET /api/orders` 展示订单列表（产品名称快照、消耗积分、兑换时间、订单状态）
    - 列表按兑换时间倒序排列（后端已保证，前端直接渲染）
    - _需求：5.1、5.2_


- [ ] 15. 实现管理后台页面（前端）
  - [ ] 15.1 实现 `client/src/views/admin/Dashboard.vue`：管理后台首页
    - 展示导航菜单（产品管理、分类管理、积分管理、员工管理），使用 Element UI `el-menu`
    - _需求：6.2_
  - [ ] 15.2 实现 `client/src/views/admin/ProductManage.vue`：产品管理页
    - 展示产品列表（含上下架状态），支持新增、编辑、上架/下架操作
    - 新增/编辑使用 Element UI 对话框表单，验证积分价格 > 0、库存 >= 0
    - 调用 `POST /api/admin/products`、`PUT /api/admin/products/:id`、`PATCH /api/admin/products/:id/status`
    - _需求：8.1、8.2、8.3、8.4、8.5、8.6、8.7_
  - [ ] 15.3 实现 `client/src/views/admin/CategoryManage.vue`：分类管理页
    - 展示分类列表，支持新增（双语名称）和删除分类
    - 调用 `POST /api/admin/categories`、`DELETE /api/admin/categories/:id`
    - _需求：8.8_
  - [ ] 15.4 实现 `client/src/views/admin/PointsManage.vue`：积分管理页
    - 员工选择器（调用 `GET /api/admin/employees`），发放/扣除积分表单
    - 发放时必填：积分数量、有效期、操作原因；扣除时必填：积分数量、操作原因
    - 验证积分数量 > 0
    - 调用 `POST /api/admin/points/grant`、`POST /api/admin/points/deduct`
    - _需求：9.1、9.2、9.3、9.4_
  - [ ] 15.5 实现 `client/src/views/admin/PointsRecords.vue`：积分操作记录页
    - 展示所有积分操作记录（操作类型、涉及员工、积分数量、操作原因、操作时间）
    - 支持按员工筛选，调用 `GET /api/admin/points/records` 或 `GET /api/admin/points/records/:employeeId`
    - _需求：9.5、9.7_
  - [ ] 15.6 实现 `client/src/views/admin/EmployeeManage.vue`：员工账号管理页（新增页面）
    - 展示员工列表（用户名、姓名、邮箱、账号状态）
    - 支持新增员工（用户名、初始密码、姓名、邮箱）、编辑员工（姓名、邮箱、重置密码）、停用/启用账号
    - 用户名重复时展示错误提示
    - 调用 `GET /api/admin/employees`、`POST /api/admin/employees`、`PUT /api/admin/employees/:id`、`PATCH /api/admin/employees/:id/status`
    - _需求：7.1、7.2、7.3、7.4、7.5、7.6_


- [ ] 16. 集成串联：前后端联调与 App.vue 完善
  - [ ] 16.1 完善 `client/src/App.vue`：根组件
    - 配置 `<router-view>`，在顶层提供语言切换入口
    - 应用启动时从 `localStorage` 恢复 Token 和语言设置
    - _需求：2.6、11.3_
  - [ ] 16.2 完善 `client/src/main.js`：注册 Vue Router、Vuex、Element UI、i18n 插件，挂载根组件
  - [ ] 16.3 配置 `client/vue.config.js`：设置 API 代理（`/api` → `http://localhost:3000`），解决开发环境跨域
  - [ ] 16.4 在 `server/app.js` 中确认所有路由模块（auth、products、categories、points、orders、admin/*）均已正确注册，路由前缀与 API 设计文档一致
    - _需求：11.1_


- [ ] 17. 编写自动化测试套件
  - [ ] 17.1 配置测试框架
    - 在 `server/package.json` 中安装测试依赖：`jest`、`supertest`、`fast-check`
    - 创建 `server/jest.config.js`：配置测试目录（`tests/`）、覆盖率收集、测试超时（并发测试设为 15000ms）
    - 创建 `server/tests/helpers/setupTestData.js`：提供测试用的临时 JSON 数据文件工厂函数，每个测试用例使用独立临时目录，测试后自动清理
    - _需求：11.1_

  - [ ] 17.2 编写单元测试：`server/tests/unit/pointsService.test.js`
    - `calculateBalance`：
      - 测试全部未过期批次时余额等于所有 `remaining` 之和
      - 测试全部过期批次时余额为 0
      - 测试 `expiryDate` 等于今天时视为有效（边界值）
      - 测试混合过期/未过期批次时只计算未过期部分
    - `deductPoints`：
      - 测试 FIFO 顺序：优先消耗最早过期的批次
      - 测试精确扣减：扣减后各批次 `remaining` 之和等于原余额减去扣减量
      - 测试积分不足时抛出错误且批次数据不变
      - 测试跨批次扣减：单次扣减跨越多个批次
    - _需求：3.4、4.2、4.3、CP-1、CP-2、CP-5_

  - [ ] 17.3 编写单元测试：`server/tests/unit/productService.test.js`
    - `listProducts`：
      - 测试仅返回 `isActive: true` 的产品
      - 测试按 `categoryId` 过滤后结果均属于该分类
      - 测试关键词搜索匹配中文名称、英文名称、中文描述、英文描述
      - 测试关键词搜索不匹配时返回空数组
    - `createProduct`：
      - 测试 `pointsPrice <= 0` 时抛出验证错误
      - 测试 `inventory < 0` 时抛出验证错误
      - 测试合法数据时成功写入并返回新产品
    - _需求：2.1、2.2、2.3、8.6、8.7_

  - [ ] 17.4 编写单元测试：`server/tests/unit/orderService.test.js`
    - `createOrder`：
      - 测试收货信息缺失（姓名/手机号/地址为空）时返回 400
      - 测试库存为 0 时返回 400 且积分和库存均不变
      - 测试积分不足时返回 400 且积分和库存均不变
      - 测试兑换成功后积分余额减少量等于 `pointsPrice`（CP-2）
      - 测试兑换成功后库存减少 1 且不为负数（CP-3）
      - 测试收货信息（手机号、地址）以加密形式存储（不含明文）
    - `getEmployeeOrders`：
      - 测试返回结果按 `createdAt` 倒序排列
      - 测试只返回当前员工的订单
    - _需求：4.1、4.2、4.3、4.4、4.5、5.2、11.2_

  - [ ] 17.5 编写单元测试：`server/tests/unit/notificationService.test.js`
    - `scanExpiringBatches`：
      - 测试 `expiryDate` 等于今天时被扫描到（边界值）
      - 测试 `expiryDate` 等于今天+7天时被扫描到（边界值）
      - 测试 `expiryDate` 等于今天+8天时不被扫描
      - 测试 `remaining = 0` 的批次不被扫描
      - 测试结果按 `employeeId` 正确分组
    - _需求：10.1_

  - [ ] 17.6 编写属性测试：`server/tests/property/points.property.test.js`
    - **属性 1：无效凭证不创建会话** — 随机用户名/密码，验证不存在账号或错误密码均返回 401
    - **属性 2：密码哈希不可逆性** — 随机密码，验证两次哈希结果不同（加盐），`verifyPassword` 能正确验证
    - **属性 5：有效积分余额排除过期批次** — 随机批次集合，验证余额等于 `expiryDate >= today` 批次的 `remaining` 之和
    - 每个属性运行 100 次，注释格式：`// Feature: awsome-shop, Property N: 属性名称`
    - _需求：1.3、1.5、3.4、CP-5_

  - [ ] 17.7 编写属性测试：`server/tests/property/products.property.test.js`
    - **属性 3：分类过滤结果子集正确性** — 随机产品数组 + 随机分类 ID，验证过滤结果每个产品 `categoryId` 匹配，且结果是全量子集
    - **属性 4：搜索结果关键词包含性** — 随机产品数组 + 随机关键词，验证结果每个产品名称或描述包含关键词，结果数量 <= 全量
    - 每个属性运行 100 次
    - _需求：2.2、2.3、CP-7、CP-8_

  - [ ] 17.8 编写属性测试：`server/tests/property/orders.property.test.js`
    - **属性 6：兑换成功后积分守恒** — 随机积分状态 + 随机产品价格，验证扣减后余额减少量恰好等于 `pointsPrice`
    - **属性 7：积分不足时兑换被拒绝且状态不变** — 生成余额 < 价格的场景，验证拒绝后余额和库存均不变
    - **属性 8：库存为零时兑换被拒绝且状态不变** — 生成库存为 0 的场景，验证拒绝后积分和库存均不变
    - **属性 9：订单列表按时间倒序排列** — 随机订单数组，验证任意相邻两条满足前者 `createdAt >= 后者`
    - 每个属性运行 100 次
    - _需求：4.2、4.3、4.4、5.2、CP-1、CP-2、CP-3_

  - [ ] 17.9 编写集成测试：`server/tests/integration/auth.test.js`
    - 使用 `supertest` 对真实 Express 应用发起 HTTP 请求，使用临时测试数据文件
    - 测试用例：
      - `POST /api/auth/login` 正确凭证 → 200 + JWT Token
      - `POST /api/auth/login` 错误密码 → 401
      - `POST /api/auth/login` 不存在用户名 → 401
      - `POST /api/auth/login` 停用账号 → 401
      - 携带有效 Token 访问受保护接口 → 200
      - 不携带 Token 访问受保护接口 → 401
      - 员工 Token 访问管理员接口 → 403
      - `POST /api/admin/auth/login` 管理员账号 → 200 + JWT
    - _需求：1.2、1.3、6.2、6.3、7.5_

  - [ ] 17.10 编写集成测试：`server/tests/integration/redeem.test.js`
    - 测试用例：
      - 完整兑换流程：积分扣减 + 库存扣减 + 订单生成 + 收货信息加密存储
      - 积分不足时返回 400，积分和库存均不变
      - 库存为零时返回 400，积分不变
      - 收货信息缺失时返回 400
      - 兑换成功后 `GET /api/orders` 返回该订单（倒序第一条）
      - 兑换成功后 `GET /api/points/balance` 余额正确减少
    - _需求：4.1、4.2、4.3、4.4、4.5、4.6、5.1_

  - [ ] 17.11 编写并发集成测试：`server/tests/integration/concurrent.test.js`
    - **属性 10：并发兑换不超卖**
    - 初始化库存为 N（如 5）的产品，使用 `Promise.all` 同时发起 N+5 个兑换请求
    - 验证：成功兑换数量 === N，失败数量 === 5，最终库存 === 0（不为负数）
    - 验证：所有员工积分扣减总量 === N × `pointsPrice`
    - _需求：11.6、CP-3、CP-6_

  - [ ] 17.12 在 `server/package.json` 中配置测试脚本
    - `"test"`: `"jest --runInBand"` — 串行运行所有测试（避免文件锁冲突）
    - `"test:unit"`: `"jest tests/unit --runInBand"`
    - `"test:property"`: `"jest tests/property --runInBand"`
    - `"test:integration"`: `"jest tests/integration --runInBand"`
    - `"test:coverage"`: `"jest --runInBand --coverage"` — 生成覆盖率报告
    - _需求：11.1_

- [ ] 18. 最终检查点 - 全量测试与验收
  - 运行 `npm test` 确保所有测试通过（单元 + 属性 + 集成 + 并发）
  - 运行 `npm run test:coverage` 确认核心服务（pointsService、orderService、productService）覆盖率 >= 80%
  - 验证以下端到端流程（通过集成测试）：
    - 员工登录 → 浏览产品 → 兑换产品 → 查看积分明细 → 查看订单历史
    - 管理员登录 → 新增员工 → 发放积分 → 新增产品 → 查看积分记录
  - 确保所有测试通过，如有问题请向用户说明。

---

## 备注

- 标有 `*` 的子任务为可选测试任务，可在 MVP 阶段跳过以加快交付
- 每个任务均引用了对应的需求编号，便于追溯
- 检查点任务（任务 9、17）确保阶段性验证
- 属性测试使用 `fast-check` 库，每个属性测试需在注释中标注对应属性编号，格式：`// Feature: awsome-shop, Property N: 属性名称`
- 收货信息（手机号、地址）在写入前必须调用 `encrypt()`，读取时调用 `decrypt()`，不得明文存储
- 兑换操作必须同时锁定 `points.json` 和 `products.json`，不得只锁其中一个
