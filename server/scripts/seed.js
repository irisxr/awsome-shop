require('dotenv').config({ path: require('path').join(__dirname, '../.env') })

const path = require('path')
const bcrypt = require('bcrypt')
const { v4: uuidv4 } = require('uuid')
const { readJson, writeJson } = require('../db/fileDb')

const EMPLOYEES_FILE = path.join(__dirname, '../data/employees.json')

async function seed() {
  const employees = readJson(EMPLOYEES_FILE)

  const existingAdmin = employees.find(e => e.username === 'admin')
  if (existingAdmin) {
    console.log('管理员账号已存在，跳过初始化。')
    return
  }

  const passwordHash = await bcrypt.hash('admin123', 10)
  const admin = {
    id: uuidv4(),
    username: 'admin',
    passwordHash,
    name: '系统管理员',
    email: 'admin@company.com',
    isAdmin: true,
    isActive: true,
    createdAt: new Date().toISOString(),
  }

  employees.push(admin)
  writeJson(EMPLOYEES_FILE, employees)
  console.log('管理员账号初始化成功：username=admin, password=admin123')
}

seed().catch(err => {
  console.error('Seed 失败:', err)
  process.exit(1)
})
