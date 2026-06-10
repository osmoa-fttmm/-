/**
  礼品手动发放 - 新建任务
  对称 inboxSend/create.vue，差异：
    - 新增"选择礼品"区块（el-select 从 mrzzapi.giftConfig.selectList 加载）
    - 新增"发送通知"checkbox（控制站内信+订阅消息合并开关）
    - 去掉 user_type / title / content（礼品发放不需要文案）
 */
<template>
  <div class="gift-send-create">
    <div class="title">新建礼品发放任务</div>

    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" size="small">
      <!-- 区块一：基本信息 -->
      <el-card class="box-card" shadow="hover">
        <div slot="header"><i class="el-icon-document" /> 基本信息</div>
        <el-form-item label="任务名称" prop="task_name">
          <el-input
            v-model="form.task_name"
            placeholder="请输入任务名称（2-50字，仅后台审计用）"
            maxlength="50"
            show-word-limit
            style="width: 400px"
          />
        </el-form-item>
        <el-form-item label="选择礼品" prop="gift_id">
          <el-select
            v-model="form.gift_id"
            placeholder="请选择要发放的礼品"
            filterable
            clearable
            :loading="giftLoading"
            style="width: 460px"
            @change="onGiftChange"
          >
            <el-option
              v-for="g in giftOptions"
              :key="g.id"
              :label="g.title"
              :value="g.id"
            >
              <span style="float: left">{{ g.title }}</span>
              <span style="float: right; color: #909399; font-size: 12px; margin-left: 12px">
                库存: <b :class="{ 'stock-low': g.gift_number < 100 }">{{ g.gift_number }}</b>
                · 积分价: {{ g.integral }}
              </span>
            </el-option>
          </el-select>
          <el-button size="mini" type="text" icon="el-icon-refresh" style="margin-left: 8px" @click="loadGifts">刷新</el-button>
          <div v-if="selectedGift" class="gift-preview">
            <img v-if="selectedGift.cover_image" :src="selectedGift.cover_image" class="gift-cover">
            <div class="gift-info">
              <div><b>{{ selectedGift.title }}</b></div>
              <div class="form-tip">
                库存: <b :class="{ 'stock-low': selectedGift.gift_number < 100 }">{{ selectedGift.gift_number }}</b>
                · 积分价: {{ selectedGift.integral }}
                · 已兑换: {{ selectedGift.converted_amount || 0 }}
              </div>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="发送通知">
          <el-checkbox v-model="form.send_notice">发送站内信通知（"您收到一份礼品，快去领取吧"）</el-checkbox>
          <div class="form-tip" style="margin-left: 0; margin-top: 4px">
            注：微信订阅消息授权仅由用户在小程序兑换流程内点"允许"才有效，后台手动发放不能直接触发订阅消息。
          </div>
        </el-form-item>
      </el-card>

      <!-- 区块二：目标人群 -->
      <el-card class="box-card" shadow="hover">
        <div slot="header"><i class="el-icon-user" /> 目标人群</div>
        <el-form-item label="选取方式">
          <el-radio-group v-model="form.target_type" @change="onTargetTypeChange">
            <el-radio :label="1">手动多选（最多 1000 人）</el-radio>
            <el-radio :label="2">按筛选条件（可达 30 万级 · 异步执行）</el-radio>
            <el-radio :label="3">手机号 Excel 导入</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 通用筛选条件（仅模式 1/2 显示） -->
        <el-form-item v-if="form.target_type !== 3" label="搜索">
          <el-input
            v-model="filters.keyword"
            placeholder="昵称 / 手机号 / openid"
            style="width: 240px"
            clearable
            @keyup.enter.native="onSearch"
          />
          <el-select v-model="filters.role" placeholder="角色" clearable style="width: 130px; margin-left: 8px">
            <el-option label="消费者" value="2" />
            <el-option label="BA（导购）" value="not2" />
          </el-select>
          <el-select v-model="filters.is_pos_member" placeholder="POS会员" clearable style="width: 130px; margin-left: 8px">
            <el-option label="是POS会员" value="1" />
            <el-option label="非POS会员" value="0" />
          </el-select>
          <el-select v-model="filters.level" placeholder="会员等级" clearable style="width: 140px; margin-left: 8px">
            <el-option label="蚌壳会员" value="蚌壳会员" />
            <el-option label="珍珠会员" value="珍珠会员" />
            <el-option label="金珍珠会员" value="金珍珠会员" />
            <el-option label="黑珍珠会员" value="黑珍珠会员" />
          </el-select>
          <el-button size="small" type="primary" icon="el-icon-search" style="margin-left: 8px" @click="onSearch">查询</el-button>
          <el-button size="small" @click="onReset">重置</el-button>
        </el-form-item>

        <!-- 模式 1: 手动多选 -->
        <template v-if="form.target_type === 1">
          <div class="selection-bar">
            <span>当前已选 <b class="text-primary">{{ selectedOpenids.length }}</b> 人</span>
            <span class="form-tip" style="margin-left: 12px">单任务最多 1000 人；超出请改用「按筛选条件」或「Excel 导入」</span>
            <el-button size="mini" type="primary" plain icon="el-icon-document-copy" :disabled="selectedRows.length === 0" @click="copySelectedPhones">复制选中手机号</el-button>
            <el-button size="mini" type="text" :disabled="selectedOpenids.length === 0" @click="clearSelection">清空选中</el-button>
          </div>
          <el-table
            ref="userTableRef"
            v-loading="userLoading"
            :data="userList"
            border
            size="mini"
            row-key="openid"
            style="width: 100%"
            @selection-change="onSelectionChange"
          >
            <el-table-column type="selection" reserve-selection width="50" align="center" />
            <el-table-column label="头像" width="60" align="center">
              <template slot-scope="{ row }">
                <img v-if="row.headimgurl" :src="row.headimgurl" style="width: 28px; height: 28px; border-radius: 50%">
                <span v-else style="color: #ccc">-</span>
              </template>
            </el-table-column>
            <el-table-column prop="nick_name" label="昵称" min-width="140" show-overflow-tooltip />
            <el-table-column prop="phone" label="手机号" width="130" align="center">
              <template slot-scope="{ row }">{{ row.phone || '-' }}</template>
            </el-table-column>
            <el-table-column label="角色" width="100" align="center">
              <template slot-scope="{ row }">
                <el-tag v-if="row.shopping_guide === '2'" size="mini">消费者</el-tag>
                <el-tag v-else-if="row.shopping_guide" type="warning" size="mini">BA</el-tag>
                <span v-else style="color: #ccc">-</span>
              </template>
            </el-table-column>
            <el-table-column prop="offline_member_name" label="POS会员" min-width="120" show-overflow-tooltip>
              <template slot-scope="{ row }">{{ row.offline_member_name || '-' }}</template>
            </el-table-column>
            <el-table-column prop="offline_level_name" label="等级" width="110" align="center">
              <template slot-scope="{ row }">{{ row.offline_level_name || '-' }}</template>
            </el-table-column>
            <el-table-column prop="openid" label="openid" min-width="160" show-overflow-tooltip />
          </el-table>
          <div style="text-align: right; margin-top: 10px">
            <el-pagination
              background
              layout="prev, pager, next, total"
              :total="userTotal"
              :current-page.sync="userPage"
              :page-size="userPageSize"
              @current-change="fetchUsers"
            />
          </div>
        </template>

        <!-- 模式 2: 按筛选条件 -->
        <template v-if="form.target_type === 2">
          <el-alert
            type="info"
            :closable="false"
            show-icon
            title="此模式将向所有满足筛选条件的用户发放礼品，由后台 cron 异步执行（约每分钟跑一批）。"
            style="margin-bottom: 10px"
          />
          <el-button size="small" type="primary" icon="el-icon-view" :loading="previewLoading" @click="openPreviewDialog">
            预览人数
          </el-button>
          <span v-if="previewTotal !== null" style="margin-left: 12px">
            匹配 <b class="text-primary">{{ previewTotal }}</b> 人
            <el-button v-if="previewTotal > 0" type="text" size="small" style="margin-left: 4px" @click="openPreviewDialog">
              查看明细
            </el-button>
          </span>
        </template>

        <!-- 模式 3: 手机号 Excel 导入 -->
        <template v-if="form.target_type === 3">
          <el-form-item label="上传文件">
            <el-upload
              ref="uploadRef"
              action=""
              :http-request="handleUpload"
              :before-upload="beforeUpload"
              :on-remove="handleUploadRemove"
              :file-list="fileList"
              :limit="1"
              :on-exceed="handleExceed"
              accept=".xlsx,.csv"
              :auto-upload="true"
            >
              <el-button size="small" type="primary" icon="el-icon-upload2" :loading="uploadLoading">选择文件</el-button>
              <div slot="tip" class="el-upload__tip">
                支持 .xlsx / .csv 格式，文件大小不超过 5MB · 第一列为手机号、从第二行开始
                <el-button type="text" size="small" style="margin-left: 12px" @click.stop="downloadTemplate">
                  <i class="el-icon-download" /> 下载模板
                </el-button>
              </div>
            </el-upload>
            <div v-if="uploadResult" class="upload-result">
              <el-alert
                :title="`解析完成：文件 ${uploadResult.total_input} 个手机号，匹配 ${uploadResult.found_count} 个用户${uploadResult.not_found_count > 0 ? '，未匹配 ' + uploadResult.not_found_count + ' 个' : ''}`"
                :type="uploadResult.not_found_count > 0 ? 'warning' : 'success'"
                :closable="false"
                show-icon
              />
              <div v-if="uploadResult.not_found_phones && uploadResult.not_found_phones.length" style="margin-top: 8px; font-size: 12px; color: #909399">
                未匹配示例（最多 200 个）：
                <el-popover placement="bottom-start" width="400" trigger="click">
                  <el-button slot="reference" type="text" size="mini">查看未匹配手机号</el-button>
                  <div style="max-height: 300px; overflow-y: auto; font-family: Menlo, Monaco, Consolas, monospace; font-size: 12px">
                    <div v-for="p in uploadResult.not_found_phones" :key="p">{{ p }}</div>
                  </div>
                </el-popover>
              </div>
            </div>
          </el-form-item>
        </template>
      </el-card>
    </el-form>

    <!-- 底部 -->
    <div class="footer-actions">
      <el-button size="small" @click="goBack">取消</el-button>
      <el-button size="small" type="primary" :loading="submitLoading" @click="handleSubmit">
        提交执行
      </el-button>
    </div>

    <!-- 预览人数明细弹窗（按筛选条件模式） -->
    <el-dialog
      :visible.sync="previewDialogVisible"
      title="目标人群预览"
      width="900px"
      top="6vh"
      :close-on-click-modal="false"
    >
      <div class="preview-summary">
        <span>当前筛选共匹配 <b class="text-primary">{{ previewTotal === null ? '...' : previewTotal }}</b> 人</span>
        <span class="form-tip" style="margin-left: 12px">提交后将向以下所有用户发放礼品（cron 异步执行）</span>
      </div>
      <el-table
        v-loading="previewDialogLoading"
        :data="previewDialogList"
        border
        size="mini"
        max-height="500"
        style="width: 100%; margin-top: 10px"
        empty-text="暂无数据"
      >
        <el-table-column type="index" :index="(i) => (previewDialogPage - 1) * previewDialogPageSize + i + 1" label="序号" width="60" align="center" />
        <el-table-column label="头像" width="60" align="center">
          <template slot-scope="{ row }">
            <img v-if="row.headimgurl" :src="row.headimgurl" style="width: 28px; height: 28px; border-radius: 50%">
            <span v-else style="color: #ccc">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="nick_name" label="昵称" min-width="140" show-overflow-tooltip />
        <el-table-column prop="phone" label="手机号" width="130" align="center">
          <template slot-scope="{ row }">{{ row.phone || '-' }}</template>
        </el-table-column>
        <el-table-column label="角色" width="100" align="center">
          <template slot-scope="{ row }">
            <el-tag v-if="row.shopping_guide === '2'" size="mini">消费者</el-tag>
            <el-tag v-else-if="row.shopping_guide" type="warning" size="mini">BA</el-tag>
            <span v-else style="color: #ccc">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="offline_member_name" label="POS会员" min-width="120" show-overflow-tooltip>
          <template slot-scope="{ row }">{{ row.offline_member_name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="offline_level_name" label="等级" width="110" align="center">
          <template slot-scope="{ row }">{{ row.offline_level_name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="openid" label="openid" min-width="180" show-overflow-tooltip />
      </el-table>
      <div style="text-align: right; margin-top: 10px">
        <el-pagination
          background
          layout="prev, pager, next, total, jumper"
          :total="previewTotal || 0"
          :current-page.sync="previewDialogPage"
          :page-size="previewDialogPageSize"
          @current-change="fetchPreviewDialogList"
        />
      </div>
      <span slot="footer">
        <el-button size="small" @click="previewDialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>

    <!-- 二次确认 -->
    <el-dialog
      :visible.sync="confirmVisible"
      title="确认创建发放任务"
      width="520px"
      :close-on-click-modal="false"
    >
      <el-descriptions :column="1" border size="small">
        <el-descriptions-item label="任务名称">{{ form.task_name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="礼品">{{ selectedGift ? selectedGift.title : '-' }}</el-descriptions-item>
        <el-descriptions-item label="发放数量">
          <span class="text-primary font-bold">{{ confirmTotal }}</span> 份
        </el-descriptions-item>
        <el-descriptions-item label="目标人群">
          {{ targetTypeLabel }}
        </el-descriptions-item>
        <el-descriptions-item label="发送通知">
          {{ form.send_notice ? '是' : '否' }}
        </el-descriptions-item>
      </el-descriptions>
      <div v-if="stockWarning" class="confirm-warning">
        <i class="el-icon-warning" />
        {{ stockWarning }}
      </div>
      <div class="confirm-warning">
        <i class="el-icon-warning" />
        发放后用户会立即收到礼品，可在列表页"撤回"以软删除已发放记录（仅影响本任务，不影响用户其他来源礼品）。
      </div>
      <span slot="footer">
        <el-button size="small" @click="confirmVisible = false">取消</el-button>
        <el-button size="small" type="primary" :loading="submitLoading" @click="doSubmit">确认提交</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

export default {
  data() {
    return {
      form: {
        task_name: '',
        gift_id: '',
        send_notice: true,
        target_type: 1
      },
      rules: {
        task_name: [
          { required: true, message: '请输入任务名称', trigger: 'blur' },
          { min: 2, max: 50, message: '长度 2-50 个字符', trigger: 'blur' }
        ],
        gift_id: [{ required: true, message: '请选择礼品', trigger: 'change' }]
      },
      giftOptions: [],
      giftLoading: false,
      selectedGift: null,
      filters: { keyword: '', role: '', is_pos_member: '', level: '' },
      userList: [],
      userTotal: 0,
      userPage: 1,
      userPageSize: 20,
      userLoading: false,
      selectedOpenids: [],
      selectedRows: [],
      previewTotal: null,
      previewLoading: false,
      previewDialogVisible: false,
      previewDialogList: [],
      previewDialogPage: 1,
      previewDialogPageSize: 20,
      previewDialogLoading: false,
      fileList: [],
      uploadResult: null,
      uploadLoading: false,
      confirmVisible: false,
      submitLoading: false
    }
  },
  computed: {
    confirmTotal() {
      if (this.form.target_type === 1) return this.selectedOpenids.length
      if (this.form.target_type === 2) return this.previewTotal || 0
      if (this.form.target_type === 3) return this.uploadResult ? this.uploadResult.found_count : 0
      return 0
    },
    targetTypeLabel() {
      const m = { 1: '手动多选', 2: '按筛选条件（异步执行）', 3: '手机号 Excel 导入' }
      return m[this.form.target_type] || '-'
    },
    stockWarning() {
      if (!this.selectedGift) return ''
      const stock = +this.selectedGift.gift_number || 0
      const total = this.confirmTotal
      if (total > stock) {
        return `当前礼品库存仅 ${stock} 份，目标人数 ${total} 人。库存不足部分会失败，可在详情页查看失败列表。`
      }
      return ''
    }
  },
  mounted() {
    this.loadGifts()
    this.fetchUsers()
  },
  methods: {
    loadGifts() {
      this.giftLoading = true
      mrzzapi.giftConfig.selectList({}).then((res) => {
        this.giftLoading = false
        if (res.code === 1 || res.code === 200) {
          this.giftOptions = res.data || []
        } else {
          this.$message.error(res.msg || '加载礼品列表失败')
        }
      }).catch(() => {
        this.giftLoading = false
      })
    },
    onGiftChange(giftId) {
      this.selectedGift = this.giftOptions.find((g) => g.id === giftId) || null
    },
    onTargetTypeChange() {
      this.previewTotal = null
      this.uploadResult = null
      this.fileList = []
    },
    onSearch() {
      this.userPage = 1
      this.previewTotal = null
      if (this.form.target_type === 1) {
        this.fetchUsers()
      } else {
        this.openPreviewDialog()
      }
    },
    onReset() {
      this.filters = { keyword: '', role: '', is_pos_member: '', level: '' }
      this.userPage = 1
      this.previewTotal = null
      if (this.form.target_type === 1) this.fetchUsers()
    },
    fetchUsers() {
      this.userLoading = true
      mrzzapi.giftSend.searchTargetUser({
        ...this.filters,
        page: this.userPage,
        pagesize: this.userPageSize
      }).then((res) => {
        this.userLoading = false
        if (res.code === 1 || res.code === 200) {
          this.userList = res.data.list || []
          this.userTotal = res.data.total || 0
        } else {
          this.$message.error(res.msg || '查询失败')
        }
      }).catch(() => {
        this.userLoading = false
      })
    },
    onSelectionChange(rows) {
      this.selectedRows = rows
      this.selectedOpenids = rows.map((r) => r.openid)
    },
    clearSelection() {
      if (this.$refs.userTableRef) this.$refs.userTableRef.clearSelection()
      this.selectedOpenids = []
      this.selectedRows = []
    },
    async copySelectedPhones() {
      const phones = this.selectedRows.map((r) => r.phone).filter(Boolean)
      if (phones.length === 0) {
        this.$message.warning('选中用户都没有手机号')
        return
      }
      const text = phones.join('\n')
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text)
        } else {
          const ta = document.createElement('textarea')
          ta.value = text
          ta.style.position = 'fixed'
          ta.style.top = '-1000px'
          document.body.appendChild(ta)
          ta.select()
          document.execCommand('copy')
          document.body.removeChild(ta)
        }
        this.$message.success(`已复制 ${phones.length} 个手机号到剪贴板`)
      } catch (e) {
        this.$message.error('复制失败：' + (e.message || '浏览器不支持'))
      }
    },
    beforeUpload(file) {
      const isValidType = /\.(xlsx|csv)$/i.test(file.name)
      if (!isValidType) {
        this.$message.error('仅支持 .xlsx 和 .csv 格式')
        return false
      }
      const isLt5M = file.size / 1024 / 1024 < 5
      if (!isLt5M) {
        this.$message.error('文件大小不能超过 5MB')
        return false
      }
      return true
    },
    handleUpload({ file }) {
      this.uploadLoading = true
      const formData = new FormData()
      formData.append('file', file)
      mrzzapi.giftSend.uploadPhones(formData).then((res) => {
        this.uploadLoading = false
        if (res.code === 1 || res.code === 200) {
          this.uploadResult = res.data
          this.fileList = [{ name: file.name, url: '' }]
          if (this.uploadResult.found_count === 0) {
            this.$message.warning('文件已解析，但没有匹配到任何小程序用户')
          } else {
            this.$message.success(`解析成功，匹配 ${this.uploadResult.found_count} 个用户`)
          }
        } else {
          this.$message.error(res.msg || '解析失败')
          this.uploadResult = null
          this.fileList = []
        }
      }).catch(() => {
        this.uploadLoading = false
        this.$message.error('上传失败')
        this.uploadResult = null
        this.fileList = []
      })
    },
    handleUploadRemove() {
      this.fileList = []
      this.uploadResult = null
    },
    handleExceed() {
      this.$message.warning('只能上传 1 个文件，请先删除已有文件')
    },
    downloadTemplate() {
      mrzzapi.giftSend.downloadTemplate().then((res) => {
        const link = document.createElement('a')
        const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        link.style.display = 'none'
        link.href = URL.createObjectURL(blob)
        link.download = '礼品手动发放_手机号导入模板.xlsx'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }).catch(() => {
        this.$message.error('下载模板失败')
      })
    },
    openPreviewDialog() {
      this.previewDialogPage = 1
      this.previewDialogVisible = true
      this.fetchPreviewDialogList()
    },
    fetchPreviewDialogList() {
      this.previewDialogLoading = true
      mrzzapi.giftSend.searchTargetUser({
        ...this.filters,
        page: this.previewDialogPage,
        pagesize: this.previewDialogPageSize
      }).then((res) => {
        this.previewDialogLoading = false
        if (res.code === 1 || res.code === 200) {
          this.previewDialogList = res.data.list || []
          this.previewTotal = res.data.total || 0
          if (this.previewTotal === 0 && this.previewDialogPage === 1) {
            this.$message.warning('没有匹配的用户')
          }
        } else {
          this.$message.error(res.msg || '预览失败')
        }
      }).catch(() => {
        this.previewDialogLoading = false
      })
    },
    handleSubmit() {
      this.$refs.formRef.validate((valid) => {
        if (!valid) {
          this.$message.error('请校验表单内容')
          return
        }
        if (this.form.target_type === 1) {
          if (this.selectedOpenids.length === 0) {
            this.$message.warning('请至少选择一个用户')
            return
          }
          if (this.selectedOpenids.length > 1000) {
            this.$message.warning('手动多选最多 1000 人，超出请切换到「按筛选条件」模式')
            return
          }
        } else if (this.form.target_type === 2) {
          if (this.previewTotal === null) {
            this.$message.warning('请先点击「预览人数」')
            return
          }
          if (this.previewTotal === 0) {
            this.$message.warning('当前筛选条件没有匹配用户')
            return
          }
        } else if (this.form.target_type === 3) {
          if (!this.uploadResult || this.uploadResult.found_count === 0) {
            this.$message.warning('请先上传手机号文件，且至少匹配到一个用户')
            return
          }
        }
        this.confirmVisible = true
      })
    },
    doSubmit() {
      this.submitLoading = true
      const params = {
        task_name: this.form.task_name,
        gift_id: this.form.gift_id,
        send_notice: this.form.send_notice ? 1 : 0
      }
      if (this.form.target_type === 1) {
        params.target_type = 1
        params.openids = this.selectedOpenids
      } else if (this.form.target_type === 2) {
        params.target_type = 2
        params.filters = this.filters
        params.excluded_openids = []
      } else if (this.form.target_type === 3) {
        params.target_type = 1
        params.openids = this.uploadResult.found_openids
      }
      mrzzapi.giftSend.createTask(params).then((res) => {
        this.submitLoading = false
        if (res.code === 1 || res.code === 200) {
          this.$message.success('任务已创建，正在排队执行')
          this.confirmVisible = false
          this.$router.push(`/integralMall/giftSendTask/detail/${res.data.task_id}`)
        } else {
          this.$message.error(res.msg || '创建失败')
        }
      }).catch(() => {
        this.submitLoading = false
        this.$message.error('提交请求异常')
      })
    },
    goBack() {
      this.$router.push('/integralMall/giftSendTask/index')
    }
  }
}
</script>

<style lang="scss" scoped>
.gift-send-create {
  padding: 20px;
  .title {
    font-size: 20px;
    font-weight: bold;
    margin-bottom: 16px;
  }
  .box-card {
    margin-bottom: 16px;
    ::v-deep .el-card__header {
      padding: 12px 20px;
      font-weight: 600;
      font-size: 14px;
      background: #fafafa;
      i { margin-right: 6px; color: #409EFF; }
    }
  }
  .form-tip {
    margin-left: 12px;
    font-size: 12px;
    color: #909399;
  }
  .gift-preview {
    margin-top: 10px;
    padding: 10px 14px;
    background: #F4F4F5;
    border-radius: 4px;
    display: flex;
    align-items: center;
    gap: 14px;
    max-width: 540px;
    .gift-cover {
      width: 56px;
      height: 56px;
      object-fit: cover;
      border-radius: 4px;
      background: #fff;
      border: 1px solid #ebeef5;
    }
    .gift-info {
      flex: 1;
      line-height: 1.6;
    }
  }
  .stock-low {
    color: #E6A23C;
  }
  .selection-bar {
    margin-bottom: 10px;
    padding: 8px 12px;
    background: #F4F4F5;
    border-radius: 4px;
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .text-primary { color: #409EFF; }
  .font-bold { font-weight: 600; }
  .footer-actions {
    padding: 16px 20px;
    background: #fff;
    border-top: 1px solid #ebeef5;
    text-align: right;
    position: sticky;
    bottom: 0;
    z-index: 10;
  }
  .preview-summary {
    padding: 8px 12px;
    background: #F4F4F5;
    border-radius: 4px;
    display: flex;
    align-items: center;
  }
  .confirm-warning {
    margin-top: 12px;
    padding: 10px 16px;
    background: #fdf6ec;
    border-radius: 4px;
    color: #E6A23C;
    font-size: 13px;
    i { margin-right: 6px; }
  }
}
</style>
