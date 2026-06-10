import create from '../../../utils/create'
import store from '../../../store/index'

const app = getApp()

// 棋盘尺寸
const ROWS = 8
const COLS = 8
// 6 种方块
const TYPES = [
  { type: 0, emoji: '\uD83D\uDC1A' },  // 贝壳
  { type: 1, emoji: '\uD83C\uDF1F' },  // 星星
  { type: 2, emoji: '\uD83C\uDF40' },  // 四叶草
  { type: 3, emoji: '\uD83D\uDCA7' },  // 水滴
  { type: 4, emoji: '\uD83D\uDC20' },  // 热带鱼
  { type: 5, emoji: '\uD83C\uDF38' },  // 樱花
]

create.Page(store, {
  use: [],

  data: {
    board: [],
    score: 0,
    stepsLeft: 30,
    level: 1,
    targetScore: 500,
    gameOver: false,
    gameWin: false,
    gamePaused: false,
    hammerCount: 3,
    shuffleCount: 2,
    comboCount: 0,
    comboBonus: 0,
    comboShow: false,
    statusBarHeight: 44,
    boardSize: 680,
    cellSize: 85,
  },

  // ===== 内部状态（不参与渲染，不放 data） =====
  selectedCell: null,
  isAnimating: false,
  comboTimer: null,
  touchStartX: 0,
  touchStartY: 0,
  touchStartRow: -1,
  touchStartCol: -1,

  onLoad() {
    const sysInfo = wx.getWindowInfo()
    const statusBarHeight = sysInfo.statusBarHeight || 44
    // 根据屏幕宽度计算棋盘尺寸（留边距）
    const screenWidth = sysInfo.screenWidth
    const boardPx = Math.floor(screenWidth * 0.9)
    const boardSize = Math.floor(boardPx / screenWidth * 750) // 转 rpx
    const cellSize = Math.floor(boardSize / COLS)
    const actualBoardSize = cellSize * COLS

    this.setData({
      statusBarHeight,
      boardSize: actualBoardSize,
      cellSize,
    })

    this.initBoard()
  },

  onUnload() {
    if (this.comboTimer) clearTimeout(this.comboTimer)
  },

  // ===== 初始化棋盘 =====
  initBoard() {
    let board = []
    for (let r = 0; r < ROWS; r++) {
      board[r] = []
      for (let c = 0; c < COLS; c++) {
        let t
        // 保证初始没有 3 连
        do {
          t = Math.floor(Math.random() * TYPES.length)
        } while (this._wouldMatch(board, r, c, t))

        board[r][c] = {
          type: t,
          emoji: TYPES[t].emoji,
          selected: false,
          removing: false,
          dropping: false,
          swapping: false,
          hintActive: false,
          visualRow: r,
          swapStyle: '',
        }
      }
    }
    this.selectedCell = null
    this.isAnimating = false
    this.setData({ board })
  },

  // 检查放置 type 在 (r,c) 是否形成 3 连
  _wouldMatch(board, r, c, type) {
    // 左方向
    if (c >= 2 && board[r][c - 1] && board[r][c - 2] &&
        board[r][c - 1].type === type && board[r][c - 2].type === type) {
      return true
    }
    // 上方向
    if (r >= 2 && board[r - 1] && board[r - 2] &&
        board[r - 1][c] && board[r - 2][c] &&
        board[r - 1][c].type === type && board[r - 2][c].type === type) {
      return true
    }
    return false
  },

  // ===== 滑动手势 =====
  onCellTouchStart(e) {
    if (this.isAnimating || this.data.gameOver || this.data.gamePaused) return
    const touch = e.touches[0]
    this.touchStartX = touch.clientX
    this.touchStartY = touch.clientY
    this.touchStartRow = parseInt(e.currentTarget.dataset.row)
    this.touchStartCol = parseInt(e.currentTarget.dataset.col)
  },

  onCellTouchEnd(e) {
    if (this.isAnimating || this.data.gameOver || this.data.gamePaused) return
    const touch = e.changedTouches[0]
    const dx = touch.clientX - this.touchStartX
    const dy = touch.clientY - this.touchStartY
    const absDx = Math.abs(dx)
    const absDy = Math.abs(dy)

    // 滑动距离需大于 20px 才算有效滑动
    if (absDx < 20 && absDy < 20) return

    const r = this.touchStartRow
    const c = this.touchStartCol
    if (r < 0 || c < 0) return

    let targetR = r
    let targetC = c

    if (absDx > absDy) {
      // 水平滑动
      targetC = dx > 0 ? c + 1 : c - 1
    } else {
      // 垂直滑动
      targetR = dy > 0 ? r + 1 : r - 1
    }

    // 边界检查
    if (targetR < 0 || targetR >= ROWS || targetC < 0 || targetC >= COLS) return

    // 清除之前选中状态
    if (this.selectedCell) {
      const prev = this.selectedCell
      this.setData({ [`board[${prev.r}][${prev.c}].selected`]: false })
      this.selectedCell = null
    }

    // 清除提示
    this._clearHints()
    // 执行交换
    this._trySwap(r, c, targetR, targetC)
  },

  // ===== 点击方块 =====
  onCellTap(e) {
    if (this.isAnimating || this.data.gameOver || this.data.gamePaused) return

    const { row, col } = e.currentTarget.dataset
    const r = parseInt(row)
    const c = parseInt(col)

    if (!this.selectedCell) {
      // 第一次选中
      this.selectedCell = { r, c }
      this.setData({
        [`board[${r}][${c}].selected`]: true,
      })
      // 清除提示
      this._clearHints()
    } else {
      const prev = this.selectedCell
      // 取消之前选中
      this.setData({
        [`board[${prev.r}][${prev.c}].selected`]: false,
      })

      // 判断是否相邻
      const dr = Math.abs(prev.r - r)
      const dc = Math.abs(prev.c - c)
      if ((dr === 1 && dc === 0) || (dr === 0 && dc === 1)) {
        // 相邻 -> 交换
        this._trySwap(prev.r, prev.c, r, c)
      } else {
        // 非相邻 -> 选中新方块
        this.selectedCell = { r, c }
        this.setData({
          [`board[${r}][${c}].selected`]: true,
        })
        return
      }
      this.selectedCell = null
    }
  },

  // ===== 交换逻辑 =====
  async _trySwap(r1, c1, r2, c2) {
    this.isAnimating = true

    // 先在视觉上做交换动画
    await this._animateSwap(r1, c1, r2, c2)

    // 交换数据
    this._swapCells(r1, c1, r2, c2)

    // 检测是否有消除
    const matches = this._findMatches()
    if (matches.length > 0) {
      // 有效交换，消耗步数
      const stepsLeft = this.data.stepsLeft - 1
      this.setData({ stepsLeft })
      // 执行消除链
      await this._processMatches(matches)
      // 检查游戏状态
      this._checkGameState()
    } else {
      // 无效交换，回退
      await this._animateSwap(r2, c2, r1, c1)
      this._swapCells(r1, c1, r2, c2)
      wx.vibrateShort({ type: 'light' })
    }

    this.isAnimating = false
  },

  // 交换动画
  _animateSwap(r1, c1, r2, c2) {
    return new Promise((resolve) => {
      const board = this.data.board

      board[r1][c1].swapping = true
      board[r2][c2].swapping = true
      // 交换 visualRow 和 列位移（通过 swapStyle）
      const cellSize = this.data.cellSize
      const dRow = r2 - r1
      const dCol = c2 - c1
      board[r1][c1].swapStyle = `transform: translate(${dCol * cellSize}rpx, ${dRow * cellSize}rpx);`
      board[r2][c2].swapStyle = `transform: translate(${-dCol * cellSize}rpx, ${-dRow * cellSize}rpx);`

      this.setData({ board })

      setTimeout(() => {
        board[r1][c1].swapping = false
        board[r2][c2].swapping = false
        board[r1][c1].swapStyle = ''
        board[r2][c2].swapStyle = ''
        resolve()
      }, 260)
    })
  },

  // 交换方块数据
  _swapCells(r1, c1, r2, c2) {
    const board = this.data.board
    const temp = { ...board[r1][c1] }
    board[r1][c1] = { ...board[r2][c2], visualRow: r1, selected: false, swapStyle: '' }
    board[r2][c2] = { ...temp, visualRow: r2, selected: false, swapStyle: '' }
    this.setData({ board })
  },

  // ===== 消除检测 =====
  _findMatches() {
    const board = this.data.board
    const matched = new Set()

    // 横向检测
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS - 2; c++) {
        const t = board[r][c].type
        if (t === board[r][c + 1].type && t === board[r][c + 2].type) {
          let end = c + 2
          while (end + 1 < COLS && board[r][end + 1].type === t) end++
          for (let k = c; k <= end; k++) matched.add(r * COLS + k)
        }
      }
    }

    // 纵向检测
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS - 2; r++) {
        const t = board[r][c].type
        if (t === board[r + 1][c].type && t === board[r + 2][c].type) {
          let end = r + 2
          while (end + 1 < ROWS && board[end + 1][c].type === t) end++
          for (let k = r; k <= end; k++) matched.add(k * COLS + c)
        }
      }
    }

    return Array.from(matched)
  },

  // ===== 消除 + 下落 + 连锁 =====
  async _processMatches(matches) {
    let combo = 0

    while (matches.length > 0) {
      combo++
      // 计算分数
      const points = this._calcScore(matches, combo)
      const newScore = this.data.score + points

      // 标记消除动画
      const board = this.data.board
      matches.forEach((pos) => {
        const r = Math.floor(pos / COLS)
        const c = pos % COLS
        board[r][c].removing = true
      })
      this.setData({
        board,
        score: newScore,
        comboCount: combo,
        comboBonus: points,
        comboShow: true,
      })

      // 震动反馈
      wx.vibrateShort({ type: 'medium' })

      // 等待消除动画
      await this._delay(320)

      // 隐藏连击提示
      if (this.comboTimer) clearTimeout(this.comboTimer)
      this.comboTimer = setTimeout(() => {
        this.setData({ comboShow: false })
      }, 800)

      // 执行下落 + 补充
      await this._dropAndFill()

      // 再次检测
      matches = this._findMatches()
    }
  },

  // 分数计算
  _calcScore(matches, combo) {
    // 统计消除组
    const count = matches.length
    let base = 0
    if (count === 3) base = 30
    else if (count === 4) base = 60
    else if (count >= 5) base = 100
    else base = count * 10

    // 连击加成
    const comboMultiplier = 1 + (combo - 1) * 0.5
    return Math.floor(base * comboMultiplier)
  },

  // 下落与补充
  _dropAndFill() {
    return new Promise((resolve) => {
      const board = this.data.board

      // 逐列处理
      for (let c = 0; c < COLS; c++) {
        // 收集非消除的方块（从下往上）
        let remaining = []
        for (let r = ROWS - 1; r >= 0; r--) {
          if (!board[r][c].removing) {
            remaining.push(board[r][c])
          }
        }

        // 补充新方块
        const needCount = ROWS - remaining.length
        let newCells = []
        for (let i = 0; i < needCount; i++) {
          const t = Math.floor(Math.random() * TYPES.length)
          newCells.push({
            type: t,
            emoji: TYPES[t].emoji,
            selected: false,
            removing: false,
            dropping: true,
            swapping: false,
            hintActive: false,
            visualRow: -(needCount - i), // 从顶部外侧开始
            swapStyle: '',
          })
        }

        // 重新排列：新方块在上，剩余在下
        remaining.reverse()
        const column = [...newCells, ...remaining]

        // 赋值回 board
        for (let r = 0; r < ROWS; r++) {
          board[r][c] = column[r]
          board[r][c].removing = false
          board[r][c].dropping = true
        }
      }

      // 先渲染初始位置（新方块在屏幕外）
      this.setData({ board })

      // 下一帧让方块下落到正确位置
      setTimeout(() => {
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            board[r][c].visualRow = r
          }
        }
        this.setData({ board })

        // 下落动画完成后清除 dropping 标记
        setTimeout(() => {
          for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
              board[r][c].dropping = false
            }
          }
          this.setData({ board })
          resolve()
        }, 380)
      }, 30)
    })
  },

  // ===== 游戏状态检查 =====
  _checkGameState() {
    const { score, stepsLeft, targetScore } = this.data
    if (score >= targetScore) {
      this.setData({ gameOver: true, gameWin: true })
    } else if (stepsLeft <= 0) {
      this.setData({ gameOver: true, gameWin: false })
    }
  },

  // ===== 道具：锤子 =====
  onHammer() {
    if (this.isAnimating || this.data.gameOver || this.data.gamePaused) return
    if (this.data.hammerCount <= 0) return

    // 进入锤子模式：下次点击的方块直接消除
    wx.showToast({ title: '点击要消除的方块', icon: 'none', duration: 1500 })
    this._hammerMode = true
    // 临时替换点击处理
    this._origOnCellTap = this.onCellTap
    this.onCellTap = (e) => {
      if (this.isAnimating) return
      this._hammerMode = false
      this.onCellTap = this._origOnCellTap

      const { row, col } = e.currentTarget.dataset
      const r = parseInt(row)
      const c = parseInt(col)

      this.isAnimating = true
      const board = this.data.board
      board[r][c].removing = true
      this.setData({
        board,
        hammerCount: this.data.hammerCount - 1,
      })

      wx.vibrateShort({ type: 'heavy' })

      setTimeout(async () => {
        await this._dropAndFill()
        // 检查连锁
        let matches = this._findMatches()
        if (matches.length > 0) {
          await this._processMatches(matches)
        }
        this.isAnimating = false
      }, 320)
    }
  },

  // ===== 道具：打乱 =====
  onShuffle() {
    if (this.isAnimating || this.data.gameOver || this.data.gamePaused) return
    if (this.data.shuffleCount <= 0) return

    this.isAnimating = true
    const board = this.data.board

    // 收集所有方块类型
    let types = []
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        types.push(board[r][c].type)
      }
    }

    // Fisher-Yates 洗牌
    for (let i = types.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [types[i], types[j]] = [types[j], types[i]]
    }

    // 重新赋值
    let idx = 0
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const t = types[idx++]
        board[r][c].type = t
        board[r][c].emoji = TYPES[t].emoji
        board[r][c].dropping = true
        board[r][c].visualRow = -2 // 从上方飞入
      }
    }

    this.setData({
      board,
      shuffleCount: this.data.shuffleCount - 1,
    })

    // 动画下落
    setTimeout(() => {
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          board[r][c].visualRow = r
        }
      }
      this.setData({ board })

      setTimeout(async () => {
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            board[r][c].dropping = false
          }
        }
        this.setData({ board })

        // 自动消除洗牌后形成的 match
        let matches = this._findMatches()
        if (matches.length > 0) {
          await this._processMatches(matches)
        }
        this.isAnimating = false
      }, 400)
    }, 30)
  },

  // ===== 道具：提示 =====
  onHint() {
    if (this.isAnimating || this.data.gameOver || this.data.gamePaused) return

    this._clearHints()

    const board = this.data.board
    // 搜索可交换形成 3 连的位置
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        // 尝试与右边交换
        if (c + 1 < COLS) {
          this._swapCellsRaw(board, r, c, r, c + 1)
          const matches = this._findMatchesRaw(board)
          this._swapCellsRaw(board, r, c, r, c + 1) // 换回
          if (matches.length > 0) {
            board[r][c].hintActive = true
            board[r][c + 1].hintActive = true
            this.setData({ board })
            // 3 秒后清除提示
            setTimeout(() => this._clearHints(), 3000)
            return
          }
        }
        // 尝试与下边交换
        if (r + 1 < ROWS) {
          this._swapCellsRaw(board, r, c, r + 1, c)
          const matches = this._findMatchesRaw(board)
          this._swapCellsRaw(board, r, c, r + 1, c) // 换回
          if (matches.length > 0) {
            board[r][c].hintActive = true
            board[r + 1][c].hintActive = true
            this.setData({ board })
            setTimeout(() => this._clearHints(), 3000)
            return
          }
        }
      }
    }

    wx.showToast({ title: '没有可消除的组合', icon: 'none' })
  },

  // 清除提示标记
  _clearHints() {
    const board = this.data.board
    let changed = false
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (board[r][c].hintActive) {
          board[r][c].hintActive = false
          changed = true
        }
      }
    }
    if (changed) this.setData({ board })
  },

  // 原始交换（不触发 setData）
  _swapCellsRaw(board, r1, c1, r2, c2) {
    const temp = board[r1][c1]
    board[r1][c1] = board[r2][c2]
    board[r2][c2] = temp
  },

  // 原始匹配检测（不依赖 this.data）
  _findMatchesRaw(board) {
    const matched = []
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS - 2; c++) {
        const t = board[r][c].type
        if (t === board[r][c + 1].type && t === board[r][c + 2].type) {
          matched.push(r * COLS + c)
        }
      }
    }
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS - 2; r++) {
        const t = board[r][c].type
        if (t === board[r + 1][c].type && t === board[r + 2][c].type) {
          matched.push(r * COLS + c)
        }
      }
    }
    return matched
  },

  // ===== 暂停/继续 =====
  onPauseToggle() {
    if (this.data.gameOver) return
    this.setData({ gamePaused: !this.data.gamePaused })
  },

  // ===== 重新开始 =====
  onRestart() {
    this.setData({
      score: 0,
      stepsLeft: 30,
      gameOver: false,
      gameWin: false,
      gamePaused: false,
      comboCount: 0,
      comboBonus: 0,
      comboShow: false,
    })
    this.initBoard()
  },

  // ===== 返回首页 =====
  onBack() {
    wx.navigateBack({
      fail: () => {
        wx.switchTab({ url: '/pages/activity/index' })
      }
    })
  },

  // ===== 分享 =====
  onShareAppMessage() {
    return {
      title: '来挑战消消乐吧!',
      path: '/game/pages/match3/index',
    }
  },

  // ===== 工具方法 =====
  _delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms))
  },

  preventBubble() {
    // 阻止冒泡
  },
})
