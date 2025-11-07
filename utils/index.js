exports.ajax = (url, method, data) => {
    const token = wx.getStorageSync('token')
    const base_url = 'http://localhost:3001'
    return new Promise((resolve, reject) => {
      wx.request({
        url: `${base_url}${url}`,
        method: method ? method : 'GET',
        data,
        header: {
          'Content-Type': 'application/json',
          ...(token && {
            'Authorization': token
          })
        },
        success: (res) => {
          resolve(res)
        },
        fail: (err) => {
          reject(err)
        }
      })
    })
  },

  exports.fetchData = (url) => {
    return new Promise((resolve, reject) => {
      wx.request({
        url: url,
        method: 'GET',
        success: (res) => {
          resolve(res)
        },
        fail: (err) => {
          const data = ''
          reject(data)
        }
      })
    })
  },

  exports.fetchLyrics = (id) => {
    const url = `https://apis.netstart.cn/music/lyric?id=${id}`;
    return new Promise((resolve, reject) => {
      wx.request({
        url: url,
        method: 'GET',
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res)
          } else {
            console.error('Server responded with status code:', res.statusCode);
            console.error('Response data:', res.data);
          }
        },
        fail: (err) => {
          reject(err)
        }
      });
    })
  }
