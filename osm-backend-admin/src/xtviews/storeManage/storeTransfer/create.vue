/**
  门店转移 - 创建页
 */
<template>
  <div class="store-transfer-create">
    <div class="title">创建转移任务</div>

    <el-form ref="formRef" :model="form" :rules="rules" label-width="130px" size="small">
      <!-- 区块一：基本信息 -->
      <el-card class="box-card" shadow="hover">
        <div slot="header"><i class="el-icon-document"></i> 基本信息</div>
        <el-form-item label="任务名称" prop="task_name">
          <el-input
            v-model="form.task_name"
            placeholder="请输入任务名称（2-50字）"
            maxlength="50"
            show-word-limit
            style="width: 400px"
          />
        </el-form-item>
        <el-form-item label="转移模式" prop="transfer_mode">
          <el-radio-group v-model="form.transfer_mode" @change="onModeChange">
            <el-radio :label="1">小程序门店转移</el-radio>
            <el-radio :label="2">POS门店转移</el-radio>
            <el-radio :label="3">双转移</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="form.remark"
            type="textarea"
            :rows="3"
            placeholder="选填备注信息"
            maxlength="200"
            show-word-limit
            style="width: 500px"
          />
        </el-form-item>
      </el-card>

      <!-- 区块二：人群选取 -->
      <el-card class="box-card" shadow="hover">
        <div slot="header"><i class="el-icon-user"></i> 人群选取</div>
        <el-form-item label="选取方式" prop="crowd_source">
          <el-radio-group v-model="form.crowd_source" @change="onCrowdTypeChange">
            <el-radio :label="1">按门店选取</el-radio>
            <el-radio :label="2">按手机号导入</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 按门店选取 -->
        <template v-if="form.crowd_source === 1">
          <el-form-item
            v-if="showMiniapp"
            label="源小程序门店"
            prop="mp_store_ids"
          >
            <el-select
              v-model="form.mp_store_ids"
              filterable
              remote
              multiple
              reserve-keyword
              placeholder="搜索并选择源小程序门店（可多选）"
              :remote-method="(q) => searchStore(q, 'miniapp', 'sourceMiniappList')"
              :loading="sourceMiniappLoading"
              style="width: 500px"
            >
              <el-option
                v-for="item in sourceMiniappList"
                :key="item.store_id"
                :label="item.store_name"
                :value="item.store_id"
              />
            </el-select>
          </el-form-item>
          <el-form-item
            v-if="showPos"
            label="源POS门店"
            prop="pos_store_ids"
          >
            <el-select
              v-model="form.pos_store_ids"
              filterable
              remote
              multiple
              reserve-keyword
              placeholder="搜索并选择源POS门店（可多选）"
              :remote-method="(q) => searchStore(q, 'pos', 'sourcePosList')"
              :loading="sourcePosLoading"
              style="width: 500px"
            >
              <el-option
                v-for="item in sourcePosList"
                :key="item.store_id"
                :label="`${item.store_name}（柜台码: ${item.counter_code || '-'}）`"
                :value="item.store_id"
              />
            </el-select>
          </el-form-item>
        </template>

        <!-- 按手机号导入 -->
        <template v-if="form.crowd_source === 2">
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
              <el-button size="small" type="primary" icon="el-icon-upload2">选择文件</el-button>
              <div slot="tip" class="el-upload__tip">
                支持 .xlsx / .csv 格式，文件大小不超过 5MB
                <el-button type="text" size="small" @click.stop="downloadTemplate" style="margin-left: 12px">
                  <i class="el-icon-download"></i> 下载模板
                </el-button>
              </div>
            </el-upload>
            <div v-if="uploadResult" class="upload-result">
              <el-alert
                :title="`解析完成：共 ${uploadResult.total} 条，有效 ${uploadResult.valid} 条，无效 ${uploadResult.invalid} 条`"
                :type="uploadResult.invalid > 0 ? 'warning' : 'success'"
                :closable="false"
                show-icon
              />
            </div>
          </el-form-item>
        </template>

        <!-- 预览按钮放在人群选取区块内 -->
        <el-form-item label=" ">
          <el-button size="small" type="primary" plain :loading="previewLoading" icon="el-icon-view" @click="handlePreview">
            预览人群
          </el-button>
        </el-form-item>
      </el-card>

      <!-- 区块四：人群预览 -->
      <el-card v-if="previewVisible" class="box-card" shadow="hover">
        <div slot="header"><i class="el-icon-view"></i> 人群预览</div>
        <el-descriptions :column="3" border size="small" class="mb-16">
          <el-descriptions-item label="匹配用户总数">
            <span class="text-primary font-bold">{{ previewData.total || 0 }}</span>
          </el-descriptions-item>
          <el-descriptions-item v-if="showMiniapp" label="涉及未核销兑换券">
            <span class="text-danger font-bold">{{ previewData.gift_count || 0 }}</span> 张
          </el-descriptions-item>
          <el-descriptions-item v-if="showPos" label="有会员卡号">
            <span style="color:#67C23A">{{ previewData.has_member_code || 0 }}</span> 人
          </el-descriptions-item>
          <el-descriptions-item v-if="showPos" label="无会员卡号">
            <span class="text-warning">{{ previewData.no_member_code || 0 }}</span> 人
            <span v-if="previewData.no_member_code > 0" style="font-size:12px;color:#909399">（将跳过POS转移）</span>
          </el-descriptions-item>
        </el-descriptions>

        <el-table
          :data="previewData.list || []"
          border
          size="mini"
          max-height="400"
          style="width: 100%; margin-top: 12px"
          empty-text="暂无预览数据"
        >
          <el-table-column prop="phone" label="手机号" width="130" align="center">
            <template slot-scope="{ row }">{{ maskPhone(row.phone) }}</template>
          </el-table-column>
          <el-table-column prop="name" label="姓名" width="100" align="center" />
          <el-table-column prop="member_code" label="会员卡号" width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="mp_store_name" label="当前门店" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="gift_count" label="未核销券数" width="100" align="center">
            <template slot-scope="{ row }">
              <span :style="{ color: row.gift_count > 0 ? '#F56C6C' : '' }">{{ row.gift_count || 0 }}</span>
            </template>
          </el-table-column>
        </el-table>
        <div v-if="(previewData.list || []).length >= 100" class="preview-tip">
          <i class="el-icon-info"></i> 仅展示前 100 条记录
        </div>
      </el-card>

      <!-- 区块四：目标门店（预览后再选） -->
      <el-card class="box-card" shadow="hover">
        <div slot="header"><i class="el-icon-office-building"></i> 目标门店</div>
        <el-form-item
          v-if="showMiniapp"
          label="目标小程序门店"
          prop="target_mp_store_id"
        >
          <el-select
            v-model="form.target_mp_store_id"
            filterable
            remote
            reserve-keyword
            placeholder="搜索小程序门店"
            :remote-method="(q) => searchStore(q, 'miniapp', 'targetMiniappList')"
            :loading="targetMiniappLoading"
            style="width: 400px"
            @change="onTargetMiniappChange"
          >
            <el-option
              v-for="item in targetMiniappList"
              :key="item.store_id"
              :label="item.store_name"
              :value="item.store_id"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          v-if="showPos"
          label="目标POS门店"
          prop="target_pos_store_id"
        >
          <el-select
            v-model="form.target_pos_store_id"
            filterable
            remote
            reserve-keyword
            placeholder="搜索POS门店"
            :remote-method="(q) => searchStore(q, 'pos', 'targetPosList')"
            :loading="targetPosLoading"
            style="width: 400px"
            @change="onTargetPosChange"
          >
            <el-option
              v-for="item in targetPosList"
              :key="item.store_id"
              :label="`${item.store_name}（柜台码: ${item.counter_code || '-'}）`"
              :value="item.store_id"
            />
          </el-select>
        </el-form-item>
      </el-card>
    </el-form>

    <!-- 底部操作 -->
    <div class="footer-actions">
      <el-button size="small" @click="goBack">取消</el-button>
      <el-button
        size="small"
        type="primary"
        :disabled="!previewVisible"
        :loading="submitLoading"
        @click="handleSubmit"
      >
        提交执行
      </el-button>
    </div>

    <!-- 二次确认弹窗 -->
    <el-dialog
      :visible.sync="confirmDialogVisible"
      title="确认执行转移"
      width="520px"
      :close-on-click-modal="false"
    >
      <el-descriptions :column="1" border size="small">
        <el-descriptions-item label="转移模式">
          <el-tag
            :type="modeTagType"
            :style="form.transfer_mode === 3 ? purpleStyle : {}"
            size="mini"
          >
            {{ modeLabel }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item v-if="showMiniapp" label="目标小程序门店">
          {{ targetMiniappName || '-' }}
        </el-descriptions-item>
        <el-descriptions-item v-if="showPos" label="目标POS门店">
          {{ targetPosName || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="转移人数">
          <span class="text-primary font-bold">{{ previewData.total || 0 }}</span> 人
        </el-descriptions-item>
        <el-descriptions-item label="涉及兑换券数">
          <span class="text-danger">{{ previewData.gift_count || 0 }}</span> 张
        </el-descriptions-item>
      </el-descriptions>
      <div class="confirm-warning">
        <i class="el-icon-warning" style="color: #E6A23C"></i>
        转移操作执行后不可撤销，请确认信息无误后再执行。
      </div>
      <span slot="footer">
        <el-button size="small" @click="confirmDialogVisible = false">取消</el-button>
        <el-button size="small" type="primary" :loading="submitLoading" @click="doSubmit">
          确认执行
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

const MODE_MAP = { 1: '小程序门店转移', 2: 'POS门店转移', 3: '双转移' }
const MODE_TAG = { 1: '', 2: 'warning', 3: '' }

export default {
  data() {
    return {
      form: {
        task_name: '',
        transfer_mode: 1,
        remark: '',
        target_mp_store_id: '',
        target_pos_store_id: '',
        crowd_source: 1,
        mp_store_ids: [],
        pos_store_ids: [],
        phones: []
      },
      rules: {
        task_name: [
          { required: true, message: '请输入任务名称', trigger: 'blur' },
          { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
        ],
        transfer_mode: [
          { required: true, message: '请选择转移模式', trigger: 'change' }
        ],
        target_mp_store_id: [
          { required: true, message: '请选择目标小程序门店', trigger: 'change' }
        ],
        target_pos_store_id: [
          { required: true, message: '请选择目标POS门店', trigger: 'change' }
        ],
        crowd_source: [
          { required: true, message: '请选择人群选取方式', trigger: 'change' }
        ]
      },
      // 目标门店搜索列表
      targetMiniappList: [],
      targetMiniappLoading: false,
      targetMiniappName: '',
      targetPosList: [],
      targetPosLoading: false,
      targetPosName: '',
      // 源门店搜索列表
      sourceMiniappList: [],
      sourceMiniappLoading: false,
      sourcePosList: [],
      sourcePosLoading: false,
      // 文件上传
      fileList: [],
      uploadResult: null,
      // 预览
      previewVisible: false,
      previewLoading: false,
      previewData: {},
      // 确认弹窗
      confirmDialogVisible: false,
      submitLoading: false,
      purpleStyle: { backgroundColor: '#722ed1', borderColor: '#722ed1', color: '#fff' }
    }
  },
  computed: {
    showMiniapp() {
      return this.form.transfer_mode === 1 || this.form.transfer_mode === 3
    },
    showPos() {
      return this.form.transfer_mode === 2 || this.form.transfer_mode === 3
    },
    modeLabel() {
      return MODE_MAP[this.form.transfer_mode] || '-'
    },
    modeTagType() {
      return MODE_TAG[this.form.transfer_mode] || 'info'
    }
  },
  methods: {
    // 门店搜索
    searchStore(query, storeType, listKey) {
      if (!query || query.length < 1) return
      const loadingKey = listKey.replace('List', 'Loading')
      this[loadingKey] = true
      mrzzapi.storeTransfer.searchStore({
        keyword: query,
        type: storeType === 'miniapp' ? 'mp' : 'pos'
      }).then(res => {
        this[loadingKey] = false
        if (res.code === 1 || res.code === 200) {
          this[listKey] = res.data || []
        }
      }).catch(() => {
        this[loadingKey] = false
      })
    },
    onTargetMiniappChange(val) {
      const item = this.targetMiniappList.find(i => i.store_id === val)
      this.targetMiniappName = item ? item.store_name : ''
    },
    onTargetPosChange(val) {
      const item = this.targetPosList.find(i => i.store_id === val)
      this.targetPosName = item ? `${item.store_name}（柜台码: ${item.counter_code || '-'}）` : ''
    },
    // 转移模式切换
    onModeChange() {
      // 重置不相关字段
      if (!this.showMiniapp) {
        this.form.target_mp_store_id = ''
        this.form.mp_store_ids = []
        this.targetMiniappName = ''
      }
      if (!this.showPos) {
        this.form.target_pos_store_id = ''
        this.form.pos_store_ids = []
        this.targetPosName = ''
      }
      this.previewVisible = false
      this.previewData = {}
    },
    // 人群选取方式切换
    onCrowdTypeChange() {
      this.form.mp_store_ids = []
      this.form.pos_store_ids = []
      this.form.phones = []
      this.fileList = []
      this.uploadResult = null
      this.previewVisible = false
      this.previewData = {}
    },
    // 文件上传
    beforeUpload(file) {
      const isValidType = /\.(xlsx|csv)$/i.test(file.name)
      if (!isValidType) {
        this.$message.error('仅支持 .xlsx 和 .csv 格式文件')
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
      const formData = new FormData()
      formData.append('file', file)
      mrzzapi.storeTransfer.uploadPhones(formData).then(res => {
        if (res.code === 1 || res.code === 200) {
          const phones = (res.data && Array.isArray(res.data.phones)) ? res.data.phones : []
          if (phones.length === 0) {
            this.$message.warning('文件解析后无有效手机号，请检查文件内容')
            this.form.phones = []
            this.uploadResult = null
            this.fileList = []
            this.previewVisible = false
            this.previewData = {}
            return
          }
          this.form.phones = phones
          this.uploadResult = {
            total: phones.length,
            valid: phones.length,
            invalid: 0
          }
          this.fileList = [{ name: file.name, url: '' }]
          this.$message.success('文件上传解析成功')
        } else {
          this.$message.error(res.msg || '上传失败')
          this.form.phones = []
          this.uploadResult = null
          this.fileList = []
          this.previewVisible = false
          this.previewData = {}
        }
      }).catch(() => {
        this.$message.error('文件上传失败')
        this.form.phones = []
        this.uploadResult = null
        this.fileList = []
        this.previewVisible = false
        this.previewData = {}
      })
    },
    handleUploadRemove() {
      this.fileList = []
      this.uploadResult = null
      this.form.phones = []
      this.previewVisible = false
      this.previewData = {}
    },
    handleExceed() {
      this.$message.warning('只能上传 1 个文件，请先删除已有文件')
    },
    downloadTemplate() {
      mrzzapi.storeTransfer.downloadTemplate().then(res => {
        const link = document.createElement('a')
        const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        link.style.display = 'none'
        link.href = URL.createObjectURL(blob)
        link.download = '手机号导入模板.xlsx'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }).catch(() => {
        this.$message.error('下载模板失败')
      })
    },
    // 预览人群
    handlePreview() {
      // 预览只需校验人群来源，不需要目标门店
      if (this.form.crowd_source === 1) {
        const hasMiniSrc = this.showMiniapp && this.form.mp_store_ids.length > 0
        const hasPosSrc = this.showPos && this.form.pos_store_ids.length > 0
        if (!hasMiniSrc && !hasPosSrc) {
          this.$message.warning('请至少选择一个源门店')
          return
        }
      }
      if (this.form.crowd_source === 2 && (!Array.isArray(this.form.phones) || this.form.phones.length === 0)) {
        this.$message.warning('请先上传手机号文件')
        return
      }

      this.previewLoading = true
      const params = this.buildParams()
      mrzzapi.storeTransfer.previewCrowd(params).then(res => {
        this.previewLoading = false
        if (res.code === 1 || res.code === 200) {
          this.previewData = res.data || {}
          this.previewVisible = true
        } else {
          this.$message.error(res.msg || '预览失败')
        }
      }).catch(() => {
        this.previewLoading = false
        this.$message.error('预览人群请求异常')
      })
    },
    // 提交执行
    handleSubmit() {
      if (!this.form.task_name || this.form.task_name.length < 2) {
        this.$message.warning('请先填写任务名称（至少2个字）')
        return
      }
      if (this.showMiniapp && !this.form.target_mp_store_id) {
        this.$message.warning('请选择目标小程序门店')
        return
      }
      if (this.showPos && !this.form.target_pos_store_id) {
        this.$message.warning('请选择目标POS门店')
        return
      }
      if (!this.previewVisible) {
        this.$message.warning('请先预览人群')
        return
      }
      if (!this.previewData.total || this.previewData.total === 0) {
        this.$message.warning('没有匹配到可转移的用户')
        return
      }
      this.confirmDialogVisible = true
    },
    doSubmit() {
      this.submitLoading = true
      const params = this.buildParams()
      mrzzapi.storeTransfer.createAndExecute(params).then(res => {
        this.submitLoading = false
        if (res.code === 1 || res.code === 200) {
          this.$message.success('转移任务已创建并开始执行')
          this.confirmDialogVisible = false
          const taskId = res.data && res.data.task_id ? res.data.task_id : ''
          if (taskId) {
            this.$router.push(`/storeManage/storeTransfer/detail/${taskId}`)
          } else {
            this.$router.push('/storeManage/storeTransfer/index')
          }
        } else {
          this.$message.error(res.msg || '提交失败')
        }
      }).catch(() => {
        this.submitLoading = false
        this.$message.error('提交执行请求异常')
      })
    },
    buildParams() {
      const p = {
        task_name: this.form.task_name,
        transfer_mode: this.form.transfer_mode,
        remark: this.form.remark,
        crowd_source: this.form.crowd_source
      }
      if (this.showMiniapp) {
        p.target_mp_store_id = this.form.target_mp_store_id
      }
      if (this.showPos) {
        p.target_pos_store_id = this.form.target_pos_store_id
      }
      if (this.form.crowd_source === 1) {
        if (this.showMiniapp) {
          p.mp_store_ids = this.form.mp_store_ids
        }
        if (this.showPos) {
          p.pos_store_ids = this.form.pos_store_ids
        }
      } else {
        p.phones = this.form.phones
      }
      return p
    },
    // 手机号脱敏
    maskPhone(phone) {
      if (!phone) return '-'
      const str = String(phone)
      if (str.length >= 7) {
        return str.substring(0, 3) + '****' + str.substring(str.length - 4)
      }
      return str
    },
    goBack() {
      this.$router.push('/storeManage/storeTransfer/index')
    }
  }
}
</script>

<style lang="scss" scoped>
.store-transfer-create {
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

      i {
        margin-right: 6px;
        color: #409EFF;
      }
    }
  }

  .upload-result {
    margin-top: 10px;
  }

  .mb-16 {
    margin-bottom: 16px;
  }

  .text-primary {
    color: #409EFF;
  }

  .text-warning {
    color: #E6A23C;
  }

  .text-danger {
    color: #F56C6C;
  }

  .font-bold {
    font-weight: 600;
  }

  .preview-tip {
    margin-top: 8px;
    font-size: 12px;
    color: #909399;
  }

  .footer-actions {
    padding: 16px 20px;
    background: #fff;
    border-top: 1px solid #ebeef5;
    text-align: right;
    position: sticky;
    bottom: 0;
    z-index: 10;
  }

  .confirm-warning {
    margin-top: 16px;
    padding: 10px 16px;
    background: #fdf6ec;
    border-radius: 4px;
    color: #E6A23C;
    font-size: 13px;

    i {
      margin-right: 6px;
    }
  }
}
</style>
