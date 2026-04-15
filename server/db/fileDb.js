const fs = require('fs')
const path = require('path')

/**
 * 读取并解析 JSON 文件
 * @param {string} filePath - 文件路径
 * @returns {any} 解析后的数据，文件不存在时返回默认值
 */
function readJson(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8')
    return JSON.parse(content)
  } catch (err) {
    if (err.code === 'ENOENT') {
      // 文件不存在，根据文件名推断默认值
      return filePath.endsWith('.json') ? [] : {}
    }
    throw err
  }
}

/**
 * 将数据序列化为 JSON 并写入文件
 * @param {string} filePath - 文件路径
 * @param {any} data - 要写入的数据
 */
function writeJson(filePath, data) {
  const dir = path.dirname(filePath)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8')
}

module.exports = { readJson, writeJson }
