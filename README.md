# 云上乐 — 微信小程序前端

云音乐类微信小程序，支持歌单推荐、音频播放、歌词展示、MV 视频、动态发布等功能。

## 部分页面展示：

![](C:\Users\蒙仲毅\Pictures\Saved Pictures\图片1.png)

![图片2](C:\Users\蒙仲毅\Pictures\Saved Pictures\图片2.png)

![图片3](C:\Users\蒙仲毅\Pictures\Saved Pictures\图片3.png)

![图片4](C:\Users\蒙仲毅\Pictures\Saved Pictures\图片4.png)

![图片5](C:\Users\蒙仲毅\Pictures\Saved Pictures\图片5.png)

## 项目信息

- **框架**: 微信小程序原生（glass-easel）
- **组件库**: Vant Weapp + ColorUI
- **开发工具**: 微信开发者工具
- **构建**: 小程序原生构建（已配置 ES6+, PostCSS, 代码压缩）
- **后端 API**: 本地 `http://localhost:3001` + 网易云音乐 API

## 环境要求

| 工具 | 版本要求 |
|------|---------|
| 微信开发者工具 | Stable 或 RC 版本 |
| 小程序基础库 | 3.11.0+ |
| Node.js | 18.x+（后端需要） |
| MongoDB | 6.x+（后端需要） |

## 快速开始

### 1. 启动后端

```bash
# 进入后端目录
cd project

# 安装依赖
npm install

# 启动（默认端口 3001）
node app.js
```

需确保 MongoDB 已在本地运行（默认 `mongodb://localhost:27017`）。

### 2. 启动前端

1. 打开 **微信开发者工具**
2. 导入 `miniprogram-12` 目录
3. 填写 AppID（当前为 `wxfe0cbc112f44df3f`）
4. 勾选"不校验合法域名"（开发环境）
5. 点击编译

## 项目结构

```
miniprogram-12/
├── app.js                       # 应用入口、全局状态
├── app.json                     # 页面路由、TabBar 配置
├── app.wxss                     # 全局样式（含 drag-area 公共样式）
│
├── custom-tab-bar/              # 自定义 TabBar 组件
│   ├── index.js                 # Tab 切换、用户菜单、滚动收起
│   ├── index.wxml
│   └── index.wxss
│
├── listen_song/                 # 全局悬浮播放器组件
│   ├── index.js                 # 音频播放控制（委派 AudioManager）
│   ├── index.wxml               # 悬浮球 + 环形进度 + 上拉菜单
│   ├── index.wxss
│   └── index.json               # 依赖：van-popup, van-circle, My-song
│
├── Song/                        # 歌曲列表组件（My-song）
│   ├── index.js
│   ├── index.wxml               # 列表行（封面、歌名、作者、操作按钮）
│   └── index.wxss
│
├── videos/                      # 视频播放组件
│   └── index.js
│
├── pages/
│   ├── find/find.*              # 发现页（首页）：每日推荐、热门歌单
│   ├── channel/channel.*        # 频道页：MV 瀑布流
│   ├── player/player.*          # 动态页：好友动态
│   ├── sort/sort.*              # 分类页：精品歌单瀑布流
│   ├── song/song.*              # 歌曲详情页：歌词高亮、播放控制
│   ├── songlist/songlist.*      # 歌单详情页（EventChannel 接收端）
│   ├── heart/heart.*            # 收藏页：歌曲/歌单/视频/好友/关注
│   ├── space/space.*            # 个人空间页
│   ├── listDay/listDay.*        # 每日推荐列表
│   ├── login/login.*            # 登录页
│   ├── setting/setting.*        # 设置页
│   ├── Search/Search.*          # 搜索页
│   ├── video/video.*            # 视频播放页
│   ├── artist/artist.*          # 歌手详情
│   ├── publish/publish.*        # 发布动态
│   ├── Password/Password.*      # 密码修改
│   └── Dy/Dy.*                  # 发布动态
│
├── utils/
│   ├── index.js                 # ajax() / fetchData() / fetchLyrics()
│   ├── audioManager.js          # AudioManager 单例（音频全局管理）
│   └── waterfall.js             # 瀑布流双栏分配算法
│
├── colorui/                     # ColorUI 组件库
├── image/                       # 图片资源
└── node_modules/                # 依赖（Vant Weapp）
```

## 核心功能

### 🎵 音频播放系统
- 全局单例 `AudioManager` 管理 InnerAudioContext
- 跨页面状态同步（切歌、暂停、恢复在各页面保持一致）
- LRC 歌词解析 + 逐字高亮动画
- 切歌模式（单曲循环 / 顺序播放）
- 进度拖拽
- 自动播放下一首

### 📱 自定义 TabBar
- 3 个 Tab：频道、动态、发现
- 用户头像 + 下拉菜单（个人仓库、设置）
- **滚动收起**：向下滚动时 TabBar 自动隐藏，向上滚动时恢复

### 🎨 瀑布流布局
- JS 动态双栏分配（按估算高度，短栏优先）
- 覆盖 channel、sort、heart、space 四个页面
- 替代 `index % 2` 奇偶分栏，视觉平衡

### 🔄 EventChannel 通信
- 统一使用 EventChannel 替代 URL 传参
- 突破小程序 2KB 路由参数限制
- 覆盖所有跨页面数据传递场景

### 👤 用户系统
- 账号密码注册/登录
- 微信授权登录
- Token 认证
- 个人信息管理（头像、昵称、签名、生日）
- 收藏管理（红心歌曲/歌单/视频）
- 好友关注
- 动态发布

## 技术要点

### 音频管理
```js
import AudioManager from '../../utils/audioManager'

// 播放
await AudioManager.getInstance().play(audioSrc)

// 控制
AudioManager.getInstance().pause()
AudioManager.getInstance().resume()
AudioManager.getInstance().seek(time)
AudioManager.getInstance().destroy()

// 注册回调
AudioManager.getInstance().addTimeUpdateCallback(fn)
AudioManager.getInstance().setEndedCallback(fn)
```

### 瀑布流
```js
import { buildWaterfall } from '../../utils/waterfall'

const { leftItems, rightItems } = buildWaterfall(list)
// 在 WXML 中分别渲染：
// <view wx:for="{{leftItems}}" wx:key="origIndex">...</view>
// <view wx:for="{{rightItems}}" wx:key="origIndex">...</view>
```

### EventChannel 通信
```js
// 发送端
wx.navigateTo({
  url: '/pages/target/target',
  success: (res) => {
    res.eventChannel.emit('eventName', data)
  }
})

// 接收端
const ec = this.getOpenerEventChannel()
ec.once('eventName', (data) => { ... })
```

## 代码规范

详见 `CLAUDE.md`，要点：

- **JS**: camelCase 命名、ES Module 导入、async/await
- **WXML**: `data-*` 传参、`bind:event` 绑定、`wx:key` 必须
- **WXSS**: rpx 单位、z-index 按分层表取值
- **组件通信**: 父→子 properties，子→父 triggerEvent，跨页面 EventChannel

### z-index 分层

| 值 | 用途 |
|----|------|
| -1 ~ 10 | 基础页面内容 |
| 100 | 悬浮播放器 |
| 1000 ~ 2000 | 遮罩层 |
| 10000 | 页面头部 |
| 100000 | 全屏弹窗 |
| 100005 | TabBar 按钮 |

## API 依赖

### 外部（网易云音乐）
- `https://apis.netstart.cn/music/*`

### 本地后端
- `http://localhost:3001/*`

## 构建部署

1. 微信开发者工具 → 上传
2. 微信公众平台 → 版本管理 → 提交审核
3. 配置域名白名单（需包含 `apis.netstart.cn`、`music.163.com`、后端域名）
