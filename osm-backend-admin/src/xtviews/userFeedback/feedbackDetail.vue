/**
  反馈详情
 */
<template>
  <div class="userDetail_main">
    <el-drawer
      :visible.sync="feedbackDetailDialog"
      direction="rtl"
      size="30%"
    >
      <div slot="title" class="drawer_title flex_alc">
        <span>反馈详情</span>
      </div>
      <div class="container">
        <el-row>
          <el-col :span="6">反馈用户</el-col>
          <el-col :span="18" class="row_r">
            <img v-if="feedbackData.head_image" loading="lazy" :src="feedbackData.head_image" alt="">
            <div>
              {{ feedbackData.nick_name || '-' }}
            </div>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="6">OpenID</el-col>
          <el-col :span="18" class="row_r"><div class="openid-text">{{ feedbackData.openid || '-' }}</div></el-col>
        </el-row>
        <el-row>
          <el-col :span="6">手机号</el-col>
          <el-col :span="18" class="row_r"><div>{{ feedbackData.phone || '-' }}</div></el-col>
        </el-row>
        <el-row>
          <el-col :span="6">角色</el-col>
          <el-col :span="18" class="row_r">
            <el-tag v-if="feedbackData.shopping_guide_name" size="mini" :type="feedbackData.shopping_guide_name === 'BA' ? 'warning' : ''">
              {{ feedbackData.shopping_guide_name }}
            </el-tag>
            <div v-else>-</div>
          </el-col>
        </el-row>
        <el-row v-if="feedbackData.offline_member_name || feedbackData.offline_level_name">
          <el-col :span="6">POS会员</el-col>
          <el-col :span="18" class="row_r">
            <div>
              <span>{{ feedbackData.offline_member_name || '' }}</span>
              <el-tag v-if="feedbackData.offline_level_name" size="mini" :style="levelStyle" style="margin-left: 6px;">
                {{ feedbackData.offline_level_name }}
              </el-tag>
            </div>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="6">反馈类型</el-col>
          <el-col :span="18" class="row_r"><div>{{ feedbackData.type }}</div></el-col>
        </el-row>
        <el-row>
          <el-col :span="6">反馈详情</el-col>
          <el-col :span="18" class="row_r"><div>{{ feedbackData.content }}</div></el-col>
        </el-row>
        <el-row v-if="imageList.length > 0">
          <el-col :span="6">反馈图片</el-col>
          <el-col :span="18" class="row_r">
            <div class="image_list">
              <el-image
                v-for="(img, index) in imageList"
                :key="index"
                :src="img"
                :preview-src-list="imageList"
                fit="cover"
                class="feedback_image"
              />
            </div>
          </el-col>
        </el-row>

        <!-- 时间线 -->
        <div class="timeline-section">
          <div class="timeline-title">处理时间线</div>
          <el-timeline>
            <el-timeline-item
              :timestamp="feedbackData.create_at"
              placement="top"
              color="#409EFF"
              icon="el-icon-edit-outline"
              size="large"
            >
              <div class="timeline-card">
                <div class="timeline-label">用户提交反馈</div>
                <el-tag size="mini">{{ feedbackData.type }}</el-tag>
              </div>
            </el-timeline-item>
            <!-- 回复记录（多条） -->
            <el-timeline-item
              v-for="(reply, index) in replyList"
              :key="reply.id || index"
              :timestamp="reply.reply_at || '-'"
              placement="top"
              :color="reply.reply_type === 'auto' ? '#E6A23C' : '#67C23A'"
              :icon="reply.reply_type === 'auto' ? 'el-icon-s-promotion' : 'el-icon-chat-dot-round'"
              size="large"
            >
              <div class="timeline-card timeline-card--reply">
                <div class="timeline-label">{{ reply.reply_type === 'auto' ? '自动回复' : '人工回复' }}</div>
                <el-tag size="mini" :type="reply.reply_type === 'auto' ? 'warning' : 'success'">
                  {{ reply.reply_type === 'auto' ? '自动回复' : '人工回复' }}
                </el-tag>
                <div v-if="reply.content" class="timeline-reply-content">{{ reply.content }}</div>
              </div>
            </el-timeline-item>
            <!-- 待回复 -->
            <el-timeline-item
              v-if="feedbackData.answer != '2' && replyList.length === 0"
              timestamp="等待处理中..."
              placement="top"
              color="#E6A23C"
              icon="el-icon-loading"
              size="large"
            >
              <div class="timeline-card">
                <div class="timeline-label">待回复</div>
                <el-tag size="mini" type="info">未回复</el-tag>
              </div>
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script>
import subapi from '@/api/subapi'
import { isJsonObj, formatDateTime } from '@/utils/utils'
export default {
  props: {},
  components: {},
  data() {
    return {
      feedbackData: {},
      id: '',
      feedbackDetailDialog: false,
      themeData: {}
    }
  },
  computed: {
    imageList() {
      if (!this.feedbackData.images) return []
      return this.feedbackData.images.split(',').filter(Boolean)
    },
    replyList() {
      // 优先用 replies 数组（来自 getDetail 接口）
      if (this.feedbackData.replies && this.feedbackData.replies.length > 0) {
        return this.feedbackData.replies
      }
      // 降级：如果没有 replies 但有单条 reply_content，构造一条
      if (this.feedbackData.reply_content) {
        return [{
          id: 'single',
          content: this.feedbackData.reply_content,
          reply_type: this.feedbackData.reply_type || 'manual',
          reply_at: this.feedbackData.reply_at || this.feedbackData.update_at || '-'
        }]
      }
      return []
    },
    levelStyle() {
      const styles = {
        '蚌壳会员': { background: 'linear-gradient(135deg, #F0F0F2, #E4E4E8)', color: '#8A8A92', border: '1px solid rgba(210,210,218,0.4)' },
        '珍珠会员': { background: 'linear-gradient(96deg, #EAE0F1, #DDE2F8 46%, #DAEFFB)', color: '#7A7090', border: '1px solid rgba(210,210,230,0.45)' },
        '金珍珠会员': { background: 'linear-gradient(135deg, #F0E0C0, #E0C898 25%, #EEDCB8 50%, #D4B880)', color: '#7A6430', border: '1px solid rgba(210,180,110,0.35)' },
        '黑珍珠会员': { background: 'linear-gradient(135deg, #1C1A24, #28243A 30%, #201E30 55%, #2E2A44)', color: '#D0CCE0', border: '1px solid rgba(120,110,160,0.2)' }
      }
      return styles[this.feedbackData.offline_level_name] || {}
    }
  },
  created() {},
  methods: {
    openDialog(val) {
      this.feedbackData = val
      this.feedbackDetailDialog = true
      // 调用详情接口获取完整数据（含回复详情字段）
      if (val && val.id) {
        subapi._w.userFeedback.getDetailFeedback({ id: val.id }).then((res) => {
          if (res.code === 200 && res.data) {
            this.feedbackData = res.data
          }
        }).catch(() => {})
      }
    },
    isJsonObj,
    formatDateTime
  }
}
</script>

<style lang="scss" scoped>
.userDetail_main {
  .drawer_title {
    height: 42px;
    span {
      font-size: 16px;
      font-weight: 600;
    }
  }
}
::v-deep .el-drawer {
  .el-drawer__body {
    height: 100%;
  }
  .el-drawer__header {
    margin: 0;
    padding: 10px 20px;
  }
  .el-form-item {
    margin-bottom: 5px;
  }
}
.container {
  font-size: 14px;
  padding: 20px 24px 70px;
  border-top: 1px solid rgba(0, 0, 0, 0.09);
  overflow: auto;
  opacity: 0.85;
  .el-row {
    margin: 12px 0 24px;
  }
  .row_r {
    display: flex;
    > div {
      width: 100%;
      word-break: break-all;
      color: #606266;
    }
    > img {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      margin-right: 10px;
    }
    .image_list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      width: 100%;
      opacity: 1;
    }
    .feedback_image {
      width: 80px;
      height: 80px;
      border-radius: 4px;
      cursor: pointer;
    }
    .openid-text {
      font-size: 12px;
      color: #909399;
      word-break: break-all;
    }
  }
  .timeline-section {
    margin-top: 24px;
    padding-top: 16px;
    border-top: 1px solid #EBEEF5;

    .timeline-title {
      font-size: 14px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 16px;
    }

    .timeline-card {
      display: flex;
      align-items: center;
      gap: 8px;

      .timeline-label {
        font-size: 14px;
        color: #606266;
      }

      &.timeline-card--reply {
        flex-wrap: wrap;
      }

      .timeline-reply-content {
        width: 100%;
        margin-top: 8px;
        padding: 8px 12px;
        background: #f4f4f5;
        border-radius: 4px;
        font-size: 13px;
        color: #606266;
        line-height: 1.6;
        word-break: break-all;
      }
    }
  }
}
</style>
