// app.js
App({
  globalData: {
    commontS: [],
    pageParams: null,
    status: 0,
    // 音频相关（由 AudioManager 管理，仅保留作向后兼容）
    songData: null,
    duration: null,
    audioContext: null,
    second: false,
    id: '',
    position: 0,
    next: false,
    msg: '',
    userInfo: null
  },

  onLaunch() {
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    // 登录
    wx.login({
      success: res => {
        // 发送 res.code 到后台换取 openId, sessionKey, unionId
      }
    })
  },

  onShow() {
    wx.loadFontFace({
      family: 'MyFont', // 自定义字体名称
      source: 'url("/image/字魂剑气手书(商用需授权).ttf")', // 字体文件路径
      global: true, // 是否全局生效
      success: function () {
        console.log('字体加载成功');
      },
      fail: function () {
        console.log('字体加载失败');
      }
    });
    wx.loadFontFace({
      family: 'MyFont1', // 自定义字体名称
      source: 'url("/image/字魂流氓兔体(商用需授权).ttf")', // 字体文件路径
      global: true, // 是否全局生效
      success: function () {
        console.log('字体加载成功');
      },
      fail: function () {
        console.log('字体加载失败');
      }
    });
    wx.loadFontFace({
      family: 'MyFont2', // 自定义字体名称
      source: 'url("/image/字魂全家福(商用需授权).ttf', // 字体文件路径
      global: true, // 是否全局生效
      success: function () {
        console.log('字体加载成功');
      },
      fail: function () {
        console.log('字体加载失败');
      }
    });
    wx.loadFontFace({
      family: 'MyFont3', // 自定义字体名称
      source: 'url("/image/字魂静思宋(商用需授权).ttf', // 字体文件路径
      global: true, // 是否全局生效
      success: function () {
        console.log('字体加载成功');
      },
      fail: function () {
        console.log('字体加载失败');
      }
    });
  },
})