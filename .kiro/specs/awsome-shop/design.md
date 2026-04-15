# AWSomeShop 设计文档

## 概述

AWSomeShop 是一个员工积分兑换商城系统，部署于本地服务器，面向约 1 万名员工提供 7×24 小时服务。员工使用 !AWSome 积分兑换商城产品，积分由管理员手动发放。系统提供中英文双语界面，支持产品分类浏览与搜索、自动积分扣除、收货信息填写及订单管理。

### 技术选型

| 层次 | 技术 |
|------|------|
| 前端 | Vue 2 + Element UI + Vue Router + Vuex + i18next（国际化） |
| 后端 | Node.js + Express（REST API） |
| 数据库 | 本地 JSON 文件（主数据库） |
| 会话管理 | JWT（JSON Web Token） |
| 并发控制 | proper-lockfile（文件锁） |
| 部署 | 本地服务器，直接运行 |

选型理由：
- 本地 JSON 文件作为数据库，无需安装任何数据库服务，部署简单
- proper-lockfile 提供文件级别的互斥锁，保证积分扣除和库存扣减的并发安全（需求 9.6）
- JWT 无状态会话管理，无需 Redis，存储于内存/JSON 文件
- Vue 2 + Element UI 提供成熟的企业级 UI 组件库
- i18next 支持中英文双语切换（需求 2.6、9.3）

---

## 架构

系统采用前后端分离的三层架构，前端为 Vue 2 SPA，后端为 Express REST API，数据持久化到本地 JSON 文件。

```mermaid
graph TD
    subgraph 客户端
        A[员工端 Vue 2 SPA]
        B[管理后台 Vue 2 SPA]
    end
    subgraph 服务端
        C[Express REST API]
        D[JWT 认证中间件]
        E[业务逻辑层 Service]
        F[文件锁 proper-lockfile]
    end
    subgraph 数据层
        G[data/employees.json]
        H[data/products.json]
        I[data/categories.json]
        J[data/points.json]
        K[data/orders.json]
    end

    A -->|HTTP/JSON + JWT| C
    B -->|HTTP/JSON + JWT| C
    C --> D
    D --> E
    E --> F
    F --> G
    F --> H
    F --> I
    F --> J
    F --> K
```

### 请求流程

1. 客户端发起 HTTP 请求，请求头携带 `Authorization: Bearer <JWT>`
2. JWT 认证中间件验证 Token 有效性，解析用户身份
3. 业务逻辑层处理请求
4. 对于写操作（兑换、积分变更、库存更新），使用 proper-lockfile 获取对应 JSON 文件的互斥锁
5. 读取 JSON 文件 → 修改内存数据 → 写回文件 → 释放锁

---

## 组件与接口

### 前端组件层次结构

```
src/
├── App.vue                    # 根组件，语言切换、路由出口
├── router/
│   └── index.js               # Vue Router 路由配置
├── store/
│   ├── index.js               # Vuex store 入口
│   ├── modules/
│   │   ├── auth.js            # 认证状态（token、用户信息）
│   │   ├── products.js        # 产品列表、分类、搜索状态
│   │   ├── points.js          # 积分余额、明细状态
│   │   └── orders.js          # 订单历史状态
├── views/
│   ├── Login.vue              # 员工登录页
│   ├── AdminLogin.vue         # 管理员登录页
│   ├── shop/
│   │   ├── ProductList.vue    # 产品列表页（含分类过滤、搜索）
│   │   ├── ProductDetail.vue  # 产品详情 + 兑换表单
│   │   ├── PointsPage.vue     # 积分余额与明细页
│   │   └── OrderHistory.vue   # 兑换历史页
│   └── admin/
│       ├── Dashboard.vue      # 管理后台首页
│       ├── ProductManage.vue  # 产品管理页
│       ├── CategoryManage.vue # 分类管理页
│       ├── PointsManage.vue   # 积分管理页
│       └── PointsRecords.vue  # 积分操作记录页
├── components/
│   ├── ProductCard.vue        # 产品卡片组件
│   ├── ShippingForm.vue       # 收货信息表单组件
│   ├── PointsBadge.vue        # 积分余额展示组件
│   └── LanguageSwitch.vue     # 语言切换组件
├── i18n/
│   ├── index.js               # i18next 初始化
│   ├── zh.json                # 中文翻译
│   └── en.json                # 英文翻译
└── api/
    └── index.js               # Axios 封装，统一请求拦截（JWT 注入）
```

### Vue Router 路由配置

| 路径 | 组件 | 守卫 | 描述 |
|------|------|------|------|
| `/login` | Login.vue | 公开 | 员工登录 |
| `/admin/login` | AdminLogin.vue | 公开 | 管理员登录 |
| `/` | ProductList.vue | 需登录 | 商城首页/产品列表 |
| `/products/:id` | ProductDetail.vue | 需登录 | 产品详情与兑换 |
| `/points` | PointsPage.vue | 需登录 | 积分余额与明细 |
| `/orders` | OrderHistory.vue | 需登录 | 兑换历史 |
| `/admin` | Dashboard.vue | 需管理员 | 管理后台首页 |
| `/admin/products` | ProductManage.vue | 需管理员 | 产品管理 |
| `/admin/categories` | CategoryManage.vue | 需管理员 | 分类管理 |
| `/admin/points` | PointsManage.vue | 需管理员 | 积分管理 |
| `/admin/points/records` | PointsRecords.vue | 需管理员 | 积分操作记录 |

### Vuex 状态管理

```javascript
// store/modules/auth.js
state: {
  token: localStorage.getItem('token') || null,
  user: null,   // { id, username, name, isAdmin }
}

// store/modules/products.js
state: {
  list: [],
  categories: [],
  currentCategory: null,
  searchKeyword: '',
  loading: false,
}

// store/modules/points.js
state: {
  balance: 0,
  records: [],   // 积分变动明细
}

// store/modules/orders.js
state: {
  list: [],      // 兑换历史
}
```

### 国际化方案（i18next）

```javascript
// i18n/index.js
import i18next from 'i18next'
import zh from './zh.json'
import en from './en.json'

i18next.init({
  lng: localStorage.getItem('lang') || 'zh',
  resources: { zh: { translation: zh }, en: { translation: en } },
})

// Vue 插件封装，提供 $t() 方法
// 语言切换时更新 localStorage 并调用 i18next.changeLanguage()
```

翻译键示例：
```json
// zh.json
{
  "product.outOfStock": "缺货",
  "product.redeem": "立即兑换",
  "points.balance": "可用积分",
  "order.success": "兑换成功",
  "error.insufficientPoints": "积分余额不足",
  "error.outOfStock": "产品库存不足"
}
```

### 后端模块划分

```
server/
├── app.js                     # Express 应用入口
├── routes/
│   ├── auth.js                # 认证路由
│   ├── products.js            # 产品路由（员工端）
│   ├── points.js              # 积分路由（员工端）
│   ├── orders.js              # 订单路由（员工端）
│   ├── categories.js          # 分类路由
│   └── admin/
│       ├── products.js        # 产品管理路由（管理员）
│       ├── points.js          # 积分管理路由（管理员）
│       └── categories.js      # 分类管理路由（管理员）
├── middleware/
│   ├── auth.js                # JWT 验证中间件
│   ├── adminAuth.js           # 管理员权限中间件
│   └── errorHandler.js        # 全局错误处理中间件
├── services/
│   ├── authService.js         # 认证业务逻辑
│   ├── employeeService.js     # 员工账号管理（创建、编辑、停用）
│   ├── productService.js      # 产品业务逻辑
│   ├── pointsService.js       # 积分业务逻辑（含余额计算）
│   ├── orderService.js        # 兑换业务逻辑（含并发控制）
│   ├── categoryService.js     # 分类业务逻辑
│   └── notificationService.js # 积分到期邮件提醒（node-cron + nodemailer）
├── db/
│   ├── fileDb.js              # JSON 文件读写封装
│   └── lock.js                # proper-lockfile 封装
└── data/                      # JSON 数据文件目录
    ├── employees.json
    ├── products.json
    ├── categories.json
    ├── points.json
    └── orders.json
```

### REST API 接口

#### 认证

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/auth/login` | 员工登录，返回 JWT |
| POST | `/api/auth/logout` | 退出登录（客户端清除 Token） |
| POST | `/api/admin/auth/login` | 管理员登录，返回 JWT |

#### 产品

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/products?category=&keyword=` | 获取上架产品列表（支持分类过滤、关键词搜索） |
| GET | `/api/products/:id` | 获取产品详情 |
| POST | `/api/admin/products` | 新增产品 |
| PUT | `/api/admin/products/:id` | 编辑产品 |
| PATCH | `/api/admin/products/:id/status` | 上架/下架产品 |

#### 积分

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/points/balance` | 获取当前员工有效积分余额 |
| GET | `/api/points/history` | 获取员工积分变动明细 |
| POST | `/api/admin/points/grant` | 管理员发放积分 |
| POST | `/api/admin/points/deduct` | 管理员扣除积分 |
| GET | `/api/admin/points/records` | 获取所有积分操作记录 |
| GET | `/api/admin/points/records/:employeeId` | 获取指定员工积分记录 |

#### 兑换

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/orders` | 提交兑换（含收货信息） |
| GET | `/api/orders` | 获取员工兑换历史（按时间倒序） |

#### 分类

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/categories` | 获取所有分类 |
| POST | `/api/admin/categories` | 新增分类 |
| DELETE | `/api/admin/categories/:id` | 删除分类 |

#### 员工（管理员）

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/admin/employees` | 获取员工列表（用于积分管理选择） |
| POST | `/api/admin/employees` | 新增员工账号 |
| PUT | `/api/admin/employees/:id` | 编辑员工姓名、邮箱或重置密码 |
| PATCH | `/api/admin/employees/:id/status` | 停用/启用员工账号 |

#### 通知（内部定时任务，无 HTTP 接口）

| 模块 | 触发方式 | 描述 |
|------|---------|------|
| ExpiryNotifier | 每日 09:00 定时任务（node-cron） | 扫描 7 天内到期积分，发送汇总邮件提醒 |

---

## 数据模型

所有数据以 JSON 文件形式存储在 `server/data/` 目录下。每个文件存储一个对象数组。

### data/employees.json

```json
[
  {
    "id": "uuid-v4",
    "username": "zhangsan",
    "passwordHash": "$2b$10$...",
    "name": "张三",
    "email": "zhangsan@company.com",
    "isAdmin": false,
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string (UUID) | 主键 |
| username | string | 登录账号，唯一 |
| passwordHash | string | bcrypt 哈希，不可逆 |
| name | string | 员工姓名 |
| email | string | 邮箱地址，用于接收积分到期提醒 |
| isAdmin | boolean | 是否为管理员 |
| isActive | boolean | 账号是否启用，false 时无法登录 |
| createdAt | ISO 8601 | 创建时间 |

### data/categories.json

```json
[
  {
    "id": "uuid-v4",
    "name": { "zh": "电子产品", "en": "Electronics" },
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

### data/products.json

```json
[
  {
    "id": "uuid-v4",
    "name": { "zh": "无线耳机", "en": "Wireless Headphones" },
    "description": { "zh": "高品质无线耳机", "en": "High quality wireless headphones" },
    "pointsPrice": 500,
    "inventory": 100,
    "categoryId": "uuid-v4",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| pointsPrice | number | > 0 | 积分价格 |
| inventory | number | >= 0 | 库存数量 |
| isActive | boolean | - | 上架状态，false 时员工端不展示 |

### data/points.json

积分数据分为两个数组：`batches`（积分批次）和 `records`（变动记录）。

```json
{
  "batches": [
    {
      "id": "uuid-v4",
      "employeeId": "uuid-v4",
      "amount": 1000,
      "remaining": 800,
      "expiryDate": "2025-12-31",
      "reason": "2024年Q1绩效奖励",
      "grantedBy": "admin-uuid",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "records": [
    {
      "id": "uuid-v4",
      "employeeId": "uuid-v4",
      "changeType": "grant",
      "amount": 1000,
      "reason": "2024年Q1绩效奖励",
      "operatedBy": "admin-uuid",
      "orderId": null,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

**batches 字段说明：**

| 字段 | 类型 | 说明 |
|------|------|------|
| amount | number | 发放总量 |
| remaining | number | 剩余可用量（扣减时减少此字段） |
| expiryDate | string (YYYY-MM-DD) | 过期日期，过期后不计入余额 |

**records changeType 枚举：**
- `grant`：管理员发放
- `deduct`：管理员扣除
- `redeem`：兑换消耗（amount 为负数）

### data/orders.json

```json
[
  {
    "id": "uuid-v4",
    "employeeId": "uuid-v4",
    "productId": "uuid-v4",
    "productNameSnapshot": { "zh": "无线耳机", "en": "Wireless Headphones" },
    "pointsCost": 500,
    "shippingName": "张三",
    "shippingPhone": "13800138000",
    "shippingAddress": "北京市朝阳区XX路XX号",
    "status": "pending",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
]
```

`productNameSnapshot` 为下单时产品名称的快照，防止产品名称变更影响历史记录。

### 数据关系说明

```
employees (1) ──< points.batches (N)   员工拥有多个积分批次
employees (1) ──< points.records (N)   员工拥有多条积分变动记录
employees (1) ──< orders (N)           员工拥有多个订单
categories (1) ──< products (N)        分类包含多个产品
products (1) ──< orders (N)            产品被多个订单引用
```

---

## 核心业务流程

### 认证流程

```mermaid
sequenceDiagram
    participant C as 客户端
    participant API as Express API
    participant DB as employees.json

    C->>API: POST /api/auth/login { username, password }
    API->>DB: 查找 username 对应记录
    API->>API: bcrypt.compare(password, passwordHash)
    alt 验证通过
        API->>API: jwt.sign({ id, isAdmin }, SECRET, { expiresIn: '8h' })
        API-->>C: 200 { token, user }
        C->>C: localStorage.setItem('token', token)
    else 验证失败
        API-->>C: 401 { message: '账号或密码错误' }
    end
```

### 兑换流程（含并发控制）

```mermaid
sequenceDiagram
    participant C as 客户端
    participant API as Express API
    participant Lock as proper-lockfile
    participant PF as points.json
    participant PRF as products.json
    participant OF as orders.json

    C->>API: POST /api/orders { productId, shippingInfo }
    API->>API: 验证 JWT，获取 employeeId
    API->>API: 验证收货信息完整性
    API->>Lock: lock('data/points.json') + lock('data/products.json')
    alt 获取锁成功
        API->>PRF: 读取产品，检查 inventory > 0
        API->>PF: 读取积分批次，计算有效余额
        alt 库存充足 && 积分充足
            API->>PRF: inventory -= 1，写回文件
            API->>PF: 按 FIFO 扣减 batches.remaining，写回文件
            API->>OF: 追加新订单记录，写回文件
            API->>Lock: 释放锁
            API-->>C: 200 { orderId, message: '兑换成功' }
        else 库存不足
            API->>Lock: 释放锁
            API-->>C: 400 { message: '产品库存不足' }
        else 积分不足
            API->>Lock: 释放锁
            API-->>C: 400 { message: '积分余额不足' }
        end
    else 获取锁超时
        API-->>C: 503 { message: '系统繁忙，请稍后重试' }
    end
```

**积分扣减策略（FIFO）：** 优先消耗最早过期的积分批次，避免积分浪费。

### 积分发放/扣除流程

```mermaid
sequenceDiagram
    participant Admin as 管理员
    participant API as Express API
    participant Lock as proper-lockfile
    participant PF as points.json

    Admin->>API: POST /api/admin/points/grant { employeeId, amount, expiryDate, reason }
    API->>API: 验证管理员 JWT
    API->>API: 验证 amount > 0
    API->>Lock: lock('data/points.json')
    API->>PF: 追加新 batch 记录（remaining = amount）
    API->>PF: 追加 record（changeType: 'grant'）
    API->>Lock: 释放锁
    API-->>Admin: 200 { message: '积分发放成功' }
```

---

## 并发控制方案

使用 `proper-lockfile` 实现基于文件系统的互斥锁，保证并发写操作的数据一致性。

### 锁封装设计

```javascript
// server/db/lock.js
const lockfile = require('proper-lockfile')

async function withLock(filePath, fn) {
  const release = await lockfile.lock(filePath, {
    retries: { retries: 5, minTimeout: 100, maxTimeout: 500 },
    stale: 10000,  // 10秒后认为锁过期（防止进程崩溃导致死锁）
  })
  try {
    return await fn()
  } finally {
    await release()
  }
}
```

### 锁粒度设计

| 操作 | 锁定文件 | 说明 |
|------|---------|------|
| 兑换 | points.json + products.json | 同时锁定，防止超卖和超扣 |
| 积分发放/扣除 | points.json | 仅锁积分文件 |
| 产品库存更新 | products.json | 仅锁产品文件 |
| 读操作 | 不加锁 | 读操作不需要锁（接受最终一致性） |

### 并发安全保证

- 兑换操作先获取锁，再读取最新数据，修改后写回，最后释放锁
- 锁超时（stale: 10s）防止进程崩溃导致死锁
- 重试机制（retries: 5）处理短暂锁竞争
- 满足需求 9.6：并发兑换不超卖、积分不超扣（CP-3、CP-6）

---

## 安全设计

### 密码存储

使用 `bcrypt`（cost factor = 10）对密码进行不可逆哈希存储，满足需求 1.5 和 9.2。

```javascript
// 注册/创建账号时
const passwordHash = await bcrypt.hash(password, 10)

// 登录验证时
const isValid = await bcrypt.compare(inputPassword, storedHash)
```

### JWT 认证

```javascript
// 签发 Token（登录成功）
const token = jwt.sign(
  { id: user.id, isAdmin: user.isAdmin },
  process.env.JWT_SECRET,
  { expiresIn: '8h' }
)

// 验证中间件
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ message: '未授权' })
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ message: 'Token 无效或已过期' })
  }
}
```

### 敏感数据加密

收货信息（手机号、地址）在写入 JSON 文件前使用 AES-256-GCM 加密，满足需求 9.2。

```javascript
// server/utils/crypto.js
const crypto = require('crypto')
const KEY = Buffer.from(process.env.ENCRYPTION_KEY, 'hex')  // 32字节

function encrypt(text) {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', KEY, iv)
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return iv.toString('hex') + ':' + tag.toString('hex') + ':' + encrypted.toString('hex')
}

function decrypt(data) {
  const [ivHex, tagHex, encHex] = data.split(':')
  const decipher = crypto.createDecipheriv('aes-256-gcm', KEY, Buffer.from(ivHex, 'hex'))
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'))
  return decipher.update(Buffer.from(encHex, 'hex')) + decipher.final('utf8')
}
```

### 权限控制

- 员工端 API：需要有效 JWT（`authMiddleware`）
- 管理员 API：需要有效 JWT 且 `isAdmin === true`（`adminAuthMiddleware`）
- 员工不可访问其他员工的积分记录和订单

---

## 正确性属性（Correctness Properties）

*属性（Property）是在系统所有有效执行中都应成立的特征或行为——本质上是对系统应做什么的形式化陈述。属性是人类可读规范与机器可验证正确性保证之间的桥梁。**属性（Property）是在系统所有有效执行中都应成立的特征或行为——本质上是对系统应做什么的形式化陈述。属性是人类可读规范与机器可验证正确性保证之间的桥梁。*

### 属性 1：无效凭证不创建会话

*对于任意* 不存在于系统中的用户名，或任意与存储哈希不匹配的密码，登录请求应返回失败，且不签发 JWT Token。

**验证需求：1.3**

### 属性 2：密码哈希不可逆性

*对于任意* 明文密码，存储的哈希值应无法被反向还原为原始密码（bcrypt 单向性），且相同密码的两次哈希结果不同（加盐）。

**验证需求：1.5、9.2**

### 属性 3：分类过滤结果子集正确性

*对于任意* 产品集合和任意分类 C，按分类 C 过滤后的结果中，每个产品的 `categoryId` 都等于 C，且结果是全量产品列表的子集。

**验证需求：2.2、CP-8**

### 属性 4：搜索结果关键词包含性

*对于任意* 产品集合和任意非空关键词 K，搜索结果中每个产品的名称或描述都包含关键词 K，且结果数量不超过全量产品数量。

**验证需求：2.3、CP-7**

### 属性 5：有效积分余额排除过期批次

*对于任意* 员工的积分批次集合，计算出的可用余额等于所有 `expiryDate >= today` 的批次的 `remaining` 之和，过期批次不计入余额。

**验证需求：3.4、4.7、CP-5**

### 属性 6：兑换成功后积分守恒

*对于任意* 积分余额充足的员工和任意有库存的产品，兑换成功后员工的有效积分余额减少量恰好等于产品的 `pointsPrice`。

**验证需求：4.2、CP-1、CP-2**

### 属性 7：积分不足时兑换被拒绝且状态不变

*对于任意* 积分余额不足以支付产品价格的员工，提交兑换请求后，系统应拒绝操作，员工积分余额和产品库存均保持不变。

**验证需求：4.3**

### 属性 8：库存为零时兑换被拒绝且状态不变

*对于任意* 库存为零的产品，提交兑换请求后，系统应拒绝操作，产品库存和员工积分均保持不变。

**验证需求：4.4、CP-3**

### 属性 9：订单列表按时间倒序排列

*对于任意* 员工的订单集合，返回的订单列表中，任意相邻两条记录满足前者的 `createdAt` >= 后者的 `createdAt`。

**验证需求：5.2**

### 属性 10：并发兑换不超卖

*对于任意* 初始库存为 N 的产品，在并发兑换场景下，最终成功的兑换数量不超过 N，产品库存不为负数。

**验证需求：9.6、CP-3、CP-6**

---

## 错误处理

### 全局错误处理中间件

```javascript
// server/middleware/errorHandler.js
function errorHandler(err, req, res, next) {
  const status = err.status || 500
  const message = err.message || '服务器内部错误'
  
  // 生产环境不暴露堆栈信息
  const response = { message }
  if (process.env.NODE_ENV !== 'production') {
    response.stack = err.stack
  }
  
  res.status(status).json(response)
}
```

### 业务错误分类

| HTTP 状态码 | 场景 |
|------------|------|
| 400 | 请求参数无效（积分不足、库存不足、必填项缺失、价格/数量无效） |
| 401 | 未登录或 Token 无效/过期 |
| 403 | 权限不足（员工访问管理员接口） |
| 404 | 资源不存在（产品、员工） |
| 503 | 文件锁获取超时（系统繁忙） |
| 500 | 服务器内部错误 |

### 文件锁错误处理

```javascript
try {
  return await withLock(filePath, async () => {
    // 业务逻辑
  })
} catch (err) {
  if (err.code === 'ELOCKED') {
    throw { status: 503, message: '系统繁忙，请稍后重试' }
  }
  throw err
}
```

---

## 测试策略

### 双轨测试方法

系统采用单元测试 + 属性测试的双轨策略：
- **单元测试**：验证具体示例、边界条件和错误处理
- **属性测试**：验证跨输入空间的通用属性（使用 `fast-check` 库）

### 属性测试配置

使用 `fast-check`（JavaScript 属性测试库）：

```javascript
const fc = require('fast-check')

// 每个属性测试运行 100 次以上
fc.assert(fc.property(
  fc.record({ /* 生成器 */ }),
  (input) => {
    // 属性验证
  }
), { numRuns: 100 })
```

每个属性测试需在注释中标注对应的设计属性：
```javascript
// Feature: awsome-shop, Property 6: 兑换成功后积分守恒
```

### 单元测试覆盖重点

- `pointsService.calculateBalance(batches, today)` — 有效余额计算（属性 5）
- `pointsService.deductPoints(batches, amount)` — FIFO 积分扣减（属性 6）
- `productService.filterByCategory(products, categoryId)` — 分类过滤（属性 3）
- `productService.search(products, keyword)` — 关键词搜索（属性 4）
- `orderService.sortByTime(orders)` — 时间倒序排列（属性 9）
- 表单验证逻辑（收货信息、积分数量、产品价格）

### 属性测试覆盖重点

| 属性 | 生成器策略 |
|------|-----------|
| 属性 3：分类过滤 | 生成随机产品数组 + 随机分类 ID |
| 属性 4：搜索结果 | 生成随机产品数组 + 随机关键词 |
| 属性 5：余额计算 | 生成随机积分批次（含过期/未过期） |
| 属性 6：积分守恒 | 生成随机员工积分状态 + 随机产品价格 |
| 属性 9：排序正确性 | 生成随机订单数组（随机时间戳） |
| 属性 10：并发不超卖 | 模拟并发兑换请求（Promise.all） |

### 集成测试

- 认证流程端到端测试（登录 → 获取 Token → 访问受保护接口）
- 兑换流程端到端测试（含文件锁验证）
- 管理员积分发放/扣除流程测试

---

## 目录结构

```
awsome-shop/
├── client/                        # 前端 Vue 2 项目
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.vue
│   │   ├── main.js
│   │   ├── router/
│   │   │   └── index.js
│   │   ├── store/
│   │   │   ├── index.js
│   │   │   └── modules/
│   │   │       ├── auth.js
│   │   │       ├── products.js
│   │   │       ├── points.js
│   │   │       └── orders.js
│   │   ├── views/
│   │   │   ├── Login.vue
│   │   │   ├── AdminLogin.vue
│   │   │   ├── shop/
│   │   │   │   ├── ProductList.vue
│   │   │   │   ├── ProductDetail.vue
│   │   │   │   ├── PointsPage.vue
│   │   │   │   └── OrderHistory.vue
│   │   │   └── admin/
│   │   │       ├── Dashboard.vue
│   │   │       ├── ProductManage.vue
│   │   │       ├── CategoryManage.vue
│   │   │       ├── PointsManage.vue
│   │   │       └── PointsRecords.vue
│   │   ├── components/
│   │   │   ├── ProductCard.vue
│   │   │   ├── ShippingForm.vue
│   │   │   ├── PointsBadge.vue
│   │   │   └── LanguageSwitch.vue
│   │   ├── i18n/
│   │   │   ├── index.js
│   │   │   ├── zh.json
│   │   │   └── en.json
│   │   └── api/
│   │       └── index.js
│   ├── package.json
│   └── vue.config.js
│
├── server/                        # 后端 Node.js + Express 项目
│   ├── app.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── points.js
│   │   ├── orders.js
│   │   ├── categories.js
│   │   └── admin/
│   │       ├── products.js
│   │       ├── points.js
│   │       └── categories.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── adminAuth.js
│   │   └── errorHandler.js
│   ├── services/
│   │   ├── authService.js
│   │   ├── productService.js
│   │   ├── pointsService.js
│   │   ├── orderService.js
│   │   └── categoryService.js
│   ├── db/
│   │   ├── fileDb.js
│   │   └── lock.js
│   ├── utils/
│   │   └── crypto.js
│   ├── data/                      # JSON 数据文件（运行时生成）
│   │   ├── employees.json
│   │   ├── products.json
│   │   ├── categories.json
│   │   ├── points.json
│   │   └── orders.json
│   ├── tests/
│   │   ├── unit/
│   │   │   ├── pointsService.test.js
│   │   │   ├── productService.test.js
│   │   │   └── orderService.test.js
│   │   ├── property/
│   │   │   ├── points.property.test.js
│   │   │   ├── products.property.test.js
│   │   │   └── orders.property.test.js
│   │   └── integration/
│   │       ├── auth.test.js
│   │       └── redeem.test.js
│   ├── .env.example
│   └── package.json
│
└── README.md
```

### 环境变量（.env）

```
JWT_SECRET=<随机生成的强密钥>
ENCRYPTION_KEY=<32字节十六进制密钥，用于 AES-256-GCM>
NODE_ENV=production
PORT=3000
```
