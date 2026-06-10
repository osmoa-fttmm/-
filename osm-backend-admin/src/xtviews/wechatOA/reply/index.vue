<template>
  <div class="wechatoa-reply">
    <div class="title">自动回复</div>

    <el-card>
      <el-tabs v-model="activeTab" :before-leave="beforeLeaveTab" @tab-click="handleTabChange">
        <!-- ====== Tab 1: 关注回复 ====== -->
        <el-tab-pane label="关注回复" name="subscribe">
          <div class="tab-content" v-loading="subscribeLoading">
            <div class="tab-desc">用户关注公众号时自动发送的欢迎消息</div>
            <el-form
              ref="subscribeForm"
              :model="subscribeForm"
              label-width="80px"
              size="small"
              class="reply-form"
            >
              <el-form-item label="回复内容">
                <el-input
                  v-model="subscribeForm.reply_content"
                  type="textarea"
                  :rows="5"
                  placeholder="请输入关注时的欢迎语"
                  maxlength="600"
                  show-word-limit
                  style="max-width: 600px"
                />
              </el-form-item>
              <el-form-item label="启用状态">
                <el-switch
                  v-model="subscribeForm.status"
                  :active-value="1"
                  :inactive-value="0"
                  active-text="启用"
                  inactive-text="停用"
                />
              </el-form-item>
              <el-form-item>
                <el-button
                  type="primary"
                  :loading="subscribeSaving"
                  @click="saveSubscribeReply"
                >
                  保存
                </el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>

        <!-- ====== Tab 2: 关键词回复 ====== -->
        <el-tab-pane label="关键词回复" name="keyword">
          <div class="tab-content" v-loading="keywordLoading">
            <div class="tab-header">
              <div class="tab-desc">根据用户发送的关键词自动回复对应内容</div>
              <el-button
                type="primary"
                size="small"
                icon="el-icon-plus"
                @click="openKeywordDialog(null)"
              >
                添加规则
              </el-button>
            </div>
            <!-- NOTE: :header-cell-style uses inline style — cannot use SCSS tokens in JS object binding -->
            <el-table
              :data="keywordList"
              border
              size="small"
              style="width: 100%"
              :header-cell-style="{ background: '#FAFAFA', color: '#606266', fontWeight: 600 }"
            >
              <el-table-column label="规则名称" prop="name" min-width="120" />
              <el-table-column label="关键词" prop="keyword" width="120" />
              <el-table-column label="匹配方式" width="100" align="center">
                <template slot-scope="{ row }">
                  <el-tag size="mini" :type="row.match_mode === 'full' ? '' : 'warning'" effect="plain">
                    {{ row.match_mode === 'full' ? '全匹配' : '模糊' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="回复内容" prop="reply_content" min-width="200" show-overflow-tooltip />
              <el-table-column label="状态" width="90" align="center">
                <template slot-scope="{ row }">
                  <el-switch
                    :value="row.status"
                    :active-value="1"
                    :inactive-value="0"
                    @change="(val) => handleToggleReply(row, val)"
                  />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="140" align="center">
                <template slot-scope="{ row }">
                  <el-button type="text" size="mini" @click="openKeywordDialog(row)">编辑</el-button>
                  <el-button type="text" size="mini" class="delete-text-btn" @click="handleDeleteReply(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div v-if="keywordList.length === 0 && !keywordLoading" class="empty-inline">
              <i class="el-icon-document" aria-hidden="true"></i>
              <span>暂无关键词回复规则</span>
            </div>
          </div>
        </el-tab-pane>

        <!-- ====== Tab 3: 默认回复 ====== -->
        <el-tab-pane label="默认回复" name="default">
          <div class="tab-content" v-loading="defaultLoading">
            <div class="tab-desc">当用户发送的消息没有匹配到关键词时的默认回复</div>
            <el-form
              ref="defaultForm"
              :model="defaultForm"
              label-width="80px"
              size="small"
              class="reply-form"
            >
              <el-form-item label="回复内容">
                <el-input
                  v-model="defaultForm.reply_content"
                  type="textarea"
                  :rows="5"
                  placeholder="请输入默认回复内容"
                  maxlength="600"
                  show-word-limit
                  style="max-width: 600px"
                />
              </el-form-item>
              <el-form-item label="启用状态">
                <el-switch
                  v-model="defaultForm.status"
                  :active-value="1"
                  :inactive-value="0"
                  active-text="启用"
                  inactive-text="停用"
                />
              </el-form-item>
              <el-form-item>
                <el-button
                  type="primary"
                  :loading="defaultSaving"
                  @click="saveDefaultReply"
                >
                  保存
                </el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 关键词回复 弹窗 -->
    <el-dialog
      :visible.sync="keywordDialogVisible"
      :title="keywordDialogForm.id ? '编辑关键词回复' : '添加关键词回复'"
      width="560px"
      :close-on-click-modal="false"
      @close="resetKeywordDialog"
    >
      <el-form
        ref="keywordDialogRef"
        :model="keywordDialogForm"
        :rules="keywordDialogRules"
        label-width="80px"
        size="small"
      >
        <el-form-item label="规则名称" prop="name">
          <el-input v-model="keywordDialogForm.name" placeholder="请输入规则名称" />
        </el-form-item>
        <el-form-item label="关键词" prop="keyword">
          <el-input v-model="keywordDialogForm.keyword" placeholder="请输入触发关键词" />
        </el-form-item>
        <el-form-item label="匹配方式" prop="match_mode">
          <el-radio-group v-model="keywordDialogForm.match_mode">
            <el-radio label="full">全匹配</el-radio>
            <el-radio label="fuzzy">模糊匹配</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="回复类型">
          <el-input value="文本" disabled style="width: 100px" />
        </el-form-item>
        <el-form-item label="回复内容" prop="reply_content">
          <el-input
            v-model="keywordDialogForm.reply_content"
            type="textarea"
            :rows="4"
            placeholder="请输入回复内容"
            maxlength="600"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="keywordDialogVisible = false">取 消</el-button>
        <el-button
          size="mini"
          type="primary"
          :loading="keywordDialogSaving"
          @click="submitKeywordDialog"
        >
          确 定
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

export default {
  name: 'wechatOA_reply_index',
  data() {
    return {
      activeTab: 'subscribe',

      // 关注回复
      subscribeLoading: false,
      subscribeSaving: false,
      subscribeForm: {
        id: null,
        type: 'subscribe',
        name: '关注欢迎语',
        reply_type: 'text',
        reply_content: '',
        status: 1
      },

      // 关键词回复
      keywordLoading: false,
      keywordList: [],

      // 关键词弹窗
      keywordDialogVisible: false,
      keywordDialogSaving: false,
      keywordDialogForm: {
        id: null,
        type: 'keyword',
        name: '',
        keyword: '',
        match_mode: 'full',
        reply_type: 'text',
        reply_content: ''
      },
      keywordDialogRules: {
        name: [{ required: true, message: '请输入规则名称', trigger: 'blur' }],
        keyword: [{ required: true, message: '请输入关键词', trigger: 'blur' }],
        match_mode: [{ required: true, message: '请选择匹配方式', trigger: 'change' }],
        reply_content: [{ required: true, message: '请输入回复内容', trigger: 'blur' }]
      },

      // 脏检查快照
      subscribeFormSnapshot: '',
      defaultFormSnapshot: '',

      // 默认回复
      defaultLoading: false,
      defaultSaving: false,
      defaultForm: {
        id: null,
        type: 'default',
        name: '默认回复',
        reply_type: 'text',
        reply_content: '',
        status: 1
      }
    }
  },
  created() {
    this.loadSubscribeReply()
  },
  methods: {
    handleTabChange(tab) {
      if (tab.name === 'subscribe') {
        this.loadSubscribeReply()
      } else if (tab.name === 'keyword') {
        this.loadKeywordList()
      } else if (tab.name === 'default') {
        this.loadDefaultReply()
      }
    },

    // ====== 关注回复 ======
    loadSubscribeReply() {
      this.subscribeLoading = true
      mrzzapi._z.wechatOA.getReplyList({ type: 'subscribe' }).then(res => {
        if (res.code === 200) {
          const list = res.data || []
          if (list.length > 0) {
            const item = list[0]
            this.subscribeForm.id = item.id
            this.subscribeForm.reply_content = item.reply_content || ''
            this.subscribeForm.status = item.status
          } else {
            this.subscribeForm.id = null
            this.subscribeForm.reply_content = ''
            this.subscribeForm.status = 1
          }
          // 保存快照用于脏检查
          this.subscribeFormSnapshot = JSON.stringify(this.subscribeForm)
        }
      }).catch(() => {
        this.$message.error('获取关注回复失败')
      }).finally(() => {
        this.subscribeLoading = false
      })
    },

    saveSubscribeReply() {
      this.subscribeSaving = true
      const params = {
        type: 'subscribe',
        name: '关注欢迎语',
        keyword: '',
        match_mode: 'full',
        reply_type: 'text',
        reply_content: this.subscribeForm.reply_content,
        status: this.subscribeForm.status
      }
      if (this.subscribeForm.id) {
        params.id = this.subscribeForm.id
      }
      mrzzapi._z.wechatOA.saveReply(params).then(res => {
        if (res.code === 200) {
          this.$message.success('保存成功')
          if (res.data && res.data.id) {
            this.subscribeForm.id = res.data.id
          }
          // 更新快照
          this.subscribeFormSnapshot = JSON.stringify(this.subscribeForm)
        } else {
          this.$message.error(res.msg || '保存失败')
        }
      }).catch(() => {
        this.$message.error('保存失败')
      }).finally(() => {
        this.subscribeSaving = false
      })
    },

    // ====== 关键词回复 ======
    loadKeywordList() {
      this.keywordLoading = true
      mrzzapi._z.wechatOA.getReplyList({ type: 'keyword' }).then(res => {
        if (res.code === 200) {
          this.keywordList = res.data || []
        }
      }).catch(() => {
        this.$message.error('获取关键词回复列表失败')
      }).finally(() => {
        this.keywordLoading = false
      })
    },

    openKeywordDialog(row) {
      if (row) {
        // 编辑
        this.keywordDialogForm = {
          id: row.id,
          type: 'keyword',
          name: row.name,
          keyword: row.keyword,
          match_mode: row.match_mode,
          reply_type: 'text',
          reply_content: row.reply_content
        }
      } else {
        // 新增
        this.keywordDialogForm = {
          id: null,
          type: 'keyword',
          name: '',
          keyword: '',
          match_mode: 'full',
          reply_type: 'text',
          reply_content: ''
        }
      }
      this.keywordDialogVisible = true
    },

    submitKeywordDialog() {
      this.$refs.keywordDialogRef.validate(valid => {
        if (!valid) return
        this.keywordDialogSaving = true
        const params = { ...this.keywordDialogForm }
        if (!params.id) {
          delete params.id
        }
        mrzzapi._z.wechatOA.saveReply(params).then(res => {
          if (res.code === 200) {
            this.$message.success('保存成功')
            this.keywordDialogVisible = false
            this.loadKeywordList()
          } else {
            this.$message.error(res.msg || '保存失败')
          }
        }).catch(() => {
          this.$message.error('保存失败')
        }).finally(() => {
          this.keywordDialogSaving = false
        })
      })
    },

    resetKeywordDialog() {
      if (this.$refs.keywordDialogRef) {
        this.$refs.keywordDialogRef.resetFields()
      }
    },

    handleToggleReply(row, val) {
      mrzzapi._z.wechatOA.toggleReply({ id: row.id, status: val }).then(res => {
        if (res.code === 200) {
          row.status = val
          this.$message.success(val === 1 ? '已启用' : '已停用')
        } else {
          this.$message.error(res.msg || '操作失败')
        }
      }).catch(() => {
        this.$message.error('操作失败')
      })
    },

    handleDeleteReply(row) {
      this.$confirm(`确定删除规则"${row.name}"吗？`, '确认删除', {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        mrzzapi._z.wechatOA.deleteReply({ id: row.id }).then(res => {
          if (res.code === 200) {
            this.$message.success('删除成功')
            this.loadKeywordList()
          } else {
            this.$message.error(res.msg || '删除失败')
          }
        }).catch(() => {
          this.$message.error('删除失败')
        })
      }).catch(() => {})
    },

    // ====== 默认回复 ======
    loadDefaultReply() {
      this.defaultLoading = true
      mrzzapi._z.wechatOA.getReplyList({ type: 'default' }).then(res => {
        if (res.code === 200) {
          const list = res.data || []
          if (list.length > 0) {
            const item = list[0]
            this.defaultForm.id = item.id
            this.defaultForm.reply_content = item.reply_content || ''
            this.defaultForm.status = item.status
          } else {
            this.defaultForm.id = null
            this.defaultForm.reply_content = ''
            this.defaultForm.status = 1
          }
          // 保存快照用于脏检查
          this.defaultFormSnapshot = JSON.stringify(this.defaultForm)
        }
      }).catch(() => {
        this.$message.error('获取默认回复失败')
      }).finally(() => {
        this.defaultLoading = false
      })
    },

    saveDefaultReply() {
      this.defaultSaving = true
      const params = {
        type: 'default',
        name: '默认回复',
        keyword: '',
        match_mode: 'full',
        reply_type: 'text',
        reply_content: this.defaultForm.reply_content,
        status: this.defaultForm.status
      }
      if (this.defaultForm.id) {
        params.id = this.defaultForm.id
      }
      mrzzapi._z.wechatOA.saveReply(params).then(res => {
        if (res.code === 200) {
          this.$message.success('保存成功')
          if (res.data && res.data.id) {
            this.defaultForm.id = res.data.id
          }
          // 更新快照
          this.defaultFormSnapshot = JSON.stringify(this.defaultForm)
        } else {
          this.$message.error(res.msg || '保存失败')
        }
      }).catch(() => {
        this.$message.error('保存失败')
      }).finally(() => {
        this.defaultSaving = false
      })
    },

    // ====== Tab 切换脏检查（FM1）======
    beforeLeaveTab(activeName, oldActiveName) {
      // 关键词 tab 是列表形式，不需要脏检查
      let isDirty = false
      if (oldActiveName === 'subscribe') {
        isDirty = JSON.stringify(this.subscribeForm) !== this.subscribeFormSnapshot
      } else if (oldActiveName === 'default') {
        isDirty = JSON.stringify(this.defaultForm) !== this.defaultFormSnapshot
      }
      if (isDirty) {
        return this.$confirm('当前修改尚未保存，切换后将丢失修改，是否继续？', '提示', {
          confirmButtonText: '继续切换',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => true).catch(() => false)
      }
      return true
    }
  }
}
</script>

<style lang="scss" scoped>
@import "~@/styles/variables.scss";

.wechatoa-reply {
  padding: 0 14px 20px;

  .title {
    font-weight: 600;
    font-size: 18px;
    color: $slate-800;
    margin-bottom: 16px;
  }

  .tab-content {
    min-height: 300px;
    padding-top: 8px;
    animation: fadeIn var(--anim-duration-fast, 200ms) var(--anim-ease-out, ease);
  }

  .tab-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }

  .tab-desc {
    font-size: 13px;
    color: $slate-500;
    margin-bottom: 16px;
  }

  .tab-header .tab-desc {
    margin-bottom: 0;
  }

  .reply-form {
    max-width: 700px;
  }

  .delete-text-btn {
    color: $color-danger;
    transition: color 0.2s ease;

    &:hover {
      color: #f87171;
    }
  }

  .empty-inline {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 40px 0;
    color: $slate-300;
    font-size: 14px;

    i {
      font-size: 20px;
    }
  }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
