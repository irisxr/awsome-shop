const crypto = require('crypto')

function getKey() {
  const keyHex = process.env.ENCRYPTION_KEY
  if (!keyHex) throw new Error('ENCRYPTION_KEY 环境变量未设置')
  return Buffer.from(keyHex, 'hex')
}

/**
 * AES-256-GCM 加密
 * @param {string} text - 明文
 * @returns {string} ivHex:tagHex:encryptedHex
 */
function encrypt(text) {
  const key = getKey()
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return iv.toString('hex') + ':' + tag.toString('hex') + ':' + encrypted.toString('hex')
}

/**
 * AES-256-GCM 解密
 * @param {string} data - ivHex:tagHex:encryptedHex 格式
 * @returns {string} 原文
 */
function decrypt(data) {
  const key = getKey()
  const [ivHex, tagHex, encHex] = data.split(':')
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'))
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'))
  return decipher.update(Buffer.from(encHex, 'hex')) + decipher.final('utf8')
}

module.exports = { encrypt, decrypt }
