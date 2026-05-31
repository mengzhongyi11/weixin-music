import {
  ajax,
  fetchData
} from "../utils/index.js"
const app = getApp();
let idx = -1
Page({
  data: {
    tabBarHidden: false,
    _lastScrollTop: 0,
    // list: [
    //   {
    //     "pagePath": "/pages/home/home",
    //     "text": "首页",
    //     "iconPath": "/image/乐库_active.png",
    //     "selectedIconPath": "/image/乐库.png"
    //   },
    //   {
    //     "pagePath": "/pages/sort/sort",
    //     "text": "分类",
    //     "iconPath": "/image/分类_active.png",
    //     "selectedIconPath": "/image/分类.png"
    //   },
    //   {
    //     "pagePath": "/pages/pv/pv",
    //     "text": "视讯",
    //     "iconPath": "/image/听歌识曲_active.png",
    //     "selectedIconPath": "/image/听歌识曲.png"
    //   }
    // ]
    list: [{
        "pagePath": "/pages/channel/channel",
        "text": "频道",
      },
      {
        "pagePath": "/pages/player/player",
        "text": "动态",
      },
      {
        "pagePath": "/pages/find/find",
        "text": "发现",
      }
    ],
    className: '',
    hidden: true,
    img: false,
    nickname: '',
    pic: '',
    id: '',
    phone: '',
    write_sign: '',
    write_day: '',
    day: ' - -',
    sign: '',
    show: false,
    selected: null,
  },

  onPullimg(e) {
    console.log(1)
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.showLoading({
        title: '未登录',
      })
      setTimeout(function () {
        wx.hideLoading();
      }, 700)
      return
    }
    const idx = e.currentTarget.dataset.index;
    getApp().globalData.status = 1
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      success: (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath;
        
        // 🔥 官方压缩，一行搞定
        wx.compressImage({
          src: tempFilePath,
          quality: 80, // 0-100，80 基本肉眼无损
          success: (cmp) => {
            const compressedPath = cmp.tempFilePath;

            // 转 base64
            wx.getFileSystemManager().readFile({
              filePath: compressedPath,
              encoding: 'base64',
              success: (r) => {
                const res_data = `data:image/jpeg;base64,${r.data}`;
                ajax('/user/updateInfo', 'POST', {
                  res_data,
                  idx
                }).then((res) => {
                  wx.showLoading({
                    title: res.data
                  });
                  this.setData({
                    show: true
                  });
                  setTimeout(wx.hideLoading, 700);
                  this.getInfo();
                });
              }
            });
          }
        });
      }
    });
  },

  getInfo() {
    console.log(1)
    const token = wx.getStorageSync('token')
    if (token) {
      const User = [
        'nickname',
        'pic',
        'id',
        'phone',
        'sign',
        'day'
      ]
      const url = '/user/queryInfo'
      const method = 'POST'
      ajax(url, method, '').then((res) => {
        console.log(res.data.data)
        User.forEach(item => {
          if (res.data.data[item] !== undefined) {
            this.setData({
              [item]: res.data.data[item]
            })
          }
        })
        const user = {
          id: this.data.id,
          nickname: this.data.nickname,
          pic: this.data.pic
        }
        this.setData({
          user: user
        })
        if (this.data.pic !== '') {
          this.setData({
            img: true,
          })
        }
        else {
          this.setData({
            show: true,
          })
        }
      })
    }
    else {
      this.setData({
        img: false,
        show: false,
        nickname: ''
      })
    }
  },

  async onChange(e) {
    const token = wx.getStorageSync('token')
    let { idx, res_data } = e
    console.log(idx)
    if (!token) {
      wx.showLoading({
        title: '未登录',
      })
      setTimeout(function () {
        wx.hideLoading();
      }, 700)
      this.getInfo()
      return
    }

    wx.showLoading({
      title: '修改中',
    })

    if (res_data === '') {
      wx.showLoading({
        title: '修改不合法',
      })
      setTimeout(function () {
        wx.hideLoading();
      }, 700); // 2秒后隐藏加载提示
      return
    }

    const url = '/user/updateInfo'
    const method = 'POST'
    ajax(url, method, {
      res_data,
      idx,
    }).then((res) => {
      wx.showLoading({
        title: res.data,
      })
      getApp().globalData.status = 1
      setTimeout(function () {
        wx.hideLoading()
      }, 700); // 2秒后隐藏加载提示
    })
    this.getInfo()
    await setTimeout(function () {
      wx.hideLoading();
    }, 700); 
    res_data = ''
  },

  /**
   * 由各 tab 页面的 onPageScroll 调用，控制 TabBar 收起/展开
   */
  handlePageScroll(e) {
    const scrollTop = e.scrollTop
    if (scrollTop > this.data._lastScrollTop && scrollTop > 100) {
      if (!this.data.tabBarHidden) {
        this.setData({ tabBarHidden: true })
      }
    } else if (scrollTop < this.data._lastScrollTop) {
      if (this.data.tabBarHidden) {
        this.setData({ tabBarHidden: false })
      }
    }
    this.data._lastScrollTop = scrollTop
  },

  switchTab(e) {
    const {
      index
    } = e.currentTarget.dataset;
    console.log(index)
    if(idx !== index) {
      if(idx !== -1) {
        this.setData({
          [`selected[${idx}`]: 'active',
          [`selected[${index}`]: 'active'
        });
      }
      else {
        this.setData({
          [`selected[${index}`]: 'active'
        });
      }
      wx.switchTab({
        url: e.currentTarget.dataset.url
      }); 
        idx = index
    }
  },

  handleClick() {
    let {
      hidden
    } = this.data
    this.setData({
      hidden: !hidden,
      className: !hidden ? 'hide' : 'show',
    })
    this.getInfo()
  },

  iconLogin() {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.navigateTo({
        url: '/pages/login/login',
      })
    }
  },

  Setting() {
    wx.navigateTo({
      url: '/pages/setting/setting',
    })
  },

  redHeart(e) {
    const index = e.currentTarget.dataset.count
    wx.navigateTo({
      url: `/pages/heart/heart?count=${encodeURIComponent(JSON.stringify(index))}`,
    })
  },

  Space() {
    const token = wx.getStorageSync('token')
    if(token) {
      wx.navigateTo({
        url: '/pages/space/space',
      })
    } else {
      wx.showModal({
        content: '未登录',
        complete: (res) => {
          if (res.cancel) {
            
          }
      
          if (res.confirm) {
            
          }
        }
      })
    }
  },

  goSearch() {
   wx.navigateTo({
     url: '/pages/Search/Search',
   })
  },

  write(e) {
    const index = e.currentTarget.dataset.index
    if(index==='1') {
      this.setData({
        write_sign: index,
        write_day: ''
      })
    } else if(index==='2') {
      this.setData({
        write_day: index,
        write_sign:''
      }) 
    }
  },

  ensure(e) {
    const text = e.detail.value
    console.log(text)
    this.setData({
      day: text
    })
  },

  writeEnsure(e) {
    console.log(1)
    const index = e.currentTarget.dataset.index
    if(index==='1') {
      this.setData({
        write_sign: '',
      })
      const data = {
        idx: '5',
        res_data: this.data.sign
      }
      this.onChange(data)
    } else if(index==='2') {
      this.setData({
        write_day: '',
      }) 
      const data = {
        idx: '6',
        res_data: this.data.day
      }
      this.onChange(data)
    }
  },

  ensure_sige(e) {
    const text = e.detail.value
    console.log(text)
    this.setData({
      sign: text
    })
  },
})