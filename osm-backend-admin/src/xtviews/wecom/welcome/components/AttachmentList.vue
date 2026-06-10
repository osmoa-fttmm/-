<template>
  <div class="attachment-list">
    <div v-for="(att, idx) in localList" :key="att.attachment_id" class="att-item">
      <div class="att-header">
        <span class="att-type-tag">{{ msgtypeLabel(att.msgtype) }}</span>
        <el-button size="mini" type="text" icon="el-icon-close" @click="remove(idx)">删除</el-button>
      </div>

      <!-- image -->
      <template v-if="att.msgtype === 'image'">
        <el-upload
          :action="uploadAction"
          :headers="uploadHeaders"
          :show-file-list="false"
          :on-success="function(res) { onUploadSuccess(idx, 'image', res) }"
          :on-error="onUploadError"
          :before-upload="beforeImageUpload"
          accept="image/*"
        >
          <img v-if="att.image && att.image.oss_url" :src="att.image.oss_url" class="thumb">
          <div v-else class="upload-trigger">
            <i class="el-icon-plus" />
            <span>点击上传</span>
          </div>
        </el-upload>
      </template>

      <!-- link -->
      <template v-else-if="att.msgtype === 'link'">
        <el-input
          v-model="att.link.title"
          placeholder="标题（必填，≤128 字节）"
          size="small"
          maxlength="128"
          show-word-limit
          style="margin-bottom: 6px;"
          @input="emitChange"
        />
        <el-input
          v-model="att.link.url"
          placeholder="链接 URL（必填）"
          size="small"
          style="margin-bottom: 6px;"
          @input="emitChange"
        />
        <el-input
          v-model="att.link.desc"
          placeholder="描述（可选，≤512 字节）"
          size="small"
          maxlength="512"
          show-word-limit
          style="margin-bottom: 6px;"
          @input="emitChange"
        />
        <el-input
          v-model="att.link.picurl"
          placeholder="封面图 URL（可选）"
          size="small"
          @input="emitChange"
        />
      </template>

      <!-- miniprogram -->
      <template v-else-if="att.msgtype === 'miniprogram'">
        <el-input
          v-model="att.miniprogram.title"
          placeholder="标题（必填，≤64 字节）"
          size="small"
          maxlength="64"
          show-word-limit
          style="margin-bottom: 6px;"
          @input="emitChange"
        />
        <el-input
          v-model="att.miniprogram.appid"
          placeholder="小程序 appid（必填）"
          size="small"
          style="margin-bottom: 6px;"
          @input="emitChange"
        />
        <el-input
          v-model="att.miniprogram.page"
          placeholder="页面路径 /pages/xxx（必填）"
          size="small"
          style="margin-bottom: 6px;"
          @input="emitChange"
        />
        <el-upload
          :action="uploadAction"
          :headers="uploadHeaders"
          :show-file-list="false"
          :on-success="function(res) { onUploadSuccess(idx, 'miniprogram', res) }"
          :on-error="onUploadError"
          :before-upload="beforeImageUpload"
          accept="image/*"
        >
          <img v-if="att.miniprogram.pic_oss_url" :src="att.miniprogram.pic_oss_url" class="thumb">
          <div v-else class="upload-trigger">
            <i class="el-icon-plus" />
            <span>封面图（必填，建议 520×416）</span>
          </div>
        </el-upload>
      </template>

      <!-- video / file -->
      <template v-else-if="att.msgtype === 'video' || att.msgtype === 'file'">
        <el-upload
          :action="uploadAction"
          :headers="uploadHeaders"
          :show-file-list="false"
          :on-success="function(res) { onUploadSuccess(idx, att.msgtype, res) }"
          :on-error="onUploadError"
          :before-upload="function(f) { return beforeMediaUpload(f, att.msgtype) }"
          :accept="att.msgtype === 'video' ? 'video/*' : '*/*'"
        >
          <span v-if="att[att.msgtype] && att[att.msgtype].oss_url" class="file-name">
            已上传：{{ att[att.msgtype].oss_url.split('/').pop() }}
          </span>
          <el-button v-else size="small" plain>
            + 选择{{ att.msgtype === 'video' ? '视频' : '文件' }}
          </el-button>
        </el-upload>
      </template>
    </div>

    <el-dropdown :disabled="localList.length >= 9" @command="addAttachment">
      <el-button size="small" icon="el-icon-plus" :disabled="localList.length >= 9">
        添加附件 ({{ localList.length }}/9)
      </el-button>
      <el-dropdown-menu slot="dropdown">
        <el-dropdown-item command="image">图片</el-dropdown-item>
        <el-dropdown-item command="video">视频</el-dropdown-item>
        <el-dropdown-item command="file">文件</el-dropdown-item>
        <el-dropdown-item command="link">链接</el-dropdown-item>
        <el-dropdown-item command="miniprogram">小程序</el-dropdown-item>
      </el-dropdown-menu>
    </el-dropdown>
  </div>
</template>

<script>
import baseSetting from '@/settings'
import { getToken } from '@/utils/auth'

export default {
  name: 'AttachmentList',
  props: {
    attachments: { type: Array, default: () => [] }
  },
  data() {
    return {
      localList: this.attachments.map(function(a) { return JSON.parse(JSON.stringify(a)) })
    }
  },
  computed: {
    uploadAction() {
      // 复用既有 Java core/sys/upload 端点，响应格式: { err: 0, data: 'https://...' }
      return (baseSetting.baseUrl || '') + 'core/sys/upload'
    },
    uploadHeaders() {
      const token = getToken()
      return token ? { Authorization: 'Bearer ' + token } : {}
    }
  },
  watch: {
    attachments: {
      deep: true,
      handler(v) {
        this.localList = v.map(function(a) { return JSON.parse(JSON.stringify(a)) })
      }
    }
  },
  methods: {
    addAttachment(msgtype) {
      const id = 'att_' + Date.now() + '_' + Math.floor(Math.random() * 10000)
      const skeletons = {
        image: { image: { oss_url: '' }},
        video: { video: { oss_url: '' }},
        file: { file: { oss_url: '' }},
        link: { link: { title: '', url: '', desc: '', picurl: '' }},
        miniprogram: { miniprogram: { title: '', appid: '', page: '', pic_oss_url: '' }}
      }
      const item = Object.assign({ attachment_id: id, msgtype: msgtype }, skeletons[msgtype])
      this.localList.push(item)
      this.emitChange()
    },
    remove(idx) {
      this.localList.splice(idx, 1)
      this.emitChange()
    },
    onUploadSuccess(idx, msgtype, res) {
      // Java core/sys/upload: { err: 0, data: 'https://...' }  (data is a string URL)
      // Fallback: { code: 1, data: { url: '...' } } (PHP style)
      let url = ''
      if (res && res.err === 0 && typeof res.data === 'string') {
        url = res.data
      } else if (res && res.code === 1 && res.data && res.data.url) {
        url = res.data.url
      } else if (res && typeof res.data === 'string') {
        url = res.data
      }
      if (!url) {
        this.$message.error('上传成功但响应缺 url 字段，请联系运维确认 endpoint 返回格式')
        console.warn('[AttachmentList] upload resp missing url:', res)
        return
      }
      if (msgtype === 'miniprogram') {
        this.localList[idx].miniprogram.pic_oss_url = url
      } else {
        this.localList[idx][msgtype] = { oss_url: url }
      }
      this.emitChange()
    },
    onUploadError(err) {
      this.$message.error('上传失败：' + ((err && err.message) || '未知错误'))
    },
    beforeImageUpload(file) {
      const maxKB = 2048
      if (file.size > maxKB * 1024) {
        this.$message.error('图片体积超限（' + maxKB + 'KB）')
        return false
      }
      return true
    },
    beforeMediaUpload(file, type) {
      const limits = { video: 10, file: 20 }
      const maxBytes = limits[type] * 1024 * 1024
      if (file.size > maxBytes) {
        this.$message.error((type === 'video' ? '视频' : '文件') + '体积超过企微限制（' + limits[type] + 'MB）')
        return false
      }
      return true
    },
    msgtypeLabel(t) {
      const labels = { image: '图片', video: '视频', file: '文件', link: '链接', miniprogram: '小程序' }
      return labels[t] || t
    },
    emitChange() {
      this.$emit('change', JSON.parse(JSON.stringify(this.localList)))
    }
  }
}
</script>

<style scoped>
.attachment-list {
  margin-top: 16px;
}
.att-item {
  border: 1px solid #ebeef5;
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 10px;
  background: #fff;
}
.att-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.att-type-tag {
  font-size: 13px;
  color: #606266;
  font-weight: 500;
}
.thumb {
  width: 100px;
  height: 100px;
  object-fit: cover;
  border-radius: 4px;
  cursor: pointer;
}
.upload-trigger {
  width: 100px;
  height: 100px;
  border: 1px dashed #c0c4cc;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #909399;
  font-size: 12px;
  cursor: pointer;
}
.upload-trigger i {
  font-size: 22px;
  margin-bottom: 4px;
}
.file-name {
  font-size: 13px;
  color: #606266;
}
</style>
