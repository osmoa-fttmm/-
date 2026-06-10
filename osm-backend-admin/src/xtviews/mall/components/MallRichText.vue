<template>
  <!-- Wrapper for product detail rich text (wangEditor v4).
       - Inline image upload reuses the existing `core/sys/upload` endpoint.
       - Emits v-model via change event (wangEditor onchange). -->
  <div class="mall-rich-text">
    <div :id="editorId" class="mall-rich-text__box" />
    <div class="mall-rich-text__hint">
      建议正文图片宽度 ≥750px（真机 @2x）。
      图片将按比例缩放展示，粘贴图片会自动上传到 OSS。
    </div>
  </div>
</template>

<script>
import E from 'wangeditor'
import actions from '@/utils/up-cfg'
import { getToken } from '@/utils/auth'

export default {
  name: 'MallRichText',
  props: {
    value: {
      type: String,
      default: ''
    },
    height: {
      type: Number,
      default: 380
    }
  },
  model: {
    prop: 'value',
    event: 'change'
  },
  data() {
    return {
      editor: null,
      editorId: 'mall-rich-text-' + Math.random().toString(36).slice(2, 8),
      internalHtml: ''
    }
  },
  watch: {
    value(next) {
      if (this.editor && next !== this.editor.txt.html()) {
        this.editor.txt.html(next || '')
      }
    }
  },
  mounted() {
    this.createEditor()
  },
  beforeDestroy() {
    if (this.editor) this.editor.destroy()
  },
  methods: {
    createEditor() {
      const editor = new E('#' + this.editorId)
      editor.config.uploadImgShowBase64 = false
      editor.config.uploadImgServer = actions.actionPic
      editor.config.uploadImgHeaders = {
        Authorization: 'Bearer ' + getToken()
      }
      editor.config.uploadFileName = 'file'
      editor.config.height = this.height
      editor.config.uploadImgMaxSize = 5 * 1024 * 1024
      editor.config.uploadImgMaxLength = 1
      editor.config.uploadImgTimeout = 60 * 1000
      editor.config.menus = [
        'head', 'bold', 'fontSize', 'italic', 'underline',
        'foreColor', 'link', 'list', 'justify', 'quote',
        'image', 'table', 'undo', 'redo'
      ]
      editor.config.uploadImgHooks = {
        customInsert: (insertImg, res) => {
          if (res && res.err === 0 && typeof res.data === 'string') {
            insertImg(res.data)
          } else if (res && res.code === 1 && res.data && res.data.url) {
            insertImg(res.data.url)
          } else {
            this.$message.error((res && res.msg) || '图片上传失败')
          }
        },
        fail: () => this.$message.error('图片上传失败'),
        error: () => this.$message.error('图片上传出错')
      }
      editor.config.onchange = (html) => {
        this.internalHtml = html
        this.$emit('change', html)
      }
      editor.config.zIndex = 100
      editor.create()
      editor.txt.html(this.value || '')
      this.editor = editor
    }
  }
}
</script>

<style lang="scss" scoped>
.mall-rich-text {
  .mall-rich-text__box {
    ::v-deep .w-e-toolbar {
      background-color: #fafafa;
      border-color: #dcdfe6;
    }
    ::v-deep .w-e-text-container {
      border-color: #dcdfe6;
    }
  }
  .mall-rich-text__hint {
    margin-top: 6px;
    font-size: 12px;
    color: #909399;
  }
}
</style>
