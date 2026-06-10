<template>
  <div class="wecom-user">
    <div class="title">成员管理</div>

    <div class="stat-cards">
      <div class="stat-card">
        <div class="stat-value">{{ stats.wecom_total }}</div>
        <div class="stat-label">企微成员</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ stats.wecom_registered }}<span class="stat-rate">{{ stats.wecom_reg_rate }}%</span></div>
        <div class="stat-label">已注册小程序</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ stats.mini_guide_total }}</div>
        <div class="stat-label">小程序导购</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ stats.guide_bind_wecom }}</div>
        <div class="stat-label">导购绑定企微</div>
      </div>
      <div class="stat-card highlight">
        <div class="stat-value">{{ stats.overlap }}</div>
        <div class="stat-label">双端重合</div>
      </div>
    </div>

    <xt-table-page
      ref="tableRef"
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="成员列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-select v-model="filterDeptId" placeholder="部门筛选" size="mini" clearable filterable @change="onFilterChange" style="width: 160px; margin-right: 8px;">
          <el-option v-for="d in deptList" :key="d.id" :label="d.name" :value="d.id" />
        </el-select>
        <el-select v-model="filterQrStatus" placeholder="二维码状态" size="mini" clearable @change="onFilterChange" style="width: 140px; margin-right: 8px;">
          <el-option label="已生成" value="generated" />
          <el-option label="未生成" value="pending" />
        </el-select>
        <el-button size="mini" type="primary" icon="el-icon-plus" @click="openForm()">新增成员</el-button>
        <el-button size="mini" icon="el-icon-refresh" :loading="syncing" @click="syncUserData">
          {{ syncing ? '同步中...' : '同步成员' }}
        </el-button>
        <el-button size="mini" icon="el-icon-download" :loading="exporting" @click="exportData">
          {{ exporting ? '导出中...' : '导出' }}
        </el-button>
      </template>
    </xt-table-page>

    <!-- 新增/编辑弹窗 -->
    <el-dialog :title="formMode === 'create' ? '新增成员' : '编辑成员'" :visible.sync="formVisible" width="500px" :close-on-click-modal="false">
      <el-form :model="form" :rules="formRules" ref="formRef" label-width="80px" size="small">
        <el-form-item label="UserID" prop="userid">
          <el-input v-model="form.userid" :disabled="formMode === 'edit'" placeholder="企业内唯一标识" />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="部门" prop="department">
          <el-select v-model="form.department" multiple placeholder="选择部门" style="width: 100%;">
            <el-option v-for="d in deptList" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="手机号" prop="mobile">
          <el-input v-model="form.mobile" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" />
        </el-form-item>
        <el-form-item label="职位">
          <el-input v-model="form.position" />
        </el-form-item>
        <el-form-item label="性别">
          <el-radio-group v-model="form.gender">
            <el-radio :label="1">男</el-radio>
            <el-radio :label="2">女</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button size="small" @click="formVisible = false">取消</el-button>
        <el-button size="small" type="primary" :loading="formLoading" @click="submitForm">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import XtTablePage from '_c/XtTablePage/index'

export default {
  name: 'wecom_user_index',
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: 'wecom_user_index' },
      pageOptions: { currpage: 1, pagesize: 10 },
      syncing: false,
      exporting: false,
      stats: { wecom_total: 0, wecom_registered: 0, wecom_reg_rate: 0, mini_guide_total: 0, guide_bind_wecom: 0, overlap: 0 },
      deptList: [],
      filterDeptId: '',
      filterQrStatus: '',
      formVisible: false,
      formMode: 'create',
      formLoading: false,
      form: { userid: '', name: '', department: [], mobile: '', email: '', position: '', gender: 1 },
      formRules: {
        userid: [{ required: true, message: '请输入UserID', trigger: 'blur' }],
        name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
        department: [{ required: true, message: '请选择部门', trigger: 'change', type: 'array', min: 1 }]
      }
    }
  },
  computed: {
    columns() {
      const that = this
      return [
        { title: 'UserID', key: 'userid', width: 150, align: 'center', searchable: true, showOverflowTooltip: true },
        { title: '姓名', key: 'name', width: 90, align: 'center', searchable: true },
        {
          title: '上级部门', key: 'parent_dept_name', width: 120, align: 'center',
          formatter: (row) => row.parent_dept_name || '/'
        },
        {
          title: '部门', key: 'department', minWidth: 160, align: 'center',
          formatter: (row) => that.getDeptNames(row.department)
        },
        { title: '职位', key: 'position', width: 120, align: 'center', showOverflowTooltip: true },
        { title: '手机', key: 'mobile', width: 130, align: 'center' },
        {
          title: '状态', key: 'status', width: 80, align: 'center',
          searchable: true,
          selectlist: [
            { name: '已激活', value: '1' },
            { name: '已禁用', value: '2' },
            { name: '未激活', value: '4' }
          ],
          formatter: (row) => {
            if (row.status == 1) return '<span class="status-tag status-tag--success">激活</span>'
            if (row.status == 2) return '<span class="status-tag status-tag--danger">禁用</span>'
            if (row.status == 4) return '<span class="status-tag status-tag--info">未激活</span>'
            return '-'
          }
        },
        {
          title: '战区', key: 'mini_store_sell_group', width: 100, align: 'center',
          formatter: (row) => row.mini_store_sell_group ? row.mini_store_sell_group.replace(/【百货\d{4}】/, '') : '<span style="color:#C0C4CC">-</span>'
        },
        {
          title: '大区', key: 'mini_store_region', width: 100, align: 'center',
          formatter: (row) => row.mini_store_region ? row.mini_store_region.replace(/【百货\d{4}】/, '') : '<span style="color:#C0C4CC">-</span>'
        },
        {
          title: '省份', key: 'mini_store_province', width: 100, align: 'center',
          formatter: (row) => row.mini_store_province ? row.mini_store_province.replace(/【百货\d{4}】/, '') : '<span style="color:#C0C4CC">-</span>'
        },
        {
          title: '代理商', key: 'mini_store_city_group', width: 120, align: 'center', showOverflowTooltip: true,
          formatter: (row) => row.mini_store_city_group ? row.mini_store_city_group.replace(/【百货\d{4}】/, '') : '<span style="color:#C0C4CC">-</span>'
        },
        {
          title: '小程序门店', key: 'mini_store_name', minWidth: 140, showOverflowTooltip: true,
          formatter: (row) => row.mini_store_name || '<span style="color:#C0C4CC">未关联</span>'
        },
        {
          title: '小程序角色', key: 'mini_role', width: 90, align: 'center',
          formatter: (row) => {
            if (!row.mini_role) return '<span style="color:#C0C4CC">-</span>'
            const colors = { '导购': 'success', '店长': 'warning', '督导': '', '培训师': 'info' }
            const type = colors[row.mini_role] || 'info'
            return '<span class="status-tag status-tag--' + type + '">' + row.mini_role + '</span>'
          }
        },
        {
          title: '客户联系', key: 'follow_user', width: 90, align: 'center',
          searchable: true,
          selectlist: [
            { name: '已配置', value: '1' },
            { name: '未配置', value: '0' }
          ],
          // ISSUE-158 AC-5: 列头 tooltip 字面落 follow_user 字段语义（DDL COMMENT 同义）
          renderHeader: (h, { column }) => {
            return h('el-tooltip', {
              props: {
                content: '企微「客户联系」应用使用范围授予态（1=已授予 / 0=未授予），与该成员实际客户数无关',
                placement: 'top',
                effect: 'dark'
              }
            }, [
              h('span', [
                column.label,
                h('i', { class: 'el-icon-question', style: { marginLeft: '4px', color: '#909399', cursor: 'help' }})
              ])
            ])
          },
          formatter: (row) => {
            if (row.follow_user) return '<span class="status-tag status-tag--success">已配置</span>'
            return '<span class="status-tag status-tag--info">未配置</span>'
          }
        },
        {
          // ISSUE-158 AC-4: 关联客户列追加 stale badge（last_synced 相对今为 ≤24h/≤72h/>72h/null 四态）
          title: '关联客户', key: 'contact_count', width: 130, align: 'center',
          render: (h, params) => {
            const row = params.row
            const n = row.contact_count || 0
            const countNode = n > 0
              ? h('span', { style: { color: '#409EFF', fontWeight: 600 }}, n)
              : h('span', { style: { color: '#C0C4CC' }}, '0')
            const badge = that.deriveStaleBadge(row.last_synced)
            const badgeNode = h('el-tooltip', {
              props: { content: badge.tooltip, placement: 'top', effect: 'dark' }
            }, [
              h('span', { class: badge.className }, badge.text)
            ])
            return h('div', [countNode, badgeNode])
          }
        },
        {
          title: '第一关联', key: 'first_contact_count', width: 90, align: 'center',
          formatter: (row) => {
            const n = row.first_contact_count || 0
            const total = row.contact_count || 0
            if (n > 0) return '<span style="color:#E6A23C;font-weight:600">' + n + '</span>' + (total > 0 ? '<span style="color:#909399;font-size:11px">/' + total + '</span>' : '')
            return '<span style="color:#C0C4CC">0</span>'
          }
        },
        {
          title: '小程序客户', key: 'mini_contact_count', width: 100, align: 'center',
          formatter: (row) => {
            const n = row.mini_contact_count || 0
            const total = row.contact_count || 0
            if (n > 0) return '<span style="color:#67C23A;font-weight:600">' + n + '</span>' + (total > 0 ? '<span style="color:#909399;font-size:11px">/' + total + '</span>' : '')
            return '<span style="color:#C0C4CC">0</span>'
          }
        },
        {
          title: 'POS会员', key: 'pos_member_count', width: 90, align: 'center',
          formatter: (row) => {
            const n = row.pos_member_count || 0
            const mini = row.mini_contact_count || 0
            if (n > 0) return '<span style="color:#E6A23C;font-weight:600">' + n + '</span>' + (mini > 0 ? '<span style="color:#909399;font-size:11px">/' + mini + '</span>' : '')
            return '<span style="color:#C0C4CC">0</span>'
          }
        },
        {
          title: '企微授权', key: 'oauth_done', width: 90, align: 'center',
          searchable: true,
          selectlist: [
            { name: '已授权', value: '1' },
            { name: '未授权', value: '0' }
          ],
          formatter: (row) => {
            if (row.oauth_done) return '<span class="status-tag status-tag--success">已授权</span>'
            return '<span class="status-tag status-tag--info">未授权</span>'
          }
        },
        {
          // 企业微信"联系我"二维码列。
          // TODO: 待 ISSUE-095 后端确认字段名（当前假设 contact_way_qr_code，与 DB snake_case 一致；
          //       若实际返回 qr_code / qrCode，请同步调整 row.contact_way_qr_code 的引用点）
          title: '企业微信二维码', key: 'contact_way_qr_code', width: 130, align: 'center',
          render: (h, params) => {
            const row = params.row
            // 未授权 → 占位"-"
            if (!row.oauth_done) {
              return h('span', { style: { color: '#C0C4CC' } }, '-')
            }
            // 已授权但未生成 → 灰色占位
            if (!row.contact_way_qr_code) {
              return h('span', { style: { color: '#999', fontSize: '12px' } }, '未生成')
            }
            // 已生成 → 缩略图（可点击预览）+ 右下角复制链接 icon
            return h('div', { class: 'qr-cell' }, [
              h('el-image', {
                class: 'qr-thumb',
                props: {
                  src: row.contact_way_qr_code,
                  previewSrcList: [row.contact_way_qr_code],
                  fit: 'cover'
                }
              }),
              h('el-tooltip', {
                props: { content: '复制图片链接', placement: 'top', effect: 'dark' }
              }, [
                h('i', {
                  class: 'el-icon-document-copy qr-copy-btn',
                  on: {
                    click: (e) => {
                      e.stopPropagation()
                      that.handleCopyQrUrl(row.contact_way_qr_code)
                    }
                  }
                })
              ])
            ])
          }
        },
        {
          title: '小程序注册', key: 'mini_registered', width: 90, align: 'center',
          searchable: true,
          selectlist: [
            { name: '已注册', value: '1' },
            { name: '未注册', value: '0' }
          ],
          formatter: (row) => {
            if (row.mini_registered) return '<span class="status-tag status-tag--success">已注册</span>'
            return '<span class="status-tag status-tag--info">未注册</span>'
          }
        },
        {
          title: '操作', key: 'action', width: 220, align: 'center',
          render: (h, params) => {
            const row = params.row
            const showGenerate = row.oauth_done == 1 && !row.contact_way_qr_code
            const children = []
            if (showGenerate) {
              children.push(h('el-button', {
                props: {
                  size: 'mini',
                  type: 'text',
                  loading: !!row._qrGenerating
                },
                on: { click: () => that.handleGenerateQrCode(row) }
              }, '生成二维码'))
            }
            children.push(h('el-button', { props: { size: 'mini', type: 'text' }, on: { click: () => that.openForm(row) } }, '编辑'))
            children.push(h('el-button', {
              props: { size: 'mini', type: 'text' },
              on: { click: () => that.toggleEnable(row) }
            }, row.status == 1 ? '禁用' : '启用'))
            children.push(h('el-button', {
              props: { size: 'mini', type: 'text' },
              style: { color: '#F56C6C' },
              on: { click: () => that.handleDelete(row) }
            }, '删除'))
            return h('div', children)
          }
        }
      ]
    }
  },
  created() {
    this.fetchDepts()
    this.fetchStats()
  },
  methods: {
    // ISSUE-158 AC-4: 根据 last_synced 字段派生 stale badge（4 态字面落地，per Plan v2 §4）
    // last_synced 来源后端 SQL JOIN MAX(synced_at) FROM osm_wecom_external_follow，可能为 null
    deriveStaleBadge(last_synced) {
      if (last_synced === null || last_synced === undefined || last_synced === '') {
        return { className: 'stale-badge stale-grey', text: '未同步', tooltip: '该成员从未同步过客户联系数据' }
      }
      const ts = new Date(String(last_synced).replace(' ', 'T') + '+08:00').getTime()
      if (isNaN(ts)) {
        return { className: 'stale-badge stale-grey', text: '未同步', tooltip: '同步时间格式异常' }
      }
      const hours = (Date.now() - ts) / 3600000
      if (hours <= 24) return { className: 'stale-badge stale-green', text: '近', tooltip: '最近同步：' + last_synced }
      if (hours <= 72) return { className: 'stale-badge stale-yellow', text: '≤72h', tooltip: '最近同步：' + last_synced }
      return { className: 'stale-badge stale-red', text: '陈旧', tooltip: '最近同步：' + last_synced }
    },
    getDatas() {
      this.$store.commit('user/SET_TABLELOADING', true)
      mrzzapi._z.wecom.getUserList({
        page: this.pageOptions.currpage,
        pageSize: this.pageOptions.pagesize,
        department_id: this.filterDeptId || '',
        keyword: this.pageOptions.name || this.$route.query.name || '',
        userid: this.pageOptions.userid || this.$route.query.userid || '',
        oauth_done: this.pageOptions.oauth_done || '',
        mini_registered: this.pageOptions.mini_registered || '',
        status: this.pageOptions.status || '',
        follow_user: this.pageOptions.follow_user || '',
        qr_status: this.filterQrStatus || ''
      }).then(res => {
        this.$store.commit('user/SET_TABLELOADING', false)
        if (res.code == 200) {
          this.datas = res.data.data || []
          this.total = res.data.total || 0
        }
      })
    },
    getData(val) {
      if (val) {
        this.pageOptions = val
        this.getDatas()
      }
    },
    onFilterChange() {
      this.pageOptions.currpage = 1
      this.getDatas()
    },
    fetchStats() {
      mrzzapi._z.wecom.getUserStats().then(res => {
        if (res.code == 200) this.stats = res.data
      })
    },
    fetchDepts() {
      mrzzapi._z.wecom.getDepartmentList().then(res => {
        if (res.code == 200) this.deptList = res.data || []
      })
    },
    syncUserData() {
      this.syncing = true
      mrzzapi._z.wecom.syncUsers().then(res => {
        this.syncing = false
        if (res.code == 200) { this.$message.success('同步完成: ' + res.data.count + ' 个成员'); this.getDatas() }
        else this.$message.error(res.msg || '同步失败')
      }).catch(() => { this.syncing = false })
    },
    exportData() {
      // 直接打开后端 URL 触发浏览器原生下载（兼容 Safari 15.6+）
      var baseUrl = 'https://mrzz.osmyxy.com/api/'
      var token = document.cookie.replace(/(?:(?:^|.*;\s*)Mrzz-Token\s*=\s*([^;]*).*$)|^.*$/, '$1')
      var params = ['token=' + encodeURIComponent(token)]
      if (this.filterDeptId) params.push('department_id=' + this.filterDeptId)
      if (this.pageOptions.userid || this.$route.query.userid) params.push('userid=' + encodeURIComponent(this.pageOptions.userid || this.$route.query.userid))
      if (this.pageOptions.name || this.$route.query.name) params.push('keyword=' + encodeURIComponent(this.pageOptions.name || this.$route.query.name))
      window.open(baseUrl + 'wechat_official.wecom_manage/exportUsers?' + params.join('&'), '_blank')
    },
    getDeptNames(deptJson) {
      try {
        return JSON.parse(deptJson || '[]').map(id => { const d = this.deptList.find(dept => dept.id == id); return d ? d.name : id }).join(', ')
      } catch (e) { return deptJson }
    },
    openForm(row) {
      if (row) {
        this.formMode = 'edit'
        let dept = []
        try { dept = JSON.parse(row.department || '[]') } catch (e) { dept = [] }
        this.form = {
          userid: row.userid, name: row.name, department: dept,
          mobile: row.mobile || '', email: row.email || '',
          position: row.position || '', gender: row.gender || 1
        }
      } else {
        this.formMode = 'create'
        this.form = { userid: '', name: '', department: [], mobile: '', email: '', position: '', gender: 1 }
      }
      this.formVisible = true
      this.$nextTick(() => { this.$refs.formRef && this.$refs.formRef.clearValidate() })
    },
    submitForm() {
      this.$refs.formRef.validate(valid => {
        if (!valid) return
        if (!this.form.mobile && !this.form.email) {
          this.$message.warning('手机号和邮箱至少填一个')
          return
        }
        this.formLoading = true
        const params = { ...this.form, department: JSON.stringify(this.form.department) }
        const api = this.formMode === 'create' ? mrzzapi._z.wecom.createUser : mrzzapi._z.wecom.updateUser
        api(params).then(res => {
          this.formLoading = false
          if (res.code == 200) {
            this.$message.success(this.formMode === 'create' ? '创建成功' : '更新成功')
            this.formVisible = false
            this.getDatas()
          } else {
            this.$message.error(res.msg || '操作失败')
          }
        }).catch(() => { this.formLoading = false })
      })
    },
    toggleEnable(row) {
      const newEnable = row.status == 1 ? 0 : 1
      const text = newEnable ? '启用' : '禁用'
      this.$confirm(`确认${text}成员 ${row.name}？`, '提示', { type: 'warning' }).then(() => {
        mrzzapi._z.wecom.updateUser({ userid: row.userid, enable: newEnable }).then(res => {
          if (res.code == 200) { this.$message.success(`${text}成功`); this.getDatas() }
          else this.$message.error(res.msg || '操作失败')
        })
      }).catch(() => {})
    },
    handleDelete(row) {
      this.$confirm(`确认删除成员 ${row.name}（${row.userid}）？此操作不可恢复！`, '警告', { type: 'error', confirmButtonText: '确认删除' }).then(() => {
        mrzzapi._z.wecom.deleteUser({ userid: row.userid }).then(res => {
          if (res.code == 200) { this.$message.success('删除成功'); this.getDatas() }
          else this.$message.error(res.msg || '删除失败')
        })
      }).catch(() => {})
    },
    // 生成企业微信"联系我"二维码（ContactWay）。
    // 后端会调用 WeWork API 生成永久二维码并回写 wecom_user.contact_way_qr_code 字段。
    handleGenerateQrCode(row) {
      this.$confirm(`确认为「${row.name}」（${row.userid}）生成企业微信联系二维码？`, '提示', { type: 'warning' }).then(() => {
        this.$set(row, '_qrGenerating', true)
        mrzzapi._z.wecom.generateContactWayQrCode({ userid: row.userid }).then(res => {
          this.$set(row, '_qrGenerating', false)
          // 兼容 FastAdmin (code:1) 与本仓库 wecom 命名空间惯用的 code:200
          if (res.code == 200 || res.code == 1) {
            this.$message.success('二维码已生成')
            this.getDatas()
          } else {
            this.$message.error(res.msg || '生成失败')
          }
        }).catch(e => {
          this.$set(row, '_qrGenerating', false)
          this.$message.error('生成请求异常: ' + ((e && e.message) || e || ''))
        })
      }).catch(() => {})
    },
    // 复制二维码图片链接到剪贴板，兼容 navigator.clipboard 不可用的旧浏览器。
    handleCopyQrUrl(url) {
      if (!url) return
      const fallback = () => {
        const ta = document.createElement('textarea')
        ta.value = url
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        try { document.execCommand('copy'); this.$message.success('已复制') } catch (e) { this.$message.error('复制失败') }
        document.body.removeChild(ta)
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(() => this.$message.success('已复制')).catch(fallback)
      } else {
        fallback()
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.wecom-user {
  padding: 0 14px;
  .title { font-size: 16px; font-weight: 600; margin-bottom: 16px; }

  .stat-cards {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
  }

  .stat-card {
    flex: 1;
    background: #fff;
    border: 1px solid #EBEEF5;
    border-radius: 6px;
    padding: 14px 16px;
    text-align: center;

    &.highlight {
      border-color: #409EFF;
      background: #F0F7FF;
    }

    .stat-value {
      font-size: 26px;
      font-weight: 700;
      color: #409EFF;
      line-height: 1.2;
    }

    .stat-rate {
      font-size: 13px;
      font-weight: 400;
      color: #67C23A;
      margin-left: 6px;
    }

    .stat-label {
      font-size: 12px;
      color: #909399;
      margin-top: 4px;
    }
  }

  // 企微二维码缩略图单元格
  .qr-cell {
    position: relative;
    display: inline-block;
    line-height: 0;
  }

  .qr-thumb {
    width: 80px;
    height: 80px;
    border-radius: 4px;
    cursor: pointer;
    overflow: hidden;
    transition: box-shadow 0.2s ease-out;
    border: 1px solid #EBEEF5;

    &:hover {
      box-shadow: 0 2px 8px rgba(64, 158, 255, 0.25);
    }

    ::v-deep img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  // ISSUE-158 AC-4: stale badge 4 态（绿"近" / 黄"≤72h" / 红"陈旧" / 灰"未同步"）
  .stale-badge {
    display: inline-block;
    margin-left: 6px;
    padding: 0 6px;
    border-radius: 8px;
    font-size: 11px;
    line-height: 16px;
    vertical-align: middle;
  }
  .stale-green  { background: #f0f9eb; color: #67c23a; }
  .stale-yellow { background: #fdf6ec; color: #e6a23c; }
  .stale-red    { background: #fef0f0; color: #f56c6c; }
  .stale-grey   { background: #f4f4f5; color: #909399; }

  .qr-copy-btn {
    position: absolute;
    right: -2px;
    bottom: -2px;
    width: 22px;
    height: 22px;
    line-height: 22px;
    text-align: center;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.95);
    color: #409EFF;
    font-size: 13px;
    cursor: pointer;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18);
    transition: background 0.15s ease-out, color 0.15s ease-out;

    &:hover {
      background: #409EFF;
      color: #fff;
    }
  }
}
</style>
