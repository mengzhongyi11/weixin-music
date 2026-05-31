/**
 * debounce — 防抖工具
 * @param {Function} fn    需要防抖的函数
 * @param {number}   delay 延迟毫秒数
 * @returns {Function} 防抖包装后的函数
 */
function debounce(fn, delay = 300) {
  let timer = null
  return function (...args) {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      fn.apply(this, args)
      timer = null
    }, delay)
  }
}

export { debounce }
