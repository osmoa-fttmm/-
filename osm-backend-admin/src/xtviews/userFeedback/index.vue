/**
 * 用户反馈
 */
<template>
  <div class="userTag_main">
    <div class="title">用户反馈</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="用户反馈列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="success" @click="handleExport"
          >导出</el-button
        >
        <span style="font-size: 14px; font-weight: 500; margin-right: 20px; margin-left: 20px;"
          >{{ autoReplyList.name }}
          <el-switch
            v-model="autoReplyList.status"
            active-value="2"
            inactive-value="1"
            @change="changeAutoReply"
          >
          </el-switch>
        </span>
        <el-select
          size="mini"
          v-model="autoReplyList.content_id"
          @change="changeSelect"
        >
          <el-option
            v-for="item in typeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
        <el-button size="mini" type="primary" @click="addAutoReply"
          >新增回复</el-button
        >
        <el-button size="mini" type="primary" @click="openEditReplyDialog"
          >管理回复</el-button
        >
      </template>
    </xt-table-page>
    <!-- 详情 -->
    <FeedbackDetail ref="feedbackRef" />
    <!-- 人工回复 -->
    <el-dialog
      :visible.sync="replyDialog"
      width="600px"
      top="8vh"
      title="人工回复"
      :close-on-click-modal="false"
      @close="closeForm('replyFormRef')"
    >
      <!-- 反馈摘要卡（只读）-->
      <div v-if="replyContext.content" class="feedback-context">
        <div class="feedback-context__header">
          <div class="feedback-context__user">
            <img v-if="replyContext.head_image" :src="replyContext.head_image" class="feedback-context__avatar" />
            <span class="feedback-context__nick">{{ replyContext.nick_name || '-' }}</span>
            <el-tag v-if="replyContext.shopping_guide_name" size="mini" :type="replyContext.shopping_guide_name === 'BA' ? 'warning' : ''">
              {{ replyContext.shopping_guide_name }}
            </el-tag>
          </div>
          <span v-if="replyContext.create_at" class="feedback-context__time">{{ contextCreateAtDisplay }}</span>
        </div>
        <div v-if="replyContext.type" class="feedback-context__type">
          <el-tag size="mini" :type="contextTypeTag">{{ replyContext.type }}</el-tag>
        </div>
        <div class="feedback-context__content">{{ replyContext.content }}</div>
        <div v-if="contextImageList.length" class="feedback-context__images">
          <el-image
            v-for="(img, i) in contextImageList"
            :key="i"
            :src="img"
            :preview-src-list="contextImageList"
            fit="cover"
            class="feedback-context__image"
          />
        </div>
      </div>

      <el-form
        ref="replyFormRef"
        label-position="top"
        label-width="110px"
        :model="replyForm"
        :rules="replyFormRules"
      >
        <el-form-item label="回复内容" prop="content">
          <el-input
            type="textarea"
            rows="6"
            v-model="replyForm.content"
            size="small"
            placeholder="请输入..."
          ></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="replyDialog = false">取 消</el-button>
        <el-button
          size="mini"
          type="primary"
          @click="submitReplyForm"
          :loading="loading"
          >{{ loading ? "提交中 ..." : "确 定" }}</el-button
        >
      </span>
    </el-dialog>
    <!-- 自动回复 -->
    <el-dialog
      :visible.sync="autoReplyDialog"
      width="600px"
      :title="autoReplyTitle"
      @close="closeForm('autoReplyRef')"
    >
      <el-form
        ref="autoReplyRef"
        label-position="top"
        label-width="110px"
        :model="autoReplyForm"
        :rules="autoReplyFormRules"
      >
        <el-form-item label="类型名称" prop="typeName">
          <el-input
            v-model="autoReplyForm.typeName"
            size="small"
            :disabled="isReadonly"
            placeholder="请输入自动回复类型名称"
          ></el-input>
        </el-form-item>
        <el-form-item label="回复内容" prop="content">
          <el-input
            type="textarea"
            rows="6"
            v-model="autoReplyForm.content"
            size="small"
            :disabled="isReadonly"
            placeholder="请输入回复内容"
          ></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="autoReplyDialog = false"
          >取 消</el-button
        >
        <el-button
          v-if="isReadonly"
          :disabled="autoReplyForm.id == autoReplyList.content_id"
          type="danger"
          size="mini"
          @click="deleteAutoReply"
          >删 除</el-button
        >
        <el-button
          v-else
          size="mini"
          type="primary"
          @click="submitAutoReplyForm"
          :loading="loading"
          >{{ loading ? "提交中 ..." : "确 定" }}</el-button
        >
      </span>
    </el-dialog>
    <!-- 自动回复列表 -->
    <el-dialog
      title="自动回复列表"
      :visible.sync="editReplyDialog"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-table
        :data="autoReplyContentList"
        style="width: 100%"
        max-height="600px"
      >
        <el-table-column
          align="center"
          prop="type_name"
          label="类型名称"
          width="150"
        >
        </el-table-column>
        <el-table-column
          :show-overflow-tooltip="true"
          align="center"
          prop="content"
          label="自动回复详情"
          minWidth="200"
        >
        </el-table-column>
        <el-table-column align="center" label="创建时间" width="200">
          <template slot-scope="scope">
            {{ scope.row.create_at }}
          </template>
        </el-table-column>
        <el-table-column align="center" label="操作" width="150">
          <template slot-scope="scope">
            <el-button
              type="primary"
              size="mini"
              @click="editAutoReply(scope.row.id)"
              >编辑</el-button
            >
            <el-button
              type="danger"
              size="mini"
              @click="delAutoReply(scope.row.id)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script>
import subapi from '@/api/subapi'
import XtTablePage from '_c/XtTablePage/index'
import FeedbackDetail from './feedbackDetail'
import { formatDateTime } from '@/utils/utils.js'
export default {
  components: { XtTablePage, FeedbackDetail },
  data() {
    return {
      total: 0,
      id: '',
      datas: [],
      autoReplyList: { name: '', status: '1', content_id: '', id: '' },
      autoReplyContentList: [],
      replyDialog: false,
      autoReplyDialog: false,
      editReplyDialog: false,
      autoReplyTitle: '新增自动回复',
      routeData: { name: 'userFeedback_index' },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
        type: '',
        answer: '',
        keyword: '',
        hasImages: '',
        shopping_guide: '',
        isPOSMember: '',
        phone: '',
        openid: ''
      },
      typeOptions: [{ label: '类型一', value: '类型一' }],
      loading: false,
      isReadonly: false,
      replyForm: {},
      replyContext: {},
      autoReplyForm: {},
      replyFormRules: {
        content: [{ required: true, message: '请输入回复内容' }]
      },
      autoReplyFormRules: {
        content: [{ required: true, message: '请输入回复内容' }],
        typeName: [{ required: true, message: '请输入类型名称' }]
      }
    }
  },
  computed: {
    columns() {
      const arr = [
        {
          title: '类型',
          key: 'type',
          width: 150,
          align: 'center',
          searchable: true,
          selectlist: [
            { name: '建议/意见', value: '建议/意见' },
            { name: '报错', value: '报错' },
            { name: '其他', value: '其他' }
          ]
        },
        {
          title: '回复状态',
          key: 'answer',
          width: 120,
          align: 'center',
          searchable: true,
          selectlist: [
            { name: '已回复', value: '2' },
            { name: '未回复', value: '1' }
          ],
          render: (h, params) => {
            const val = params.row.answer
            if (val == '2') {
              return h('el-tag', { props: { type: 'success', size: 'mini' } }, '已回复')
            }
            return h('el-tag', { props: { type: 'info', size: 'mini' } }, '未回复')
          }
        },
        {
          title: '是否有图片',
          key: 'hasImages',
          searchable: true,
          hideintabel: true,
          selectlist: [
            { name: '有图片', value: '1' },
            { name: '无图片', value: '0' }
          ]
        },
        {
          title: '角色',
          key: 'shopping_guide',
          searchable: true,
          hideintabel: true,
          selectlist: [
            { name: '消费者', value: '2' },
            { name: '门店导购', value: 'not2' }
          ]
        },
        {
          title: 'POS会员',
          key: 'isPOSMember',
          searchable: true,
          hideintabel: true,
          selectlist: [
            { name: '是POS会员', value: '1' },
            { name: '非POS会员', value: '0' }
          ]
        },
        {
          title: '手机号',
          key: 'phone',
          searchable: true,
          hideintabel: true
        },
        {
          title: 'OpenID',
          key: 'openid',
          searchable: true,
          hideintabel: true
        },
        {
          title: '反馈时间',
          key: 'create_at',
          width: 180,
          sortable: true,
          align: 'center'
        },
        {
          title: '反馈详情',
          key: 'content',
          minWidth: 200,
          align: 'center',
          showOverflowTooltip: true
        },
        {
          title: '图片',
          key: 'images',
          width: 120,
          align: 'center',
          render: (h, params) => {
            const images = params.row.images
            if (!images) {
              return h('span', { style: { color: '#999' } }, '无')
            }
            const imgList = images.split(',').filter(Boolean)
            if (imgList.length === 0) {
              return h('span', { style: { color: '#999' } }, '无')
            }
            return h('div', {
              style: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '4px', cursor: 'pointer' }
            }, [
              h('el-image', {
                props: {
                  src: imgList[0],
                  fit: 'cover',
                  lazy: true,
                  previewSrcList: imgList
                },
                style: { width: '40px', height: '40px', borderRadius: '4px' }
              }),
              imgList.length > 1 ? h('span', {
                style: { fontSize: '12px', color: '#909399' }
              }, `+${imgList.length - 1}`) : null
            ])
          }
        },
        {
          title: '反馈人',
          width: 160,
          key: 'nick_name',
          align: 'center',
          render: (h, params) => {
            const row = params.row
            const children = []
            if (row.head_image) {
              children.push(h('img', {
                attrs: { src: row.head_image, loading: 'lazy' },
                style: { width: '20px', height: '20px', borderRadius: '50%', marginRight: '6px', verticalAlign: 'middle' }
              }))
            }
            children.push(h('span', row.nick_name || '-'))
            return h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center' } }, children)
          }
        },
        {
          title: '手机号',
          key: 'phone',
          width: 130,
          align: 'center',
          render: (h, params) => {
            const val = params.row.phone
            if (!val) return h('span', { style: { color: '#C0C4CC' } }, '-')
            return h('span', { style: { fontFamily: 'Menlo, Monaco, Consolas, monospace', fontSize: '12px', letterSpacing: '0.5px' } }, val)
          }
        },
        {
          title: '角色',
          key: 'shopping_guide_name',
          width: 100,
          align: 'center',
          render: (h, params) => {
            const val = params.row.shopping_guide_name
            if (!val) return h('span', { style: { color: '#999' } }, '-')
            const type = val === 'BA' ? 'warning' : ''
            return h('el-tag', { props: { size: 'mini', type } }, val)
          }
        },
        {
          title: 'POS会员',
          key: 'offline_member_name',
          width: 160,
          align: 'center',
          render: (h, params) => {
            const row = params.row
            const name = row.offline_member_name
            const level = row.offline_level_name
            if (!name && !level) return h('span', { style: { color: '#999' } }, '-')
            const children = []
            if (name) children.push(h('div', { style: { fontSize: '13px', marginBottom: '4px' } }, name))
            if (level) {
              // 会员等级样式映射（参考小程序 memberCard 铭牌设计）
              const levelStyles = {
                '蚌壳会员': {
                  background: 'linear-gradient(135deg, #F0F0F2, #E4E4E8)',
                  color: '#8A8A92',
                  border: '1px solid rgba(210,210,218,0.4)',
                  boxShadow: '0 1px 3px rgba(140,140,160,0.08), inset 0 1px 0 rgba(255,255,255,0.8)'
                },
                '珍珠会员': {
                  background: 'linear-gradient(96deg, #EAE0F1, #DDE2F8 46%, #DAEFFB)',
                  color: '#7A7090',
                  border: '1px solid rgba(210,210,230,0.45)',
                  boxShadow: '0 1px 3px rgba(160,150,185,0.12), inset 0 1px 0 rgba(255,255,255,0.8)'
                },
                '金珍珠会员': {
                  background: 'linear-gradient(135deg, #F0E0C0, #E0C898 25%, #EEDCB8 50%, #D4B880)',
                  color: '#7A6430',
                  border: '1px solid rgba(210,180,110,0.35)',
                  boxShadow: '0 1px 4px rgba(180,150,80,0.16), inset 0 1px 0 rgba(255,245,220,0.7)'
                },
                '黑珍珠会员': {
                  background: 'linear-gradient(135deg, #1C1A24, #28243A 30%, #201E30 55%, #2E2A44)',
                  color: '#D0CCE0',
                  border: '1px solid rgba(120,110,160,0.2)',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.2), inset 0 1px 0 rgba(160,150,200,0.12)'
                }
              }
              const s = levelStyles[level] || { background: '#f0f0f0', color: '#666', border: '1px solid #ddd' }
              children.push(h('span', {
                style: {
                  display: 'inline-block',
                  padding: '2px 10px',
                  borderRadius: '10px',
                  fontSize: '12px',
                  fontWeight: '600',
                  letterSpacing: '0.5px',
                  lineHeight: '20px',
                  ...s
                }
              }, level))
            }
            return h('div', { style: { lineHeight: '1.4' } }, children)
          }
        },
        {
          title: '操作',
          key: 'handleBtn',
          width: 180,
          align: 'center',
          render: (h, params) => {
            const btns = []
            const btn1 = h(
              'el-button',
              {
                props: { size: 'mini', type: 'text' },
                on: {
                  click: () => {
                    this.$refs.feedbackRef.openDialog(params.row)
                  }
                }
              },
              '详情'
            )
            const btn2 = h(
              'el-button',
              {
                props: { size: 'mini', type: 'text' },
                on: {
                  click: () => {
                    this.replyDialog = true
                    this.replyForm.openid = params.row.openid
                    this.replyForm.id = params.row.id
                    // 浅拷贝行上下文供回复弹窗只读展示；所有字段均允许缺失，由 computed/v-if 兜底
                    this.replyContext = {
                      type: params.row.type || '',
                      content: params.row.content || '',
                      images: params.row.images || '',
                      nick_name: params.row.nick_name || '',
                      head_image: params.row.head_image || '',
                      create_at: params.row.create_at || '',
                      shopping_guide_name: params.row.shopping_guide_name || ''
                    }
                  }
                }
              },
              '回复'
            )
            const btn3 = h(
              'el-button',
              {
                props: { size: 'mini', type: 'text' },
                style: { color: '#F56C6C' },
                on: {
                  click: () => {
                    this.delFeedback(params.row.id)
                  }
                }
              },
              '删除'
            )
            btns.push(btn1, btn2, btn3)
            return h('div', btns)
          }
        }
      ]
      return arr
    },
    contextImageList() {
      if (!this.replyContext.images) return []
      if (Array.isArray(this.replyContext.images)) return this.replyContext.images.filter(Boolean)
      return this.replyContext.images.split(',').filter(Boolean)
    },
    contextTypeTag() {
      const map = { '报错': 'danger', '建议/意见': '', '其他': 'info' }
      return map[this.replyContext.type] || ''
    },
    contextCreateAtDisplay() {
      if (!this.replyContext.create_at) return ''
      try {
        return formatDateTime(this.replyContext.create_at)
      } catch (e) {
        return this.replyContext.create_at
      }
    }
  },
  created() {
    this.init()
  },
  mounted() {
    // ISSUE-137: 进入页面时刷新角标（保证从其他页面回来数字最新）
    this.$store.dispatch('updateUnrepliedFeedbackNum')
  },
  methods: {
    init() {
      this.getListAutoReply()
      this.getListAutoReplyContent()
    },
    // 分页获取用户反馈列表
    getDatas() {
      this.$store.commit('user/SET_TABLELOADING', true)
      subapi._w.userFeedback.getListFeedback(this.pageOpitons).then((res) => {
        this.$store.commit('user/SET_TABLELOADING', false)
        if (res.code === 200) {
          this.datas = res.data.list
          this.total = res.data.total
        } else {
          this.$message.error(res.msg || '获取列表失败')
        }
      }).catch(() => {
        this.$store.commit('user/SET_TABLELOADING', false)
      })
    },
    getData(val) {
      if (val) {
        // XtTablePage.makeData() 只传 truthy 字段，重置时空字符串不会出现在 val 中
        // 因此先将所有 searchable 字段清空，再合并 val，确保重置生效
        const searchKeys = ['type', 'answer', 'keyword', 'hasImages', 'shopping_guide', 'isPOSMember', 'phone', 'openid']
        searchKeys.forEach(k => { this.pageOpitons[k] = '' })
        Object.assign(this.pageOpitons, val)
        this.getDatas()
      }
    },
    // 删除反馈
    delFeedback(id) {
      this.$confirm('此操作将永久删除该反馈, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        subapi._w.userFeedback.delFeedback({ id }).then((res) => {
          if (res.code === 200) {
            this.$message.success(res.msg || '删除成功')
            this.getDatas()
          } else {
            this.$message.error(res.msg || '删除失败')
          }
        })
      }).catch(() => {})
    },
    // 导出
    handleExport() {
      this.$confirm('确定要导出反馈数据吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }).then(() => {
        const params = {}
        if (this.pageOpitons.type) params.type = this.pageOpitons.type
        if (this.pageOpitons.answer) params.answer = this.pageOpitons.answer
        if (this.pageOpitons.keyword) params.keyword = this.pageOpitons.keyword
        if (this.pageOpitons.hasImages) params.hasImages = this.pageOpitons.hasImages
        if (this.pageOpitons.shopping_guide) params.shopping_guide = this.pageOpitons.shopping_guide
        if (this.pageOpitons.isPOSMember) params.isPOSMember = this.pageOpitons.isPOSMember
        if (this.pageOpitons.phone) params.phone = this.pageOpitons.phone
        if (this.pageOpitons.openid) params.openid = this.pageOpitons.openid
        subapi._w.userFeedback.exportFeedback(params).then((res) => {
          const link = document.createElement('a')
          const blob = new Blob([res], { type: 'text/csv;charset=utf-8' })
          link.style.display = 'none'
          link.href = URL.createObjectURL(blob)
          link.download = '问题反馈.csv'
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
          this.$message.success('导出成功')
        }).catch(() => {
          this.$message.error('导出失败')
        })
      }).catch(() => {})
    },
    openEditReplyDialog() {
      this.getListAutoReplyContent()
      this.editReplyDialog = true
    },
    addAutoReply() {
      this.autoReplyTitle = '新增自动回复'
      this.isReadonly = false
      this.autoReplyDialog = true
    },
    // 编辑自动回复
    editAutoReply(id) {
      this.autoReplyTitle = '编辑自动回复'
      this.isReadonly = false
      this.getDetailAutoReplyContent(id)
    },
    // 删除自动回复
    delAutoReply(id) {
      this.autoReplyTitle = '删除自动回复'
      this.isReadonly = true
      this.getDetailAutoReplyContent(id)
    },
    deleteAutoReply() {
      this.$confirm('此操作将永久删除该数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          subapi._w.userFeedback
            .delAutoReplyContent({ id: this.autoReplyForm.id })
            .then((res) => {
              if (res.code === 200) {
                this.autoReplyDialog = false
                this.$message.success(res.msg || '删除成功')
                this.getListAutoReplyContent()
              } else {
                this.$message.error(res.msg || '删除失败')
              }
            })
        })
        .catch(() => {})
    },
    // 获取自动回复详情
    getDetailAutoReplyContent(id) {
      subapi._w.userFeedback.getDetailAutoReplyContent({ id }).then((res) => {
        if (res.code === 200) {
          // PHP 返回 snake_case，表单用 camelCase
          this.autoReplyForm = {
            id: res.data.id,
            typeName: res.data.type_name,
            content: res.data.content,
            status: res.data.status
          }
          this.autoReplyDialog = true
        } else {
          this.$message.error(res.msg || '获取详情失败')
        }
      })
    },
    // 提交自动回复
    submitAutoReplyForm() {
      this.$refs.autoReplyRef.validate((valid) => {
        if (valid) {
          this.loading = true
          subapi._w.userFeedback
            .addOrUpAutoReplyContent(this.autoReplyForm)
            .then((res) => {
              this.loading = false
              if (res.code === 200) {
                this.autoReplyDialog = false
                this.getListAutoReplyContent()
                this.$message.success(res.msg || '操作成功')
              } else {
                this.$message.error(res.msg || '操作失败')
              }
            })
            .catch(() => {
              this.loading = false
            })
        } else {
          this.$message.error('请校验内容')
        }
      })
    },
    // 提交人工回复
    submitReplyForm() {
      this.$refs.replyFormRef.validate((valid) => {
        if (valid) {
          this.loading = true
          subapi._w.userFeedback
            .addFeedbackReply(this.replyForm)
            .then((res) => {
              this.loading = false
              if (res.code === 200) {
                this.replyDialog = false
                this.$message.success(res.msg || '回复成功')
                this.getDatas()
                // ISSUE-137: 提交回复成功后立即刷新角标
                this.$store.dispatch('updateUnrepliedFeedbackNum')
              } else {
                this.$message.error(res.msg || '回复失败')
              }
            })
            .catch(() => {
              this.loading = false
              this.$message.error('回复失败，请重试')
            })
        } else {
          this.$message.error('请填写回复内容')
        }
      })
    },
    // 获取自动回复列表
    getListAutoReply() {
      subapi._w.userFeedback.getListAutoReply({}).then((res) => {
        if (res.code === 200 && res.data && res.data.length > 0) {
          this.autoReplyList = res.data[0]
        }
      }).catch(() => {})
    },
    // 获取自动回复内容列表
    getListAutoReplyContent() {
      subapi._w.userFeedback.getListAutoReplyContent({}).then((res) => {
        if (res.code === 200 && res.data) {
          const arr = []
          this.autoReplyContentList = res.data
          res.data.forEach((ele) => {
            arr.push({
              label: ele.type_name,
              value: ele.id
            })
          })
          this.typeOptions = arr
        }
      }).catch(() => {})
    },
    changeSelect(val) {
      subapi._w.userFeedback
        .setStatusOnlineOrOffline({ id: val, status: '1' })
        .then((res) => {
          if (res.code === 200) {
            this.$message.success(res.msg || '设置成功')
            this.getListAutoReply()
          }
        })
    },
    changeAutoReply(val) {
      subapi._w.userFeedback
        .setStatus({ id: this.autoReplyList.id, status: val })
        .then((res) => {
          if (res.code === 200) {
            this.$message.success(res.msg || '操作成功')
            this.getListAutoReply()
          }
        })
    },
    closeForm(ref) {
      if (this.$refs[ref]) {
        this.$refs[ref].resetFields()
      }
      if (ref === 'replyFormRef') {
        this.replyForm = {}
      } else if (ref === 'autoReplyRef') {
        this.autoReplyForm = {}
      }
      this.replyContext = {}
    },
    formatDateTime
  }
}
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
}
.feedback-context {
  margin-bottom: 16px;
  padding: 12px 16px;
  background: #F7F8FA;
  border-radius: 6px;
  font-size: 13px;

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }
  &__user {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  &__avatar {
    width: 24px;
    height: 24px;
    border-radius: 50%;
  }
  &__nick {
    font-weight: 500;
    color: #303133;
  }
  &__time {
    font-size: 12px;
    color: #909399;
  }
  &__type {
    margin-bottom: 8px;
  }
  &__content {
    max-height: 200px;
    overflow-y: auto;
    color: #606266;
    line-height: 1.6;
    word-break: break-all;
    margin-bottom: 10px;
  }
  &__images {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  &__image {
    width: 60px;
    height: 60px;
    border-radius: 4px;
    cursor: pointer;
  }
}
</style>
<style>
/* 限制 el-image 预览弹层的图片尺寸（挂载在 body，scoped 无效） */
.el-image-viewer__img {
  max-width: 80vw;
  max-height: 80vh;
  object-fit: contain;
}
</style>
