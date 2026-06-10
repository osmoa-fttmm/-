<template>
  <el-row v-loading="loading" :gutter="24">
    <el-col :span="14">
      <div class="hint">
        由管理员或者业务负责人统一配置，配置后，微信客户将在添加成员为联系人后收到该欢迎语。
      </div>

      <div class="editor-box">
        <el-input
          v-model="local.text_content"
          type="textarea"
          :rows="8"
          maxlength="4000"
          show-word-limit
          placeholder="输入欢迎语文本（点击下方按钮可插入 #客户昵称#）"
        />
        <div class="editor-toolbar">
          <el-button size="mini" type="text" icon="el-icon-user" @click="insertNickname">
            + 插入客户昵称
          </el-button>
        </div>

        <attachment-list :attachments="local.attachments" @change="onAttachmentChange" />
      </div>

      <div class="scope-bar">
        <span>使用范围：全部成员</span>
        <el-tooltip
          content="MVP 版本所有 BA 共用同一欢迎语，BA 维度差异化属于后续扩展项"
          placement="top"
        >
          <i class="el-icon-info" style="color: #909399; margin-left: 4px;" />
        </el-tooltip>
        <el-switch
          v-model="isActiveBool"
          active-text="启用"
          inactive-text="停用"
          style="margin-left: auto;"
        />
      </div>

      <div class="action-bar">
        <el-button type="primary" :loading="loading" @click="onSave">保存</el-button>
        <el-button type="text" @click="onDelete">删除</el-button>
      </div>
    </el-col>

    <el-col :span="10">
      <preview-pane :text="local.text_content" :attachments="local.attachments" />
    </el-col>
  </el-row>
</template>

<script>
import AttachmentList from './AttachmentList.vue'
import PreviewPane from './PreviewPane.vue'

export default {
  name: 'ConfigEditor',
  components: { AttachmentList, PreviewPane },
  props: {
    config: {
      type: Object,
      default: function() {
        return { text_content: '', attachments: [], is_active: 0 }
      }
    },
    loading: { type: Boolean, default: false }
  },
  data() {
    return {
      local: JSON.parse(JSON.stringify(this.config))
    }
  },
  computed: {
    isActiveBool: {
      get() { return Number(this.local.is_active) === 1 },
      set(v) { this.local.is_active = v ? 1 : 0 }
    }
  },
  watch: {
    config: {
      deep: true,
      handler(v) {
        this.local = JSON.parse(JSON.stringify(v))
      }
    }
  },
  methods: {
    insertNickname() {
      this.local.text_content = (this.local.text_content || '') + '%NICKNAME%'
    },
    onAttachmentChange(list) {
      this.local.attachments = list
    },
    onSave() {
      this.$emit('save', {
        text_content: this.local.text_content,
        attachments: this.local.attachments,
        is_active: this.local.is_active
      })
    },
    onDelete() {
      this.$emit('delete')
    }
  }
}
</script>

<style scoped>
.hint {
  color: #909399;
  font-size: 13px;
  margin-bottom: 16px;
}
.editor-box {
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  padding: 16px;
  background: #fff;
}
.editor-toolbar {
  text-align: right;
  padding: 8px 0;
  border-bottom: 1px solid #ebeef5;
}
.scope-bar {
  border: 1px solid #ebeef5;
  border-radius: 4px;
  padding: 12px 16px;
  margin-top: 16px;
  background: #f5f7fa;
  display: flex;
  align-items: center;
  font-size: 13px;
  color: #606266;
}
.action-bar {
  margin-top: 16px;
}
</style>
