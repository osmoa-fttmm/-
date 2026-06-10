import arBehavior from '../utils/behavior-ar'
import threeBehavior from '../utils/behavior-three'

// VK 投影矩阵参数定义
const NEAR = 0.01
const FAR = 1000

Component({
  behaviors: [arBehavior, threeBehavior],
  data: {
    theme: 'light',
    widthScale: 1, // canvas宽度缩放值
    heightScale: 1, // canvas高度缩放值
    markerImgList: [], // 使用的 marker 列表
    chooseImgList: [], // 使用的 图片 列表
    hintBoxList: [], // 显示提示盒子列表
    // AR叠加层相关属性
    frameShow: false,
    frameX: 0,
    frameY: 0,
    frameWidth: 200,
    frameHeight: 200,
    videoX: 0,
    videoY: 0,
    videoWidth: 200,
    videoHeight: 200,
    videoSrc: '', // 视频源
    videoPoster: 'https://fch-video.osmyxy.com/video/video_index.jpg', // 视频封面
    imageLoaded: false,
    videoPlaying: false, // 视频播放状态
    videoShow: false, // 视频显示状态
    positionSet: false, // 位置是否已设置
  },
  markerIndex: 0, // 使用的 marker 索引
  hintInfo: undefined, // 提示框信息
  lifetimes: {
    /**
      * 生命周期函数--监听页面加载
      */
    detached() {
      if (wx.offThemeChange) {
        wx.offThemeChange()
      }
    },
    ready() {
      this.setData({
        theme: getApp().globalData.theme || 'light'
      })

      // 初始化全局videoContext
      this.videoContext = wx.createVideoContext('video', this)

      // 预先计算视频位置，避免位置跳跃
      this.calcInitialPosition()

      // 安卓设备特殊处理：立即开始预加载
      const systemInfo = wx.getSystemInfoSync()
      if (systemInfo.platform === 'android') {
        this.cacheVideo()
        this.preloadImages()
      }

      if (wx.onThemeChange) {
        wx.onThemeChange(({ theme }) => {
          this.setData({ theme })
        })
      }
    },
  },

  methods: {
    // 对应案例的初始化逻辑，由统一的 behavior 触发
    init() {
      // 初始化 Three.js，用于模型相关的渲染
      this.initTHREE()

      // 初始化 GL，基于 Three.js 的 Context，用于相机YUV渲染
      this.initYUV()

      // 初始化VK
      // start完毕后，进行更新渲染循环
      this.initVK()

      this.markerIndex = 0

      // 页面初始化时就开始缓存视频
      this.cacheVideo()

      // 预加载图片
      this.preloadImages()

      // 不再添加3D包围盒子
    },
    initVK() {
      // VKSession 配置
      const session = this.session = wx.createVKSession({
        track: {
          plane: {
            mode: 3
          },
          marker: true,
        },
        version: 'v1',
        gl: this.gl
      })

      session.start(err => {
        if (err) return console.error('VK error: ', err)
        //  VKSession EVENT resize
        session.on('resize', () => {
          this.calcCanvasSize()
        })

        // VKSession EVENT addAnchors
        session.on('addAnchors', anchors => {
          // console.log("addAnchor", anchors);
          // 不再显示3D模型
        })

        // VKSession EVENT updateAnchors
        session.on('updateAnchors', anchors => {
          // marker 模式下，目前仅有一个识别目标，可以直接取
          const anchor = anchors[0]
          const markerId = anchor.id
          const size = anchor.size
          this.hintInfo = {
            markerId,
            size
          }
        })

        // VKSession removeAnchors
        // 识别目标丢失时，会触发一次
        session.on('removeAnchors', anchors => {
          // 清理信息
          this.hintInfo = undefined
          // 先停止视频播放
          this.pauseVideo()
            this.setData({
              frameShow: false,
              videoShow: false,
              hintBoxList: [],
              videoPlaying: false
            })
        })

        // start 初始化完毕后，进行更新渲染循环
        this.initLoop()
        
        // VK初始化完成后，自动下载并添加marker
        this.autoDownloadAndAddMarker()
      })
    },
    loop() {
      // console.log('loop')

      // 获取 VKFrame
      const frame = this.session.getVKFrame(this.canvas.width, this.canvas.height)

      // 成功获取 VKFrame 才进行
      if (!frame) { return }

      // 更新相机 YUV 数据
      this.renderYUV(frame)

      // 获取 VKCamera
      const VKCamera = frame.camera

      // 相机
      if (VKCamera) {
        // 接管 ThreeJs 相机矩阵更新，Marker模式下，主要由视图和投影矩阵改变渲染效果
        this.camera.matrixAutoUpdate = false

        // 视图矩阵
        this.camera.matrixWorldInverse.fromArray(VKCamera.viewMatrix)
        this.camera.matrixWorld.getInverse(this.camera.matrixWorldInverse)

        // 投影矩阵
        const projectionMatrix = VKCamera.getProjectionMatrix(NEAR, FAR)
        this.camera.projectionMatrix.fromArray(projectionMatrix)
        this.camera.projectionMatrixInverse.getInverse(this.camera.projectionMatrix)
      }

      // 绘制而为提示框的逻辑
      if (this.hintInfo) {
        // 存在提示信息，则更新
        const THREE = this.THREE

        // 原点偏移矩阵，VK情况下，marker 点对应就是 0 0 0，世界矩阵可以认为是一个单位矩阵
        // marker 右侧点可以理解是 0.5 0 0
        const center = new THREE.Vector3()
        const right = new THREE.Vector3(0.5, 0, 0)

        // 获取设备空间坐标
        const devicePos = center.clone().project(this.camera)

        // 转换坐标系，从 (-1, 1) 转到 (0, 100)，同时移到左上角 0 0，右下角 1 1
        const screenPos = new THREE.Vector3(0, 0, 0)
        screenPos.x = devicePos.x * 50 + 50
        screenPos.y = 50 - devicePos.y * 50

        // 获取右侧点信息
        const deviceRightPos = right.clone().project(this.camera)
        const screenRightPos = new THREE.Vector3(0, 0, 0)
        screenRightPos.x = deviceRightPos.x * 50 + 50

        const markerHalfWidth = screenRightPos.x - screenPos.x

        // 设置固定的AR叠加层尺寸和居中位置
        const overlayWidth = this.data.domWidth * 0.8 // 宽度为屏幕宽度的80%
        const overlayHeight = this.data.domHeight * 0.6 // 高度为屏幕高度的75%
        const centerX = (this.data.domWidth - overlayWidth) / 2
        const centerY = (this.data.domHeight - overlayHeight) / 2

        // 视频居中显示，尺寸设置为图片的圆环大小
        const videoSize = Math.min(overlayWidth, overlayHeight) * 0.88 // 视频大小为图片较小边的60%，确保在圆环内完全显示
        const videoX = centerX + (overlayWidth - videoSize) / 2
        const videoY = centerY + (overlayHeight - videoSize) / 2 + overlayHeight * 0.2 // 往下偏移图片高度的10%

        // 检查位置是否有变化，如果没有变化就不重新设置
        const currentVideoX = this.data.videoX
        const currentVideoY = this.data.videoY
        const currentVideoWidth = this.data.videoWidth
        const currentVideoHeight = this.data.videoHeight
        
        if (!this.data.positionSet || currentVideoX !== videoX || currentVideoY !== videoY || 
            currentVideoWidth !== videoSize || currentVideoHeight !== videoSize) {
          // 位置有变化时才重新设置
          this.setData({
            frameX: centerX,
            frameY: centerY,
            frameWidth: overlayWidth,
            frameHeight: overlayHeight,
            videoX: videoX,
            videoY: videoY,
            videoWidth: videoSize,
            videoHeight: videoSize,
            hintBoxList: [], // 清空hint-box
            positionSet: true // 标记位置已设置
          })
        } else {
          // 位置没有变化，只清空hint-box
          this.setData({
            hintBoxList: []
          })
        }
        
        // 延迟一帧再显示内容，确保位置已经设置好
        setTimeout(() => {
          // 先显示图片
          this.setData({
            frameShow: true
          })
          
          // 延迟一点时间后显示视频并播放
          setTimeout(() => {
            this.setData({
              videoShow: true
            })
            
            // 再延迟一点时间后播放视频
            setTimeout(() => {
              this.playVideo()
            }, 10)
          }, 10)
          
        }, 32) // 增加延迟时间，确保位置设置完成
      } else {
        // 没有识别到marker时隐藏AR叠加层
        // 立即停止视频播放并隐藏
        this.pauseVideo()
        this.setData({
          frameShow: false,
          videoShow: false,
          hintBoxList: [],
          videoPlaying: false
        })
      }

      this.renderer.autoClearColor = false
      this.renderer.state.setCullFace(this.THREE.CullFaceBack)
      this.renderer.render(this.scene, this.camera)
      this.renderer.state.setCullFace(this.THREE.CullFaceNone)
    },
    async addMarker() {
      const fs = wx.getFileSystemManager()

      const markerImgListRes = this.data.markerImgList.concat([])
      const preMarkerIndex = this.markerIndex


      // 检查与添加 marker 函数
      const chooseImgCount = this.data.chooseImgList.length
      let handledCount = 0
      const checkMarkerAdded = () => {
        if (handledCount === chooseImgCount) {
          this.markerIndex = markerImgListRes.length

          this.setData({
            chooseImgList: [],
            markerImgList: markerImgListRes
          })
        }
      }

      // 准备进行choose的图片保存到fs
      for (let i = 0; i < chooseImgCount; i++) {
        const chooseImgUrl = this.data.chooseImgList[i]
        const fileEnd = chooseImgUrl.split('.').slice(-1)[0]
        const fileIndex = preMarkerIndex + i
        // 算法侧目前只认 map png jpg jpeg 后缀文件
        const filePath = `${wx.env.USER_DATA_PATH}/marker-ar-${fileIndex}.${fileEnd}`

        const saveAndAddMarker = () => {
          // 存入文件系统，并添加到marker
          fs.saveFile({
            filePath,
            tempFilePath: chooseImgUrl,
            success: () => {
              const markerId = this.session.addMarker(filePath)
              markerImgListRes.push({
                markerId,
                filePath
              })
              handledCount++
              checkMarkerAdded()
            },
            fail: res => {
              console.error(res)
              console.log('文件保存失败', filePath)
              handledCount++
              checkMarkerAdded()
            }
          })
        }

        // 确定文件，存在即删除
        fs.stat({
          path: filePath,
          success: (res) => {
            if (res.stats.isFile()) {
              fs.unlinkSync(filePath)
            }
            saveAndAddMarker()
          },
          fail: (res) => {
            console.error(res)
            console.log('fs中不存在，直接写入', filePath)

            saveAndAddMarker()
          }
        })
      }
    },
    removeMarker() {
      if (this.data.markerImgList) {
        for (let i = 0; i < this.data.markerImgList.length; i++) {
          const markerImg = this.data.markerImgList[i]
          this.session.removeMarker(markerImg.markerId)
        }
        this.markerIndex = 0
        this.setData({
          markerImgList: [],
        })
      }
    },
    getAllMarker() {
      console.log(this.session.getAllMarker())
    },
    autoDownloadAndAddMarker() {
      console.log('autoDownloadAndAddMarker')
      const fs = wx.getFileSystemManager()
      const imageUrl = 'https://fch-video.osmyxy.com/video/osm0001.png'
      const filePath = `${wx.env.USER_DATA_PATH}/auto-marker.png`

      // 先检查文件是否已存在
      fs.stat({
        path: filePath,
        success: (res) => {
          if (res.stats.isFile()) {
            // 文件已存在，直接添加到marker
            this.addAutoMarker(filePath)
          } else {
            // 文件不存在，需要下载
            this.downloadImage(imageUrl, filePath)
          }
        },
        fail: (res) => {
          // 文件不存在，需要下载
          this.downloadImage(imageUrl, filePath)
        }
      })
    },
    downloadImage(imageUrl, filePath) {
      console.log('downloadImage', imageUrl, filePath)
      
      wx.downloadFile({
        url: imageUrl,
        success: (res) => {
          if (res.statusCode === 200) {
            console.log('下载成功', res.tempFilePath)
            
            // 保存到本地文件系统
            const fs = wx.getFileSystemManager()
            fs.saveFile({
              tempFilePath: res.tempFilePath,
              filePath: filePath,
              success: () => {
                console.log('保存成功', filePath)
                this.addAutoMarker(filePath)
              },
              fail: (err) => {
                console.error('保存失败', err)
              }
            })
          } else {
            console.error('下载失败', res.statusCode)
          }
        },
        fail: (err) => {
          console.error('下载失败', err)
        }
      })
    },
    addAutoMarker(filePath) {
      console.log('addAutoMarker', filePath)
      
      // 添加到marker
      const markerId = this.session.addMarker(filePath)
      
      // 更新marker列表
      const markerImgListRes = [{
        markerId,
        filePath
      }]
      
      this.markerIndex = 1
      
      this.setData({
        markerImgList: markerImgListRes
      })
      
      console.log('自动添加marker成功', markerImgListRes)
    },
    
    // 静默缓存视频到本地
    cacheVideo() {
      const systemInfo = wx.getSystemInfoSync()
      const isAndroid = systemInfo.platform === 'android'
      
      // 安卓设备使用更小的视频文件
      const videoUrl = 'https://fch-video.osmyxy.com/hls_output/master.m3u8'
      
      const fs = wx.getFileSystemManager()
      const videoPath = `${wx.env.USER_DATA_PATH}/cached-video.mp4`
      
      // 检查是否已经缓存
      fs.stat({
        path: videoPath,
        success: (res) => {
          if (res.stats.isFile()) {
            console.log('视频已缓存，使用本地文件')
            this.setData({
              videoSrc: videoPath
            })
          } else {
            this.downloadVideo(videoUrl, videoPath)
          }
        },
        fail: () => {
          this.downloadVideo(videoUrl, videoPath)
        }
      })
    },
    
    // 下载视频（静默进行）
    downloadVideo(url, filePath) {
      console.log('开始静默下载视频:', url)
      
      // 安卓设备特殊处理：先设置网络URL，再下载到本地
      const systemInfo = wx.getSystemInfoSync()
      if (systemInfo.platform === 'android') {
        console.log('安卓设备，先使用网络URL')
        this.setData({
          videoSrc: url
        })
      }
      
      wx.downloadFile({
        url: url,
        success: (res) => {
          if (res.statusCode === 200) {
            console.log('视频下载成功:', res.tempFilePath)
            
            // 保存到本地
            const fs = wx.getFileSystemManager()
            fs.saveFile({
              tempFilePath: res.tempFilePath,
              filePath: filePath,
              success: () => {
                console.log('视频保存成功:', filePath)
                this.setData({
                  videoSrc: filePath
                })
              },
              fail: (err) => {
                console.error('视频保存失败:', err)
                // 如果保存失败，使用原始URL
                this.setData({
                  videoSrc: url
                })
              }
            })
          } else {
            console.error('视频下载失败:', res.statusCode)
            this.setData({
              videoSrc: url
            })
          }
        },
        fail: (err) => {
          console.error('视频下载失败:', err)
          this.setData({
            videoSrc: url
          })
        }
      })
    },
    preloadImages() {
      
      // 需要预加载的图片列表
      const imageUrls = [
        'https://fch-video.osmyxy.com/video/cry-min1.gif',
        'https://fch-video.osmyxy.com/video/back_01.png'
      ]
      
      let loadedCount = 0
      const totalImages = imageUrls.length
      
      // 预加载每张图片
      imageUrls.forEach((imageUrl, index) => {
        wx.getImageInfo({
          src: imageUrl,
          success: (res) => {
            console.log(`图片${index + 1}预加载完成:`, imageUrl, res)
            loadedCount++
            
            // 所有图片都加载完成后
            if (loadedCount === totalImages) {
              console.log('所有AR叠加层图片预加载完成')
              this.setData({
                imageLoaded: true
              })
            }
          },
          fail: (err) => {
            console.error(`图片${index + 1}预加载失败:`, imageUrl, err)
            loadedCount++
            
            // 即使有图片加载失败，也继续处理
            if (loadedCount === totalImages) {
              console.log('AR叠加层图片预加载完成（部分失败）')
              this.setData({
                imageLoaded: true
              })
            }
          }
        })
      })
    },
    // 视频加载完成事件
    onVideoLoad() {
      console.log('视频加载完成')
      const systemInfo = wx.getSystemInfoSync()
      if (systemInfo.platform === 'android') {
        console.log('安卓设备视频加载完成')
      }
    },
    
    // 播放视频
    playVideo() {
      console.log('播放视频')
      if (this.videoContext) {
        this.videoContext.play()
      }
    },

    // 暂停视频并重置进度
    pauseVideo() {
      if (this.videoContext) {
        this.videoContext.pause()
        this.videoContext.seek(0) // 将播放进度重置到0
      }
    },

    // 计算初始位置
    calcInitialPosition() {
      // 获取屏幕尺寸
      const systemInfo = wx.getSystemInfoSync()
      const screenWidth = systemInfo.screenWidth
      const screenHeight = systemInfo.screenHeight
      
      // 设置固定的AR叠加层尺寸和居中位置
      const overlayWidth = screenWidth * 0.8 // 宽度为屏幕宽度的80%
      const overlayHeight = screenHeight * 0.6 // 高度为屏幕高度的75%
      const centerX = (screenWidth - overlayWidth) / 2
      const centerY = (screenHeight - overlayHeight) / 2

      // 视频居中显示，尺寸设置为图片的圆环大小
      const videoSize = Math.min(overlayWidth, overlayHeight) * 0.88
      const videoX = centerX + (overlayWidth - videoSize) / 2
      const videoY = centerY + (overlayHeight - videoSize) / 2 + overlayHeight * 0.2

      // 设置初始位置，确保初始状态是隐藏的，但尺寸和位置已经正确
      this.setData({
        frameX: centerX,
        frameY: centerY,
        frameWidth: overlayWidth,
        frameHeight: overlayHeight,
        videoX: videoX,
        videoY: videoY,
        videoWidth: videoSize,
        videoHeight: videoSize,
        frameShow: false, // 确保初始状态是隐藏的
        videoShow: false,  // 确保初始状态是隐藏的
        positionSet: true, // 位置已设置
      })
      
      console.log('初始位置设置完成:', {
        videoX, videoY, videoWidth: videoSize, videoHeight: videoSize
      })
    },
  },
})