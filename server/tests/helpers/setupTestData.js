const fs = require('fs')
const os = require('os')
const path = require('path')

/**
 * 在 os.tmpdir() 创建唯一临时目录
 * @returns {string} 临时目录路径
 */
function createTempDataDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'awsome-shop-test-'))
  return dir
}

/**
 * 删除临时目录（递归）
 * @param {string} dir - 目录路径
 */
function cleanupTempDir(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

/**
 * 写入测试员工数据
 * @param {string} dir - 临时目录路径
 * @param {Array} employees - 员工数组
 * @returns {string} 文件路径
 */
function createTestEmployees(dir, employees = []) {
  const filePath = path.join(dir, 'employees.json')
  fs.writeFileSync(filePath, JSON.stringify(employees, null, 2), 'utf8')
  return filePath
}

/**
 * 写入测试产品数据
 * @param {string} dir - 临时目录路径
 * @param {Array} products - 产品数组
 * @returns {string} 文件路径
 */
function createTestProducts(dir, products = []) {
  const filePath = path.join(dir, 'products.json')
  fs.writeFileSync(filePath, JSON.stringify(products, null, 2), 'utf8')
  return filePath
}

/**
 * 写入测试积分数据
 * @param {string} dir - 临时目录路径
 * @param {Object} pointsData - 积分数据 { batches, records }
 * @returns {string} 文件路径
 */
function createTestPoints(dir, pointsData = { batches: [], records: [] }) {
  const filePath = path.join(dir, 'points.json')
  fs.writeFileSync(filePath, JSON.stringify(pointsData, null, 2), 'utf8')
  return filePath
}

/**
 * 写入测试订单数据
 * @param {string} dir - 临时目录路径
 * @param {Array} orders - 订单数组
 * @returns {string} 文件路径
 */
function createTestOrders(dir, orders = []) {
  const filePath = path.join(dir, 'orders.json')
  fs.writeFileSync(filePath, JSON.stringify(orders, null, 2), 'utf8')
  return filePath
}

module.exports = {
  createTempDataDir,
  cleanupTempDir,
  createTestEmployees,
  createTestProducts,
  createTestPoints,
  createTestOrders,
}
