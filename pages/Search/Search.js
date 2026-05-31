// pages/Search/Search.js
import {
  ajax,
  fetchData
} from "../../utils/index.js"
import { debounce } from "../../utils/debounce.js"
Page({

  /**
   * 页面的初始数据
   */
  data: {
    list: [],
    show: false,
    song: 'songSearch',
    his_Search: 0,
    text: '',
    histroyList: [],
    Rankdomlist: []
  },

  search(e) {
    // 同步操作立即执行（清空旧结果）
    this.setData({
      list: [],
      Searchlist: []
    })
    this.setData({
      show: false,
    })
    let text = e && e.detail ? e.detail.value : e;
    if (text === '') {
      this.setData({
        his_Search: 0,
        list: [],
        Searchlist: [],
      })
      return
    } else {
      this.setData({
        text: text
      })
      // API 请求防抖
      this._debouncedSearch(text)
    }
  },

  _doSearch(text) {
    if (!text) return
    ajax('/data/search', 'POST', {
        text
      }).then((res) => {
        const list = res.data.data
        const keywords = text.trim().split(/\s+/);
        const reg = new RegExp(
          '(' +
          keywords
          .sort((a, b) => b.length - a.length)
          .map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
          .join('|') +
          ')',
          'gi'
        );
        const List = []
        const newList = list.map(({
          item
        }) => {
          const name = item.data.name;
          // 一次性替换，不会重复
          const processedText = name.replace(
            reg,
            '<span style="color:#ff4d4f;font-weight:bold;">$1</span>'
          );
          List.push(item.data)
          return {
            processedText,
            data: item.data
          };
        })
        const event = {
          Data: List,
          name: 'song'
        }
        this.setData({
          Searchlist: newList,
          his_Search: 1
        })
        const token = wx.getStorageSync('token')
        if (!token) { 
          this.setData({
            list: List
          })
           return
        }
        this.tagquery(event).then((data) => {
          this.setData({
            list: data
          })
        })
      })
    }
  },

  tagquery(event) {
    console.log(event.Data)
    const url = '/red/tagquery'
    const method = 'POST'
    const list = event.Data
    const name = event.name
    return new Promise((resolve, reject) => {
      ajax(url, method, {
        name,
        list
      }).then((res) => {
        const list_data = res.data.result
        console.log(list_data)
        resolve(list_data) // 返回数据
      }).catch((error) => {
        reject(error) // 处理错误
      })
    })
  },

  Search() {
    if (this.data.text) {
      this.setData({
        show: true
      })
      const id = this.data.id
      const name = this.data.text
      ajax('/data/Addhistroy', 'POST', {
        id,
        name
      })
    }
    else {
      this.setData({
        text: this.data.Rankdomlist[0].data.name
      })
      this.setData({
        show: true
      })
      const id = this.data.id
      const name = this.data.text
      ajax('/data/Addhistroy', 'POST', {
        id,
        name
      })
      this.search(name)
    }
  },

  searchAfter(e) {
    const index = e.currentTarget.dataset.index
    const item = []
    item.push(this.data.list[index])
    console.log(this.data.list[index])
    const id = this.data.id
    const name = this.data.list[index].name
    ajax('/data/Addhistroy', 'POST', {
      id,
      name
    })
    this.setData({
      list: item,
      show: true,
    })
  },

  handleInset(e) {
    const childComponent = this.selectComponent('#showSong');
    var data = e.detail
    console.log(data)
    const second = false
    const app = getApp();
    app.globalData.second = second;
    childComponent.showSong(data)
  },

  handleShare(e) {
    var data = e.detail.data
    console.log(data)
    this.setData({
      share: true,
      data: data
    })
  },

  onReture() {
    wx.switchTab({
      url: '/pages/find/find',
    })
  },

  getInfo() {
    const token = wx.getStorageSync('token')
    if (token) {
      const User = [
        'nickname',
        'pic',
        'id'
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
        this.histroy()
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
            show: true
          })
        }
      })
    }
  },

  histroy() {
    const id = this.data.id
    ajax('/data/histroy', 'POST', {
      id
    }).then((res) => {
      console.log(res.data.data)
      this.setData({
        histroyList: res.data.data
      })
    })
  },

  handSearch(e) {
    const name = e.currentTarget.dataset.name
    console.log(name)
    this.search(name)
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this._debouncedSearch = debounce(this._doSearch.bind(this), 300)
    this.getInfo()
    this.Rankdomsearch()
  },

  Rankdomsearch() {
    ajax('/data/Rankdomsearch', 'POST', {}).then((res) => {
      const list = []
      list.push(res.data.data)
      const event = {
        Data: list,
        name: 'song'
      }
      console.log(list)
      const token = wx.getStorageSync('token')
        if (!token) { 
          this.setData({
            Rankdomlist: list
          })
           return
        }
      this.tagquery(event).then((data) => {
        this.setData({
          Rankdomlist: data
        })
      })
    })
  },
  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    const app = getApp();
    const e = app.globalData.songData;
    const second = true
    app.globalData.second = second
    const childComponent = this.selectComponent('#showSong');
    childComponent.showSong(e)
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})