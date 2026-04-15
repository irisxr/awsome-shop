# 需求文档

## 简介

AWSomeShop 是一个员工积分兑换商城系统。员工可使用 !AWSome 积分兑换商城中的产品，积分由管理员手动发放。系统支持产品分类浏览与搜索、自动积分扣除、收货信息填写，以及中英文双语界面。系统部署于本地服务器，面向约 1 万名员工提供 7×24 小时服务。

---

## 词汇表（Glossary）

- **System（系统）**：AWSomeShop 员工积分兑换商城系统整体。
- **Employee（员工）**：拥有账号的普通用户，可浏览产品、使用积分兑换产品。账号包含邮箱地址用于接收通知。
- **Admin（管理员）**：拥有管理权限的用户，负责管理产品、发放/扣除积分及查看操作记录。
- **Points（积分）**：!AWSome 积分，由管理员手动发放，用于兑换产品，具有有效期。
- **Product（产品）**：商城中可供兑换的商品，具有积分价格、库存数量和分类属性。
- **Category（分类）**：产品所属的分类标签，用于分类浏览。
- **Order（订单）**：员工完成兑换操作后生成的兑换记录，包含收货信息。
- **Redemption（兑换）**：员工使用积分换取产品的操作，系统自动扣除积分并生成订单。
- **PointsRecord（积分记录）**：管理员对员工积分进行发放或扣除的操作日志，仅管理员可见。
- **ShippingInfo（收货信息）**：员工在兑换时填写的姓名、手机号和收货地址。
- **Authenticator（认证器）**：负责处理账号密码登录与会话管理的模块。
- **PointsLedger（积分账本）**：记录员工积分余额及每笔积分变动明细的模块。
- **Inventory（库存）**：产品的可用数量，库存为零时产品显示"缺货"状态。
- **ExpiryNotifier（到期通知器）**：每天定时检查即将过期积分并发送邮件提醒的模块。

---

## 需求

### 需求 1：员工账号登录

**用户故事：** 作为员工，我希望使用账号和密码登录系统，以便访问商城并使用我的积分。

#### 验收标准

1. THE Authenticator SHALL 提供账号密码登录入口。
2. WHEN 员工提交正确的账号和密码，THE Authenticator SHALL 创建会话并跳转至商城首页。
3. IF 员工提交的账号或密码不正确，THEN THE Authenticator SHALL 返回登录失败提示，且不创建会话。
4. WHEN 员工会话超时或主动退出，THE Authenticator SHALL 销毁会话并跳转至登录页。
5. THE Authenticator SHALL 以加密方式存储员工账号密码（不可逆哈希）。

---

### 需求 2：产品浏览与搜索

**用户故事：** 作为员工，我希望按分类浏览产品并通过关键词搜索，以便快速找到我想兑换的产品。

#### 验收标准

1. THE System SHALL 在产品列表页展示所有上架产品，每个产品显示名称、积分价格、库存状态和所属分类。
2. WHEN 员工选择某个分类，THE System SHALL 仅展示属于该分类的产品。
3. WHEN 员工输入搜索关键词并提交，THE System SHALL 展示名称或描述中包含该关键词的产品列表。
4. WHILE 某产品库存为零，THE System SHALL 在该产品上显示"缺货"状态，且兑换按钮不可点击。
5. WHILE 某产品库存大于零，THE System SHALL 显示该产品的兑换按钮为可用状态。
6. THE System SHALL 支持中英文双语界面切换。

---

### 需求 3：积分余额查看

**用户故事：** 作为员工，我希望随时查看我的积分余额及积分明细，以便了解我的可用积分。

#### 验收标准

1. WHEN 员工登录后访问积分页面，THE PointsLedger SHALL 展示该员工当前有效积分总余额。
2. THE PointsLedger SHALL 展示员工每笔积分变动记录，包括变动类型（发放/扣除/兑换消耗）、变动数量、变动时间。
3. WHILE 员工存在已过期积分，THE PointsLedger SHALL 在积分明细中将过期积分标记为"已过期"状态。
4. THE PointsLedger SHALL 在计算可用余额时排除已过期积分。

---

### 需求 4：产品兑换

**用户故事：** 作为员工，我希望使用积分兑换产品并填写收货信息，以便收到我兑换的商品。

#### 验收标准

1. WHEN 员工点击兑换按钮，THE System SHALL 展示收货信息填写表单，要求填写姓名、手机号和收货地址。
2. WHEN 员工提交完整的收货信息且积分余额充足，THE System SHALL 自动扣除对应积分并生成订单。
3. IF 员工提交兑换时积分余额不足，THEN THE System SHALL 提示积分不足并取消本次兑换操作。
4. IF 员工提交兑换时产品库存为零，THEN THE System SHALL 提示产品缺货并取消本次兑换操作。
5. IF 员工提交的收货信息不完整（姓名、手机号或地址为空），THEN THE System SHALL 提示必填项缺失并阻止提交。
6. WHEN 兑换成功，THE System SHALL 向员工展示兑换成功确认信息及订单编号。
7. WHILE 员工持有已过期积分，THE System SHALL 不允许使用过期积分参与兑换，兑换按钮对过期积分不可用。

---

### 需求 5：兑换历史查看

**用户故事：** 作为员工，我希望查看我的历史兑换记录，以便追踪我的兑换情况。

#### 验收标准

1. WHEN 员工访问兑换历史页面，THE System SHALL 展示该员工所有历史订单列表，包括产品名称、消耗积分、兑换时间和订单状态。
2. THE System SHALL 按兑换时间倒序排列订单列表。

---

### 需求 6：管理员登录

**用户故事：** 作为管理员，我希望使用账号密码登录管理后台，以便管理产品和积分。

#### 验收标准

1. THE Authenticator SHALL 提供管理员账号密码登录入口，与员工登录入口相互独立。
2. WHEN 管理员提交正确的账号和密码，THE Authenticator SHALL 创建管理员会话并跳转至管理后台首页。
3. IF 管理员提交的账号或密码不正确，THEN THE Authenticator SHALL 返回登录失败提示，且不创建管理员会话。
4. THE System SHALL 对所有管理员赋予相同的权限，不区分角色。

---

### 需求 7：员工账号管理

**用户故事：** 作为管理员，我希望能够创建和管理员工账号，以便员工可以登录系统使用积分商城。

#### 验收标准

1. THE System SHALL 允许管理员新增员工账号，必填字段包括用户名、初始密码、姓名和邮箱。
2. WHEN 管理员提交新增员工表单且所有必填字段有效，THE System SHALL 将密码以 bcrypt 哈希存储并创建员工账号。
3. IF 管理员提交的用户名已存在，THEN THE System SHALL 提示用户名重复并阻止创建。
4. THE System SHALL 允许管理员编辑员工的姓名、邮箱，以及重置员工密码。
5. THE System SHALL 允许管理员停用员工账号，停用后该员工无法登录。
6. THE System SHALL 在管理员界面展示员工列表，包括用户名、姓名、邮箱和账号状态。

---

### 需求 8：产品管理

**用户故事：** 作为管理员，我希望能够新增、编辑和管理商城产品，以便维护商城的产品目录。

#### 验收标准

1. THE System SHALL 允许管理员新增产品，必填字段包括产品名称、积分价格、库存数量和所属分类。
2. WHEN 管理员提交新增产品表单且所有必填字段有效，THE System SHALL 将产品保存并在商城中上架展示。
3. THE System SHALL 允许管理员编辑已有产品的名称、积分价格、库存数量、分类和描述。
4. WHEN 管理员更新产品库存数量，THE Inventory SHALL 立即反映最新库存值。
5. THE System SHALL 允许管理员对产品进行上架和下架操作，下架产品不在员工端展示。
6. IF 管理员提交的产品积分价格小于或等于零，THEN THE System SHALL 提示价格无效并阻止保存。
7. IF 管理员提交的产品库存数量小于零，THEN THE System SHALL 提示库存数量无效并阻止保存。
8. THE System SHALL 允许管理员管理产品分类，包括新增和删除分类。

---

### 需求 9：积分管理

**用户故事：** 作为管理员，我希望能够为员工发放或扣除积分并填写操作原因，以便灵活管理员工积分。

#### 验收标准

1. THE System SHALL 允许管理员为指定员工发放积分，发放时必须填写积分数量、有效期和操作原因。
2. THE System SHALL 允许管理员为指定员工扣除积分，扣除时必须填写积分数量和操作原因。
3. IF 管理员提交的积分数量小于或等于零，THEN THE System SHALL 提示数量无效并阻止操作。
4. WHEN 管理员完成积分发放或扣除操作，THE PointsLedger SHALL 立即更新该员工的积分余额。
5. THE System SHALL 在管理员界面展示所有积分操作记录，包括操作类型、涉及员工、积分数量、操作原因和操作时间。
6. THE System SHALL 不向员工展示积分操作记录的操作原因及管理员操作日志。
7. WHEN 管理员查询某员工的积分记录，THE System SHALL 展示该员工所有积分变动历史。

---

### 需求 10：积分到期邮件提醒

**用户故事：** 作为员工，我希望在积分即将过期前收到邮件提醒，以便及时使用积分。

#### 验收标准

1. THE ExpiryNotifier SHALL 每天 09:00 定时扫描所有员工的积分批次，找出 7 天内即将过期（`expiryDate` 在今天到今天+7天之间）且 `remaining > 0` 的批次。
2. WHEN 某员工存在一个或多个即将过期的积分批次，THE ExpiryNotifier SHALL 向该员工的注册邮箱发送一封汇总提醒邮件，列出所有即将过期的批次（积分数量、过期日期）。
3. THE ExpiryNotifier SHALL 每个员工每天最多发送一封提醒邮件，避免重复打扰。
4. IF 员工账号未设置邮箱，THEN THE ExpiryNotifier SHALL 跳过该员工并记录日志。
5. THE System SHALL 在员工账号中存储邮箱地址（`email` 字段）。

---

### 需求 11：非功能性需求

**用户故事：** 作为系统运营方，我希望系统具备高可用性、数据安全性和多语言支持，以便为员工提供稳定可靠的服务。

#### 验收标准

1. THE System SHALL 提供 7×24 小时不间断服务，计划内维护窗口除外。
2. THE System SHALL 以加密方式存储所有敏感数据，包括员工密码（不可逆哈希）和个人信息（收货地址、手机号）。
3. THE System SHALL 支持中文和英文两种界面语言，员工可在登录后切换语言。
4. THE System SHALL 部署于本地服务器环境。
5. THE System SHALL 支持至少 1 万名员工账号的数据存储与管理。
6. WHEN 员工并发访问商城，THE System SHALL 保证积分扣除和库存扣减操作的数据一致性，避免超扣或超卖。

---

## 正确性属性（Correctness Properties）

以下属性用于属性测试（Property-Based Testing），验证系统核心逻辑的正确性。

### CP-1：积分余额不变式

**类型：** 不变式（Invariant）

员工的积分余额等于所有有效发放积分之和减去所有已消耗积分之和。

```
employee.balance == sum(valid_granted_points) - sum(consumed_points)
```

### CP-2：兑换操作的积分守恒

**类型：** 不变式（Invariant）

兑换成功后，员工积分余额的减少量等于产品的积分价格。

```
balance_after_redemption == balance_before_redemption - product.points_price
```

### CP-3：库存扣减不变式

**类型：** 不变式（Invariant）

兑换成功后，产品库存减少量等于兑换数量（当前为 1），且库存不得为负数。

```
inventory_after == inventory_before - 1
inventory_after >= 0
```

### CP-4：积分发放与余额的轮回属性

**类型：** 轮回属性（Round Trip）

管理员发放积分后再扣除相同数量，员工有效积分余额恢复至操作前的值。

```
balance_after_grant_then_deduct == balance_before
```

### CP-5：过期积分不计入余额

**类型：** 不变式（Invariant）

员工可用积分余额中不包含任何已过期积分批次的积分。`expiryDate` 等于今天时仍视为有效，计入余额。

```
available_balance == sum(points where expiry_date >= today)
```

### CP-6：并发兑换不超卖

**类型：** 不变式（Invariant）

在并发兑换场景下，产品最终售出数量不超过初始库存数量。

```
total_successful_redemptions <= initial_inventory
```

### CP-7：搜索结果子集属性

**类型：** 变形属性（Metamorphic）

按关键词搜索返回的产品数量不超过全量产品列表数量。

```
len(search_results(keyword)) <= len(all_products)
```

### CP-8：分类过滤幂等性

**类型：** 幂等性（Idempotence）

对同一分类连续过滤两次，结果与过滤一次相同。

```
filter(category, filter(category, products)) == filter(category, products)
```
