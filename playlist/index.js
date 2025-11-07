// playliat/index.js
Component({

  /**
   * 组件的属性列表
   */
  properties: {
    list: Array,
  },

  /**
   * 组件的初始数据
   */
  data: {
    shadow: 'show',
    data: {}
  },

  /**
   * 组件的方法列表
   */
  methods: {
    Inset(e) {
      var index = e.currentTarget.dataset.index
      var data = this.properties.list[index]
      this.triggerEvent('Inset',data)
    },
  }
})