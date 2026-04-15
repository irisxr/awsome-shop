const bcrypt = require('bcrypt')

const COST_FACTOR = 10

/**
 * 对明文密码进行 bcrypt 哈希
 * @param {string} plain - 明文密码
 * @returns {Promise<string>} 哈希值
 */
async function hashPassword(plain) {
  return bcrypt.hash(plain, COST_FACTOR)
}

/**
 * 验证明文密码与哈希是否匹配
 * @param {string} plain - 明文密码
 * @param {string} hash - 存储的哈希值
 * @returns {Promise<boolean>}
 */
async function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash)
}

module.exports = { hashPassword, verifyPassword }
