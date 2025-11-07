import {
  ajax,
  fetchData
} from "../utils/index.js"
import {
  formatTime
} from '../utils/util.js';
let title = ''
let desc = ''
Component({

  /**
   * 组件的属性列表
   */
  properties: {
    share: Boolean,
    data: Object,
    user: Object,
    type: String
  },

  /**
   * 组件的初始数据
   */
  data: {
     NOlogin: true
  },

  attached() {
    const token = wx.getStorageSync('token')
    if(token) {
      this.setData({
        NOlogin: false
      })
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {
    Cancel() {
      console.log(this.properties.data)
      this.setData({
        share: false
      })
    },
    
    Titleinput(e) {
      title = e.detail.value
    },

    Descinput(e) {
      desc = e.detail.value
    },

    Ensure() {
      if (desc === '' || title === '') {
        wx.showModal({
          content: '信息未完善',
          complete: (res) => {
            if (res.cancel) {
              return
            }

            if (res.confirm) {
              return
            }
          }
        })
        return
      } else if (this.data.NOlogin === true) {
        wx.showModal({
          content: '未登录',
          complete: (res) => {
            if (res.cancel) {
              return
            }

            if (res.confirm) {
              return
            }
          }
        })
        return
      }
      const url = '/dynamics/share'
      const id = this.properties.user.id
      const type = this.properties.type
      console.log(id)
      const items = this.properties.data
      const nowStr = formatTime(new Date())
      const item = []
      item.push(items)
      console.log(item)
      const time = nowStr
      ajax(url, 'POST', {
        id,
        item,
        type,
        desc,
        title,
        time
      }).then((res) => {
        console.log(res)
      })
      this.setData({
        share: false
      })
    },
  }
})