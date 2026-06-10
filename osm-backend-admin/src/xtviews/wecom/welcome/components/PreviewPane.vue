<template>
  <div class="preview-pane">
    <div class="preview-header">实时预览</div>
    <div class="chat-stage">
      <div class="chat-meta">
        <div class="bg-name">客户昵称</div>
        <div class="bg-source">腾讯</div>
        <div class="bg-time">12:00</div>
      </div>

      <div v-if="renderedText" class="msg-bubble">{{ renderedText }}</div>

      <div
        v-for="(att, idx) in attachments"
        :key="att.attachment_id || idx"
        class="msg-attachment"
      >
        <template v-if="att.msgtype === 'image'">
          <img
            v-if="att.image && att.image.oss_url"
            :src="att.image.oss_url"
            class="preview-img"
          >
          <span v-else class="placeholder-text">[图片占位]</span>
        </template>

        <template v-else-if="att.msgtype === 'link'">
          <div class="link-card">
            <div class="link-title">{{ (att.link && att.link.title) || '[链接标题]' }}</div>
            <div class="link-desc">{{ (att.link && att.link.desc) || '' }}</div>
            <img
              v-if="att.link && att.link.picurl"
              :src="att.link.picurl"
              class="link-pic"
            >
          </div>
        </template>

        <template v-else-if="att.msgtype === 'miniprogram'">
          <div class="mp-card">
            <div class="mp-header">
              <i class="el-icon-mobile-phone" />
              <span class="mp-title">{{ (att.miniprogram && att.miniprogram.title) || '[小程序标题]' }}</span>
            </div>
            <img
              v-if="att.miniprogram && att.miniprogram.pic_oss_url"
              :src="att.miniprogram.pic_oss_url"
              class="mp-pic"
            >
          </div>
        </template>

        <template v-else-if="att.msgtype === 'video'">
          <div class="media-card">[视频] {{ (att.video && att.video.oss_url) ? '已上传' : '占位' }}</div>
        </template>

        <template v-else-if="att.msgtype === 'file'">
          <div class="media-card">
            [文件] {{ (att.file && att.file.oss_url) ? att.file.oss_url.split('/').pop() : '占位' }}
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PreviewPane',
  props: {
    text: { type: String, default: '' },
    attachments: { type: Array, default: () => [] }
  },
  computed: {
    renderedText() {
      if (!this.text) return ''
      return this.text.replace(/%NICKNAME%/g, '客户昵称')
    }
  }
}
</script>

<style scoped>
.preview-pane {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 16px;
  min-height: 480px;
}
.preview-header {
  font-size: 13px;
  color: #909399;
  margin-bottom: 12px;
}
.chat-stage {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  width: 375px;
  max-height: 812px;
  min-height: 420px;
  margin: 0 auto;
  box-sizing: border-box;
}
.chat-meta {
  text-align: center;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
  margin-bottom: 16px;
}
.bg-name {
  font-size: 14px;
  font-weight: 600;
}
.bg-source,
.bg-time {
  font-size: 12px;
  color: #909399;
}
.msg-bubble {
  background: #fff;
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  white-space: pre-wrap;
  word-wrap: break-word;
  margin-bottom: 12px;
  max-width: 80%;
}
.msg-attachment {
  background: #fff;
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  margin-bottom: 12px;
  max-width: 80%;
}
.placeholder-text {
  font-size: 13px;
  color: #c0c4cc;
}
.preview-img {
  max-width: 100%;
  max-height: 200px;
  border-radius: 4px;
}
.link-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.link-title {
  font-weight: 600;
  font-size: 14px;
}
.link-desc {
  font-size: 12px;
  color: #606266;
}
.link-pic {
  max-width: 80px;
  border-radius: 4px;
  margin-top: 6px;
}
.mp-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.mp-header {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
}
.mp-title {
  font-weight: 500;
}
.mp-pic {
  max-width: 100%;
  max-height: 160px;
  border-radius: 4px;
}
.media-card {
  font-size: 13px;
  color: #606266;
}
</style>
