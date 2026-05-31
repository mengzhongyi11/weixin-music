/**
 * Waterfall — 瀑布流双栏分配工具
 *
 * 根据估算高度动态分配条目到左右两栏，替代 index % 2 固定分栏
 */

/**
 * 默认高度估算：根据 item 是否存在图片字段判断
 * @param {Object} item
 * @returns {number} 估算高度（rpx）
 */
function estimateItemHeight(item) {
  // 提取可能嵌套的数据
  const d = item.data || item
  if (d.cover || d.coverImgUrl || d.picUrl || d.avatarUrl) {
    return 380 // 有图条目：封面图区域 + 文字区域
  }
  return 200 // 纯文字或未知类型
}

/**
 * 将平铺列表按瀑布流算法分配到左右两栏
 *
 * @param {Array}   list        原始数据数组
 * @param {Function} estimateFn 高度估算函数 (item, index) => number
 * @returns {{ leftItems: Array, rightItems: Array }}
 *  每项结构：{ item, origIndex, height }
 */
function buildWaterfall(list, estimateFn = estimateItemHeight) {
  const leftItems = []
  const rightItems = []
  let leftH = 0
  let rightH = 0

  list.forEach((item, i) => {
    const h = estimateFn(item, i)
    if (leftH <= rightH) {
      leftItems.push({ item, origIndex: i, height: h })
      leftH += h
    } else {
      rightItems.push({ item, origIndex: i, height: h })
      rightH += h
    }
  })

  return { leftItems, rightItems }
}

export { buildWaterfall, estimateItemHeight }
