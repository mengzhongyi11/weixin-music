// pages/channel/channel.js
import {
  ajax,
  fetchData,
} from "../../utils/index.js"
import { buildWaterfall } from "../../utils/waterfall.js"
const app = getApp();
var count1 = 0
var count = 0
var commont
var result = []
var Commonts = []
let Count = 0
Page({

  /**
   * 页面的初始数据
   */
  data: {
    mv_list: [],
    desc: [],
    Count1: 0,
    show: '',
    hide: '',
    currentItemIndex: -1,
    id: -1
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getMV()
    this.getInfo()
  },
  handleChildEvent(e) {
    console.log(e)
    this.setData({
      show: '',
      hide: ''
    })
  },

  toggleEnlarge(e) {
    this.setData({
      show: 'show',
      hide: 'hide',
      currentItemIndex: e.currentTarget.dataset.index
    })
    const currentItemIndex = e.currentTarget.dataset.index
    const child = this.selectComponent('#myCard')
    if (this.data.mv_list[currentItemIndex].data.NOT_ar === 0) {
      if(this.data.id !== this.data.mv_list[currentItemIndex].data.artistId) {
        child.querytFriend(currentItemIndex)
      }else {
        const ar = true
        child.querytFriend(ar)
      }
    } else {
      child.querytlist(currentItemIndex)
    }
  },

  onReceiveParams({
    videoId,
    status,
    _ids,
    currentTab,
    Count1
  }) {
    console.log('收到参数:', videoId, status, _ids, currentTab, Count1)
    this.setData({
      Count1: Count1
    })
    const mvMap = new Map();
    this.data.mv_list.forEach((item, idx) => {
      mvMap.set(item.data.id, {
        name: item.data.name,
        idx,
      });
    });

    const videoList = videoId.map((id, index) => {
      const found = mvMap.get(id);
      return found ? {
        videoName: found.name,
        data: {
          currentTab,
          idx: found.idx,
          index: index
        }
      } : null;
    }).filter(Boolean); // 过滤找不到的项

    console.log(videoList);
    this.setData({
      videoLists: videoList,
      videoId: videoId
    });
  },

  getInfo() {
    const token = wx.getStorageSync('token')
    if (token) {
      const User = [
        'nickname',
        'pic',
        '_id',
        'id'
      ]
      const url = '/user/queryInfo'
      const method = 'POST'
      ajax(url, method, '').then((res) => {
        User.forEach(item => {
          if (res.data.data[item] !== undefined) {
            this.setData({
              [item]: res.data.data[item]
            })
          }
        })
        if (this.data.pic !== '') {
          this.setData({
            show: true
          })
        }
      })
    }
  },

  getMV() {
    var list = []
    const url = '/data/querytlist'
    const method = 'POST'
    const name = 'video'
    ajax(url, method, {
      name
    }).then((res) => {
      list = res.data.data
      this.getMV_url(list)
      const event = {
        list,
        name
      }
      const token = wx.getStorageSync('token')
      if (token) {
        this.tagquery(event)
      } else {
        const list_data = list
        const desc = list_data.map(item => {
          const str = item.data.desc || ''
          return str.replace(/↵/g, '\n').split('\n')
        })
        let slimData = []
        let commontS = []
        list_data.forEach((item, index) => {
          const {
            id,
            count,
            data
          } = item
          const {
            commont,
            ...newData
          } = data
          const Data = {
            id: id,
            count: count,
            data: newData
          }
          slimData.push(Data)
          commontS.push(commont)
        });
        Commonts = commontS
        getApp().globalData.commontS = commontS;
        this.setData({
          mv_list: slimData,
          desc
        })
        const { leftItems, rightItems } = buildWaterfall(slimData)
        this.setData({ leftItems, rightItems })
      }
    }).catch((error) => {
      console.error(error)
    })
  },

  querytPubilsh() {
    const token = wx.getStorageSync('token')
    if (token) {
      ajax('/user/querytPubilsh', 'POST', ).then((res) => {
        console.log(res.data.data)
        return res.data.data
      })
    }
  },

  async tagquery(event) {
    const url = '/red/tagquery';
    const method = 'POST';
    const {
      list,
      name
    } = event;

    try {
      const res = await ajax(url, method, {
        name,
        list
      });
      const list_data = res.data.result;
      const desc = list_data.map(item =>
        (item.data.desc || '').replace(/↵/g, '\n').split('\n')
      );

      let slimData = [];
      let commontS = [];

      list_data.forEach((item) => {
        const {
          id,
          count,
          data
        } = item;
        const {
          commont,
          ...newData
        } = data;
        slimData.push({
          id,
          count,
          data: newData
        });
        commontS.push(commont);
      });

      Commonts = commontS;
      getApp().globalData.commontS = commontS;

      // ✅ 等待 getAR 完成
      const mv_list = await this.getAR(slimData);
      console.log(mv_list)
      // 如果你需要把 mv_list 存起来，可以加：
      // this.setData({ mv_list });

      this.setData({
        mv_list: mv_list,
        desc
      });
      const { leftItems, rightItems } = buildWaterfall(mv_list)
      this.setData({ leftItems, rightItems })
      this.dy();

      setTimeout(() => {
        const {
          pageParams
        } = getApp().globalData;
        if (pageParams) {
          this.setData({
            Show: true
          });
          this.onReceiveParams(pageParams);
          getApp().globalData.pageParams = null;
        }
      }, 200);

    } catch (error) {
      console.error(error);
    }
  },

  description(description, index) {
    if (description !== null || description !== undefined) {
      const descriptions = description.replace(/↵/g, '\n')
      const lines = descriptions.split('\n')
      this.setData({
        [`desc[${index}]`]: lines
      })
    }
  },

  getMV_url(list) {
    const batchSize = 5;
    let idx = 0; // 当前要处理的下标

    const loadBatch = () => {
      const promises = [];
      for (let i = 0; i < batchSize && idx < list.length; i++) {
        const curIdx = idx++; // 先把下标存起来
        if (list[curIdx].data.url) {
          this.setData({
            [`list_url[${curIdx}]`]: list[curIdx].data.url
          });
        } else if (list[curIdx].data.url === undefined) {
          const realUrl = `https://apis.netstart.cn/music/mv/url?id=${list[curIdx].id}`;
          promises.push(
            fetchData(realUrl).then(res => {
              this.setData({
                [`list_url[${curIdx}]`]: res.data.data.url
              });
            }).catch(err => console.error(err))
          );
        }
      }

      Promise.all(promises).then(() => {
        if (idx < list.length) setTimeout(loadBatch, 200);
      });
    };
    loadBatch();
  },

  async getAR(list) {
    const promises = list.map(async (element, index) => {
      if (element.data.NOT_ar !== 0) {
        const artistId = element.data.artists[0].id;
        const url = `https://apis.netstart.cn/music/artist/detail?id=${artistId}`;
        const res = await fetchData(url);
        list[index].img = res.data.data.artist.avatar;
      }
    });

    await Promise.all(promises);

    return list; // 返回的是修改后的 list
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
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 0
      })
    }
    this.dy()
    this.check()
  },

  dy() {
    const id = app.globalData.id
    if (id !== undefined && this.data.mv_list !== []) {
      this.data.mv_list.forEach((element, index) => {
        if (id == element.data.id) {
          this.setData({
            show: 'show',
            hide: 'hide',
            currentItemIndex: index
          })
          app.globalData.id = ''
        }
      })
    }
  },

  check() {
    const status = getApp().globalData.status
    const token = wx.getStorageSync('token')
    if (!token) {
      this.setData({
        img: false
      })
    }
    if (status === 1) {
      this.onLoad()
      getApp().globalData.status = 0;
    }
  },
  /**
   * 页面滚动 — 控制 TabBar 收起/展开
   */
  onPageScroll(e) {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().handlePageScroll(e)
    }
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