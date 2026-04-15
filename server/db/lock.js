const lockfile = require('proper-lockfile')

/**
 * 获取文件锁后执行 fn，finally 释放锁
 * @param {string} filePath - 要锁定的文件路径
 * @param {Function} fn - 持锁期间执行的异步函数
 * @returns {Promise<any>} fn 的返回值
 */
async function withLock(filePath, fn) {
  let release
  try {
    release = await lockfile.lock(filePath, {
      retries: { retries: 5, minTimeout: 100, maxTimeout: 500 },
      stale: 10000,
    })
    return await fn()
  } catch (err) {
    if (err.code === 'ELOCKED') {
      throw { status: 503, message: '系统繁忙，请稍后重试' }
    }
    throw err
  } finally {
    if (release) {
      await release()
    }
  }
}

module.exports = { withLock }
