<template>
  <div class="btn-bg-picker">
    <el-radio-group v-model="mode" size="mini" @change="handleModeChange">
      <el-radio-button label="default">使用默认</el-radio-button>
      <el-radio-button label="solid">纯色</el-radio-button>
      <el-radio-button label="gradient">渐变</el-radio-button>
    </el-radio-group>

    <div v-if="mode === 'solid'" class="panel">
      <span class="lbl">颜色</span>
      <el-color-picker v-model="solid" size="mini" show-alpha @change="emitValue" />
    </div>

    <div v-if="mode === 'gradient'" class="panel gradient-panel">
      <div class="row">
        <span class="lbl">角度</span>
        <el-input-number v-model="gradient.angle" :min="0" :max="360" :step="1" size="mini" controls-position="right"
          @change="emitValue" />
        <span class="unit">deg</span>
      </div>
      <div class="row">
        <span class="lbl">起点</span>
        <el-color-picker v-model="gradient.startColor" size="mini" show-alpha @change="emitValue" />
        <el-input-number v-model="gradient.startStop" :min="0" :max="100" :step="1" size="mini"
          controls-position="right" @change="emitValue" />
        <span class="unit">%</span>
      </div>
      <div class="row">
        <span class="lbl">终点</span>
        <el-color-picker v-model="gradient.endColor" size="mini" show-alpha @change="emitValue" />
        <el-input-number v-model="gradient.endStop" :min="0" :max="100" :step="1" size="mini" controls-position="right"
          @change="emitValue" />
        <span class="unit">%</span>
      </div>
    </div>

    <div class="preview-row">
      <span class="lbl">按钮预览</span>
      <div class="preview-btn" :style="{ background: previewBg }">{{ btnText || '领取签到礼' }}</div>
    </div>
    <div class="form-tip">留空（使用默认）→ 小程序按当前 UI 默认渐变渲染：{{ DEFAULT_BTN_BG }}</div>
  </div>
</template>

<script>
// 与小程序 saleAct/pages/bhftsignin/acmain.wxss .operation-button 默认 background-image 保持一致
const DEFAULT_BTN_BG = 'linear-gradient(269deg, #2d0c70 0%, #a826d9 100%)'

const GRADIENT_RE = /^linear-gradient\(\s*(\d+(?:\.\d+)?)deg\s*,\s*(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\))\s+(\d+(?:\.\d+)?)%\s*,\s*(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\))\s+(\d+(?:\.\d+)?)%\s*\)$/

export default {
  name: 'BtnBgPicker',
  props: {
    value: { type: String, default: '' },
    // 按钮文案：父级表单 form.btn_text 透传，留空则兜底「领取签到礼」（与小程序 acmain 默认文案保持一致）
    btnText: { type: String, default: '' }
  },
  data() {
    return {
      DEFAULT_BTN_BG,
      mode: 'default',
      solid: '#a826d9',
      gradient: {
        angle: 269,
        startColor: '#2d0c70',
        startStop: 0,
        endColor: '#a826d9',
        endStop: 100
      }
    }
  },
  computed: {
    previewBg() {
      if (this.mode === 'default') return DEFAULT_BTN_BG
      if (this.mode === 'solid') return this.solid || DEFAULT_BTN_BG
      const g = this.gradient
      return `linear-gradient(${g.angle}deg, ${g.startColor} ${g.startStop}%, ${g.endColor} ${g.endStop}%)`
    }
  },
  watch: {
    value: {
      immediate: true,
      handler(v) {
        this.parseFromValue(v)
      }
    }
  },
  methods: {
    parseFromValue(v) {
      const raw = (v || '').trim()
      if (!raw) {
        this.mode = 'default'
        return
      }
      const m = raw.match(GRADIENT_RE)
      if (m) {
        this.mode = 'gradient'
        this.gradient = {
          angle: Number(m[1]),
          startColor: m[2],
          startStop: Number(m[3]),
          endColor: m[4],
          endStop: Number(m[5])
        }
        return
      }
      // 单色：以 # 或 rgb 开头
      if (/^(#|rgb)/.test(raw)) {
        this.mode = 'solid'
        this.solid = raw
        return
      }
      // 未识别：当作默认，避免破坏未知格式
      this.mode = 'default'
    },
    handleModeChange() {
      this.emitValue()
    },
    emitValue() {
      let out = ''
      if (this.mode === 'solid') out = this.solid || ''
      else if (this.mode === 'gradient') {
        const g = this.gradient
        out = `linear-gradient(${g.angle}deg, ${g.startColor} ${g.startStop}%, ${g.endColor} ${g.endStop}%)`
      }
      // mode === 'default' → 空串，后端写空，小程序兜底
      this.$emit('input', out)
      this.$emit('change', out)
    }
  }
}
</script>

<style lang="scss" scoped>
.btn-bg-picker {
  .panel {
    margin-top: 10px;
  }

  .row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;

    .el-input-number {
      width: 110px;
    }
  }

  .lbl {
    display: inline-block;
    width: 60px;
    font-size: 12px;
    color: #606266;
  }

  .unit {
    font-size: 12px;
    color: #909399;
  }

  .preview-row {
    margin-top: 12px;
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .preview-btn {
    color: #fff;
    font-size: 14px;
    letter-spacing: 1px;
    padding: 10px 36px;
    border-radius: 36px;
    text-align: center;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  }

  .form-tip {
    margin-top: 8px;
    font-size: 12px;
    color: #909399;
    word-break: break-all;
  }
}
</style>
