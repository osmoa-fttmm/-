<template>
  <!-- ISSUE-105 Sprint 2 - MallImageUploader
       - Always-visible helper text (NOT placeholder / tooltip).
       - Client-side resolution + size + format validation.
       - Under-min blocks; under-recommended warns (non-blocking).
       - Multi-image mode supports drag-to-reorder (sortablejs).
       - Uploads to existing Java `core/sys/upload` endpoint by default; PHP mall
         backend upload endpoint can be swapped via `upload-with-mall` prop once
         backend implements it (S1 left it as TODO). -->
  <div class="mall-uploader" :class="{ 'mall-uploader--single': !multiple }">
    <div class="mall-uploader__grid">
      <!-- Existing uploaded items -->
      <div
        v-for="(item, idx) in innerList"
        :key="item.url + '-' + idx"
        class="mall-uploader__item"
        :data-idx="idx"
      >
        <img
          :src="item.url"
          :alt="'image-' + (idx + 1)"
          class="mall-uploader__thumb"
          @click="handlePreview(item.url)"
        >
        <div class="mall-uploader__mask">
          <i
            v-if="multiple && innerList.length > 1"
            class="el-icon-rank mall-uploader__icon"
            title="拖拽排序"
          />
          <i
            class="el-icon-zoom-in mall-uploader__icon"
            title="预览"
            @click.stop="handlePreview(item.url)"
          />
          <i
            class="el-icon-delete mall-uploader__icon"
            title="移除"
            @click.stop="handleRemove(idx)"
          />
        </div>
        <div v-if="item.meta" class="mall-uploader__meta">
          {{ item.meta }}
        </div>
        <div
          v-if="idx === 0 && multiple"
          class="mall-uploader__badge"
        >封面</div>
      </div>

      <!-- Upload trigger -->
      <el-upload
        v-if="canUploadMore"
        :action="uploadAction"
        :headers="uploadHeaders"
        :show-file-list="false"
        :before-upload="beforeUpload"
        :on-success="onUploadSuccess"
        :on-error="onUploadError"
        accept="image/*"
        class="mall-uploader__upload"
      >
        <div class="mall-uploader__plus">
          <i class="el-icon-plus" />
          <div class="mall-uploader__plus-text">上传</div>
        </div>
      </el-upload>
    </div>

    <!-- Always-visible helper text -->
    <div class="mall-uploader__hint">
      建议尺寸
      <span class="mall-uploader__hint-em">{{ recommendedLabel }}</span>
      ，最低
      <span class="mall-uploader__hint-em">{{ minLabel }}</span>
      ，体积
      <span class="mall-uploader__hint-em">≤{{ maxSizeKb }}KB</span>
      ，格式
      <span class="mall-uploader__hint-em">{{ acceptLabel }}</span>
      <span v-if="multiple">，最多 {{ maxCount }} 张（首张为封面）</span>
    </div>

    <el-dialog
      :visible.sync="previewVisible"
      width="640px"
      custom-class="mall-uploader__dialog"
      :append-to-body="true"
    >
      <img :src="previewUrl" style="display: block; max-width: 100%;">
    </el-dialog>
  </div>
</template>

<script>
import Sortable from 'sortablejs'
import baseSetting from '@/settings'
import { getToken } from '@/utils/auth'

export default {
  name: 'MallImageUploader',
  props: {
    // v-model binding: string for single, array of strings for multiple
    value: {
      type: [String, Array],
      default: () => ''
    },
    // Enables multi-image mode (with drag-to-reorder and cover badge)
    multiple: {
      type: Boolean,
      default: false
    },
    maxCount: {
      type: Number,
      default: 9
    },
    // Minimum resolution [w, h] - below this blocks upload
    minResolution: {
      type: Array,
      default: () => [600, 600]
    },
    // Recommended resolution [w, h] - below this warns (non-blocking)
    recommendedResolution: {
      type: Array,
      default: () => [1080, 1080]
    },
    maxSizeKb: {
      type: Number,
      default: 2048
    },
    accept: {
      type: Array,
      default: () => ['jpg', 'jpeg', 'png', 'webp']
    },
    // Switch to PHP mall backend upload when backend impl ready (S3+)
    uploadWithMall: {
      type: Boolean,
      default: false
    },
    // Tag for OSS path + metadata (e.g., 'product_cover', 'category_icon')
    usage: {
      type: String,
      default: 'mall'
    }
  },
  data() {
    return {
      innerList: [],
      previewVisible: false,
      previewUrl: '',
      sortable: null
    }
  },
  computed: {
    uploadAction() {
      if (this.uploadWithMall) {
        return baseSetting.mrzzUrl + 'mall.admin.image/upload'
      }
      return baseSetting.baseUrl + 'core/sys/upload'
    },
    uploadHeaders() {
      if (this.uploadWithMall) {
        const token = document.cookie.replace(
          /(?:(?:^|.*;\s*)Mrzz-Token\s*=\s*([^;]*).*$)|^.*$/,
          '$1'
        )
        return { Token: token }
      }
      return { Authorization: 'Bearer ' + getToken() }
    },
    canUploadMore() {
      if (!this.multiple) return this.innerList.length === 0
      return this.innerList.length < this.maxCount
    },
    recommendedLabel() {
      return `${this.recommendedResolution[0]}×${this.recommendedResolution[1]}`
    },
    minLabel() {
      return `${this.minResolution[0]}×${this.minResolution[1]}`
    },
    acceptLabel() {
      return this.accept.map((x) => x.toLowerCase()).join(' / ')
    }
  },
  watch: {
    value: {
      handler(val) {
        this.syncFromValue(val)
      },
      immediate: true
    }
  },
  mounted() {
    if (this.multiple) this.initSortable()
  },
  beforeDestroy() {
    if (this.sortable) this.sortable.destroy()
  },
  methods: {
    syncFromValue(val) {
      if (!val) {
        this.innerList = []
        return
      }
      if (this.multiple) {
        const arr = Array.isArray(val) ? val : []
        this.innerList = arr.filter(Boolean).map((url) => ({ url, meta: '' }))
      } else {
        this.innerList = typeof val === 'string' && val ? [{ url: val, meta: '' }] : []
      }
    },
    emitChange() {
      if (this.multiple) {
        this.$emit('input', this.innerList.map((x) => x.url))
      } else {
        this.$emit('input', this.innerList[0] ? this.innerList[0].url : '')
      }
      this.$emit('change', this.innerList.map((x) => x.url))
    },
    initSortable() {
      this.$nextTick(() => {
        const grid = this.$el.querySelector('.mall-uploader__grid')
        if (!grid) return
        this.sortable = Sortable.create(grid, {
          animation: 180,
          draggable: '.mall-uploader__item',
          filter: '.mall-uploader__upload',
          onEnd: (evt) => {
            const moved = this.innerList.splice(evt.oldIndex, 1)[0]
            this.innerList.splice(evt.newIndex, 0, moved)
            this.emitChange()
          }
        })
      })
    },
    async beforeUpload(file) {
      // Format
      const lowerName = (file.name || '').toLowerCase()
      const extOk = this.accept.some((ext) => lowerName.endsWith('.' + ext.toLowerCase()))
      if (!extOk) {
        this.$message.error(`格式需为 ${this.acceptLabel}`)
        return false
      }
      // Size
      const sizeKb = file.size / 1024
      if (sizeKb > this.maxSizeKb) {
        this.$message.error(`图片超过 ${this.maxSizeKb}KB (实际 ${Math.round(sizeKb)}KB)`)
        return false
      }
      // Resolution (client-side)
      try {
        const { w, h } = await this.readImageDimensions(file)
        if (w < this.minResolution[0] || h < this.minResolution[1]) {
          this.$message.error(
            `分辨率过低，需至少 ${this.minLabel}（实测 ${w}×${h}）`
          )
          return false
        }
        if (w < this.recommendedResolution[0] || h < this.recommendedResolution[1]) {
          // Non-blocking warning
          this.$message.warning(
            `建议使用 ${this.recommendedLabel} 及以上分辨率（实测 ${w}×${h}，已允许上传）`
          )
        }
        // Stash dimensions on the File so success handler can read
        file.__dimensions = { w, h }
        file.__sizeKb = Math.round(sizeKb)
      } catch (err) {
        this.$message.error('无法读取图片信息，请更换文件')
        return false
      }
      return true
    },
    readImageDimensions(file) {
      return new Promise((resolve, reject) => {
        const img = new Image()
        const url = URL.createObjectURL(file)
        img.onload = () => {
          resolve({ w: img.naturalWidth, h: img.naturalHeight })
          URL.revokeObjectURL(url)
        }
        img.onerror = () => {
          reject(new Error('image load failed'))
          URL.revokeObjectURL(url)
        }
        img.src = url
      })
    },
    onUploadSuccess(res, file) {
      // Two possible response shapes we accept:
      //   1. Java core/sys/upload: { err: 0, data: 'https://...' }
      //   2. PHP mall.admin.image/upload: { code: 1, data: { url: 'https://...' } }
      let url = ''
      if (res && res.err === 0 && typeof res.data === 'string') {
        url = res.data
      } else if (res && res.code === 1 && res.data && res.data.url) {
        url = res.data.url
      } else {
        this.$message.error((res && res.msg) || '上传失败')
        return
      }
      const dims = file && file.__dimensions
      const sizeKb = file && file.__sizeKb
      const meta = dims ? `${dims.w}×${dims.h}${sizeKb ? ' · ' + sizeKb + 'KB' : ''}` : ''
      if (this.multiple) {
        this.innerList.push({ url, meta })
      } else {
        this.innerList = [{ url, meta }]
      }
      this.emitChange()
      this.$message.success('上传成功')
    },
    onUploadError() {
      this.$message.error('上传失败，请重试')
    },
    handleRemove(idx) {
      this.innerList.splice(idx, 1)
      this.emitChange()
    },
    handlePreview(url) {
      this.previewUrl = url
      this.previewVisible = true
    }
  }
}
</script>

<style lang="scss" scoped>
.mall-uploader {
  .mall-uploader__grid {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .mall-uploader__item,
  .mall-uploader__plus {
    width: 104px;
    height: 104px;
    border-radius: 6px;
    position: relative;
    overflow: hidden;
  }
  .mall-uploader__item {
    border: 1px solid #ebeef5;
    background-color: #fafafa;
    cursor: move;
    &:hover .mall-uploader__mask {
      opacity: 1;
    }
  }
  .mall-uploader__thumb {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .mall-uploader__mask {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    opacity: 0;
    transition: opacity 160ms ease-out;
  }
  .mall-uploader__icon {
    font-size: 18px;
    cursor: pointer;
    &:hover {
      transform: scale(1.12);
    }
  }
  .mall-uploader__meta {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.6);
    color: #fff;
    font-size: 11px;
    line-height: 1.4;
    padding: 2px 4px;
    text-align: center;
  }
  .mall-uploader__badge {
    position: absolute;
    top: 4px;
    left: 4px;
    background: #e6b980;
    color: #fff;
    font-size: 11px;
    line-height: 1;
    padding: 2px 6px;
    border-radius: 3px;
  }
  .mall-uploader__upload {
    ::v-deep .el-upload {
      display: block;
    }
  }
  .mall-uploader__plus {
    border: 1px dashed #c0c4cc;
    color: #8c939d;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: border-color 140ms ease-out, color 140ms ease-out;
    &:hover {
      border-color: #409eff;
      color: #409eff;
    }
    i {
      font-size: 24px;
      margin-bottom: 4px;
    }
    .mall-uploader__plus-text {
      font-size: 12px;
    }
  }
  .mall-uploader__hint {
    margin-top: 8px;
    font-size: 12px;
    color: #909399;
    line-height: 1.6;
  }
  .mall-uploader__hint-em {
    color: #606266;
    font-weight: 500;
  }
}

.mall-uploader--single {
  .mall-uploader__item {
    cursor: default;
  }
}
</style>
