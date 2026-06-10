<template>
  <div class="wecom-dept">
    <div class="title">部门管理</div>
    <div class="dept-toolbar">
      <el-button size="small" type="primary" icon="el-icon-refresh" :loading="syncing" @click="syncDepts">
        {{ syncing ? '同步中...' : '同步部门' }}
      </el-button>
      <el-button size="small" type="success" icon="el-icon-magic-stick" :loading="autoMatching" @click="onAutoMatchAll">
        {{ autoMatching ? '匹配中...' : '预匹配全部叶子部门' }}
      </el-button>
      <el-button size="small" type="warning" icon="el-icon-delete" :loading="staleLoading" @click="onCleanStale">
        清理脏绑定
      </el-button>
      <span class="bind-summary">
        <span>共 {{ deptList.length }} 个部门</span>
        <span class="sep">·</span>
        <span>叶子 {{ bindSummary.total_leaf || 0 }}</span>
        <span class="sep">·</span>
        <span class="num-auto">自动 {{ bindSummary.auto_matched || 0 }}</span>
        <span class="sep">·</span>
        <span class="num-manual">手动 {{ bindSummary.manual || 0 }}</span>
        <span class="sep">·</span>
        <span class="num-unbound" :class="{ 'is-warn': (bindSummary.unbound || 0) > 0 }">待绑定 {{ bindSummary.unbound || 0 }}</span>
      </span>
    </div>

    <!-- 运营自检 notice 板块 -->
    <div v-if="noticeSummary" class="notice-panel" :class="{ 'is-all-clear': noticeTotal === 0 }">
      <div class="notice-panel-head">
        <i class="el-icon-warning-outline notice-icon" />
        <span class="notice-title">运营自检</span>
        <span v-if="noticeTotal === 0" class="notice-sub-clear">✓ 数据完整，无异常</span>
        <span v-else class="notice-sub">共 <b>{{ noticeTotal }}</b> 项数据异常待处理</span>
        <span style="flex: 1"></span>
        <el-button size="mini" type="text" icon="el-icon-refresh" :loading="noticesLoading" @click="fetchNotices(true)">刷新</el-button>
      </div>
      <div v-if="noticeTotal > 0" class="notice-cards">
        <div class="notice-card" :class="['lv-' + noticeCardLevel('unbound_leaf'), { 'is-active': noticeExpanded.unbound_leaf }]" @click="toggleNoticeExpand('unbound_leaf')">
          <div class="nc-num">{{ noticeSummary.unbound_leaf }}</div>
          <div class="nc-label">待绑定叶子部门</div>
          <i class="el-icon-arrow-down nc-arrow" :class="{ 'is-rotate': noticeExpanded.unbound_leaf }" />
        </div>
        <div class="notice-card" :class="['lv-' + noticeCardLevel('stale_bindings', 'danger'), { 'is-active': noticeExpanded.stale_bindings }]" @click="toggleNoticeExpand('stale_bindings')">
          <div class="nc-num">{{ noticeSummary.stale_bindings }}</div>
          <div class="nc-label">脏绑定</div>
          <i class="el-icon-arrow-down nc-arrow" :class="{ 'is-rotate': noticeExpanded.stale_bindings }" />
        </div>
        <div class="notice-card" :class="['lv-' + noticeCardLevel('broken_parent', 'danger'), { 'is-active': noticeExpanded.broken_parent }]" @click="toggleNoticeExpand('broken_parent')">
          <div class="nc-num">{{ noticeSummary.broken_parent }}</div>
          <div class="nc-label">parent_id 断链</div>
          <i class="el-icon-arrow-down nc-arrow" :class="{ 'is-rotate': noticeExpanded.broken_parent }" />
        </div>
        <div class="notice-card" :class="['lv-' + noticeCardLevel('stale_sync'), { 'is-active': noticeExpanded.stale_sync }]" @click="toggleNoticeExpand('stale_sync')">
          <div class="nc-num">{{ noticeSummary.stale_sync }}</div>
          <div class="nc-label">长期未同步 (>{{ notices.thresholds && notices.thresholds.stale_sync_days || 7 }}d)</div>
          <i class="el-icon-arrow-down nc-arrow" :class="{ 'is-rotate': noticeExpanded.stale_sync }" />
        </div>
      </div>
      <div v-if="noticeExpanded.unbound_leaf && noticeSummary.unbound_leaf > 0" class="notice-expand">
        <el-table :data="notices.unbound_leaf_list" size="mini" border max-height="260">
          <el-table-column prop="id" label="部门ID" width="100" align="center" />
          <el-table-column prop="name" label="叶子部门名" min-width="180" show-overflow-tooltip />
          <el-table-column prop="parent_dept_name" label="所属上级" min-width="180" show-overflow-tooltip />
          <el-table-column label="操作" width="120" align="center">
            <template slot-scope="{ row }">
              <el-button size="mini" type="primary" plain @click.stop="focusDeptInTree(row.id)">定位</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div v-if="noticeExpanded.stale_bindings && noticeSummary.stale_bindings > 0" class="notice-expand">
        <el-alert title="点击工具栏「清理脏绑定」按钮可一键清除" type="warning" :closable="false" style="margin-bottom: 8px" />
        <el-table :data="notices.stale_bindings" size="mini" border max-height="260">
          <el-table-column prop="dept_id" label="部门ID" width="90" align="center" />
          <el-table-column prop="dept_name_snapshot" label="部门名（快照）" min-width="160" show-overflow-tooltip />
          <el-table-column prop="store_name" label="门店名" min-width="160" show-overflow-tooltip />
          <el-table-column label="脏数据原因" width="160">
            <template slot-scope="{ row }">
              <el-tag size="mini" :type="staleReasonType(row.stale_reason)">{{ staleReasonText(row.stale_reason) }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div v-if="noticeExpanded.broken_parent && noticeSummary.broken_parent > 0" class="notice-expand">
        <el-alert title="部门的 parentid 指向不存在的部门，通常是企微通讯录未完整同步导致" type="error" :closable="false" style="margin-bottom: 8px" />
        <el-table :data="notices.broken_parent" size="mini" border max-height="260">
          <el-table-column prop="id" label="部门ID" width="100" align="center" />
          <el-table-column prop="name" label="部门名" min-width="200" show-overflow-tooltip />
          <el-table-column prop="parentid" label="parentid (不存在)" width="160" align="center" />
        </el-table>
      </div>
      <div v-if="noticeExpanded.stale_sync && noticeSummary.stale_sync > 0" class="notice-expand">
        <el-table :data="notices.stale_sync_list" size="mini" border max-height="260">
          <el-table-column prop="id" label="部门ID" width="100" align="center" />
          <el-table-column prop="name" label="部门名" min-width="200" show-overflow-tooltip />
          <el-table-column prop="synced_at" label="最近同步时间" width="180" align="center">
            <template slot-scope="{ row }">
              <span v-if="row.synced_at">{{ row.synced_at }}</span>
              <el-tag v-else size="mini" type="danger">从未同步</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="days_ago" label="距今" width="100" align="center">
            <template slot-scope="{ row }">
              <span v-if="row.days_ago !== null">{{ row.days_ago }} 天前</span>
              <span v-else>—</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <div class="dept-layout">
      <!-- 左侧：部门树 -->
      <div class="dept-tree-panel">
        <el-input v-model="filterText" placeholder="搜索部门" size="small" prefix-icon="el-icon-search" clearable style="margin-bottom: 12px;" />
        <div class="tree-wrapper">
          <el-tree
            ref="deptTree"
            :data="deptTree"
            :props="{ children: 'children', label: 'name' }"
            node-key="id"
            :default-expanded-keys="expandedKeys"
            :expand-on-click-node="false"
            :filter-node-method="filterNode"
            highlight-current
            @node-click="handleNodeClick"
          >
            <div slot-scope="{ node, data }" class="tree-node">
              <i :class="data.children && data.children.length ? 'el-icon-folder-opened' : 'el-icon-document'" class="node-icon" />
              <span class="node-name">{{ data.name }}</span>
              <span v-if="data.memberCount" class="node-count">({{ data.memberCount }})</span>
              <el-tag v-if="data.leader" size="mini" type="warning" effect="plain" class="node-leader">{{ getLeaderNames(data.leader) }}</el-tag>
              <template v-if="isLeafDept(data)">
                <el-tag v-if="data.match_status === 'auto_matched'" size="mini" type="success" class="node-bind-tag">已绑：{{ data.bound_store_name || '-' }}</el-tag>
                <el-tag v-else-if="data.match_status === 'manual_bound'" size="mini" type="warning" class="node-bind-tag">手动：{{ data.bound_store_name || '-' }}</el-tag>
                <el-tag v-else size="mini" type="danger" class="node-bind-tag">待绑定</el-tag>
              </template>
            </div>
          </el-tree>
        </div>
      </div>

      <!-- 右侧：部门详情+成员 -->
      <div class="dept-detail-panel">
        <template v-if="currentDept">
          <div class="detail-header">
            <div class="detail-title">
              <i class="el-icon-office-building" />
              {{ currentDept.name }}
            </div>
            <div class="detail-meta">
              <span>部门ID: {{ currentDept.id }}</span>
              <span v-if="currentDept.leader" style="margin-left: 16px;">
                <i class="el-icon-user" /> 负责人: <b style="color: #E6A23C;">{{ getLeaderNames(currentDept.leader) }}</b>
              </span>
            </div>
          </div>
          <div v-if="isLeafDept(currentDept)" class="bind-card">
            <div class="bind-card-title">
              <i class="el-icon-shopping-bag-1" />
              <span>小程序门店绑定</span>
            </div>
            <div class="bind-card-body">
              <template v-if="currentDept.bound_store_id">
                <div class="bind-row">
                  <span class="bind-label">当前绑定</span>
                  <span class="bind-value">
                    <b>{{ currentDept.bound_store_name || '-' }}</b>
                    <span v-if="currentDeptMeta" class="bind-meta">
                      ({{ currentDeptMeta }})
                    </span>
                  </span>
                </div>
                <div class="bind-row">
                  <span class="bind-label">来源</span>
                  <span class="bind-value">
                    <el-tag v-if="currentDept.match_status === 'auto_matched'" size="mini" type="success">自动匹配 ({{ currentDept.bind_source || '-' }})</el-tag>
                    <el-tag v-else-if="currentDept.match_status === 'manual_bound'" size="mini" type="warning">手动绑定</el-tag>
                    <el-tag v-else size="mini" type="info">{{ currentDept.bind_source || '-' }}</el-tag>
                  </span>
                </div>
                <div class="bind-row">
                  <span class="bind-label">操作</span>
                  <span class="bind-value">
                    <el-button size="mini" type="primary" plain @click="openBindDialog">修改绑定</el-button>
                    <el-button size="mini" type="danger" plain @click="onUnbind">解除绑定</el-button>
                  </span>
                </div>
              </template>
              <template v-else>
                <div class="bind-row">
                  <span class="bind-label">当前绑定</span>
                  <span class="bind-value bind-empty">未绑定</span>
                </div>
                <div class="bind-row">
                  <span class="bind-label">操作</span>
                  <span class="bind-value">
                    <el-button size="mini" type="primary" @click="openBindDialog">选择绑定门店</el-button>
                  </span>
                </div>
              </template>
            </div>
          </div>
          <el-table :data="deptMembers" v-loading="memberLoading" border size="small" empty-text="该部门暂无成员" style="margin-top: 12px;">
            <el-table-column prop="userid" label="UserID" width="140" show-overflow-tooltip />
            <el-table-column prop="name" label="姓名" width="80" align="center" />
            <el-table-column prop="position" label="职位" width="100" show-overflow-tooltip />
            <el-table-column prop="mobile" label="手机" width="120" align="center" />
            <el-table-column label="状态" width="70" align="center">
              <template slot-scope="{ row }">
                <el-tag :type="row.status == 1 ? 'success' : row.status == 2 ? 'danger' : 'info'" size="mini">
                  {{ { 1: '激活', 2: '禁用', 4: '未激活', 5: '退出' }[row.status] || '-' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="小程序门店" min-width="130" show-overflow-tooltip>
              <template slot-scope="{ row }">
                <span :style="{ color: row.mini_store_name ? '#303133' : '#C0C4CC' }">{{ row.mini_store_name || '未关联' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="小程序角色" width="85" align="center">
              <template slot-scope="{ row }">
                <el-tag v-if="row.mini_role" :type="row.mini_role === '导购' ? 'success' : row.mini_role === '店长' ? 'warning' : 'info'" size="mini">{{ row.mini_role }}</el-tag>
                <span v-else style="color: #C0C4CC;">-</span>
              </template>
            </el-table-column>
            <el-table-column label="企微授权" width="80" align="center">
              <template slot-scope="{ row }">
                <el-tag :type="row.oauth_done ? 'success' : 'info'" size="mini">{{ row.oauth_done ? '已授权' : '未授权' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="小程序注册" width="85" align="center">
              <template slot-scope="{ row }">
                <el-tag :type="row.mini_registered ? 'success' : 'info'" size="mini">{{ row.mini_registered ? '已注册' : '未注册' }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            v-if="memberTotal > memberPageSize"
            small background layout="total, prev, pager, next"
            :total="memberTotal" :page-size="memberPageSize"
            :current-page.sync="memberPage" @current-change="fetchMembers"
            style="text-align: right; margin-top: 12px;"
          />
        </template>
        <div v-else class="detail-empty">
          <i class="el-icon-info" />
          <p>点击左侧部门查看详情和成员</p>
        </div>
      </div>
    </div>

    <!-- 选择/修改绑定门店弹窗 -->
    <el-dialog
      :visible.sync="bindDialogVisible"
      :title="bindDialogTitle"
      width="560px"
      append-to-body
      @closed="onBindDialogClosed"
    >
      <div class="bind-dialog-body">
        <div class="bind-dialog-tip">为部门 <b>{{ currentDept && currentDept.name }}</b> 选择绑定门店：</div>
        <el-select
          ref="bindStoreSelect"
          v-model="selectedStoreId"
          filterable
          remote
          clearable
          :remote-method="searchStoreOptions"
          :loading="storeOptionsLoading"
          placeholder="输入门店名/POS编码搜索"
          style="width: 100%;"
        >
          <el-option
            v-for="opt in storeOptions"
            :key="opt.store_id"
            :value="opt.store_id"
            :label="formatStoreLabel(opt)"
            :disabled="false"
          >
            <div :style="{ display: 'flex', flexDirection: 'column', lineHeight: '1.4', padding: '2px 0', opacity: opt.current_bound_dept_id ? 0.55 : 1 }">
              <div style="font-size: 13px; color: #303133;">
                <span style="font-weight: 600;">{{ opt.store_name }}</span>
                <span style="margin-left: 6px; color: #909399; font-size: 12px;">{{ opt.counter_code ? 'POS:' + opt.counter_code : '无POS' }}</span>
              </div>
              <div style="font-size: 12px; color: #909399;">
                <span v-if="opt.sell_group_name">{{ opt.sell_group_name }}</span>
                <span v-if="opt.region_name"> · {{ opt.region_name }}</span>
                <span v-if="opt.city_group_name"> · {{ opt.city_group_name }}</span>
                <span v-if="opt.current_bound_dept_id" style="color: #F56C6C; margin-left: 4px;">
                  · 已绑：{{ opt.current_bound_dept_name }}
                </span>
              </div>
            </div>
          </el-option>
        </el-select>
      </div>
      <span slot="footer">
        <el-button size="small" @click="bindDialogVisible = false">取消</el-button>
        <el-button size="small" type="primary" :loading="bindSubmitting" :disabled="!selectedStoreId" @click="onConfirmBind">确认绑定</el-button>
      </span>
    </el-dialog>

    <!-- 脏绑定清理弹窗 -->
    <el-dialog
      :visible.sync="staleDialogVisible"
      title="清理脏绑定"
      width="780px"
      append-to-body
    >
      <div class="stale-dialog-body">
        <div class="stale-dialog-tip">
          检测到 <b>{{ staleList.length }}</b> 条脏绑定记录（部门已删/已非叶子，或门店已删/已禁用，或部门改名漂移）。
        </div>
        <el-table :data="staleList" border size="small" max-height="380">
          <el-table-column prop="dept_id" label="部门ID" width="90" align="center" />
          <el-table-column prop="dept_name_snapshot" label="部门名（快照）" min-width="180" show-overflow-tooltip />
          <el-table-column prop="store_id" label="门店ID" width="90" align="center" />
          <el-table-column prop="store_name" label="门店名" min-width="180" show-overflow-tooltip />
          <el-table-column label="脏数据原因" width="160">
            <template slot-scope="{ row }">
              <el-tag size="mini" :type="staleReasonType(row.stale_reason)">{{ staleReasonText(row.stale_reason) }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <span slot="footer">
        <el-button size="small" @click="staleDialogVisible = false">取消</el-button>
        <el-button size="small" type="danger" :loading="staleCleaning" :disabled="!staleList.length" @click="onConfirmCleanStale">
          确认清理 {{ staleList.length }} 条
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

export default {
  name: 'wecom_department_index',
  data() {
    return {
      deptList: [],
      deptTree: [],
      expandedKeys: [1],
      syncing: false,
      userMap: {},
      filterText: '',
      currentDept: null,
      deptMembers: [],
      memberLoading: false,
      memberTotal: 0,
      memberPage: 1,
      memberPageSize: 20,
      // 部门-门店绑定
      bindMap: {},
      bindSummary: { total_leaf: 0, auto_matched: 0, manual: 0, unbound: 0 },
      autoMatching: false,
      // 选择绑定弹窗
      bindDialogVisible: false,
      selectedStoreId: null,
      storeOptions: [],
      storeOptionsLoading: false,
      bindSubmitting: false,
      // 脏绑定清理
      staleDialogVisible: false,
      staleLoading: false,
      staleList: [],
      staleCleaning: false,
      // 运营自检 notices
      noticesLoading: false,
      notices: { thresholds: { stale_sync_days: 7 } },
      noticeSummary: null,
      noticeExpanded: { unbound_leaf: false, stale_bindings: false, broken_parent: false, stale_sync: false }
    }
  },
  computed: {
    noticeTotal() {
      const s = this.noticeSummary || {}
      return (s.unbound_leaf || 0) + (s.stale_bindings || 0) + (s.broken_parent || 0) + (s.stale_sync || 0)
    },
    bindDialogTitle() {
      if (!this.currentDept) return '选择绑定门店'
      return this.currentDept.bound_store_id ? '修改绑定门店' : '选择绑定门店'
    },
    currentDeptMeta() {
      const d = this.currentDept
      if (!d) return ''
      const parts = []
      if (d.counter_code) parts.push('POS:' + d.counter_code)
      return parts.join(' · ')
    }
  },
  watch: {
    filterText(val) {
      this.$refs.deptTree.filter(val)
    }
  },
  mounted() {
    this.fetchUsers()
    this.fetchDepts()
    this.fetchBindList()
    this.fetchNotices()
  },
  methods: {
    fetchNotices(force = false) {
      this.noticesLoading = true
      mrzzapi._z.wecom.getDepartmentNotices({ force: force ? 1 : 0 }).then(res => {
        this.noticesLoading = false
        if (res && res.code === 200 && res.data) {
          this.notices = res.data
          this.noticeSummary = res.data.summary || { unbound_leaf: 0, stale_bindings: 0, broken_parent: 0, stale_sync: 0 }
        }
      }).catch(e => {
        this.noticesLoading = false
        console.error('[fetchNotices] failed', e)
      })
    },
    toggleNoticeExpand(key) {
      this.noticeExpanded = { ...this.noticeExpanded, [key]: !this.noticeExpanded[key] }
    },
    noticeCardLevel(key, hint) {
      const v = (this.noticeSummary || {})[key] || 0
      if (v === 0) return 'ok'
      return hint || 'warn'
    },
    focusDeptInTree(id) {
      const node = this.$refs.deptTree && this.$refs.deptTree.getNode(id)
      if (node) {
        this.$refs.deptTree.setCurrentKey(id)
        this.handleNodeClick(node.data)
        this.$nextTick(() => {
          const el = document.querySelector('.is-current > .el-tree-node__content')
          if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' })
        })
      } else {
        this.$message.warning('部门树中未找到该节点（可能已被过滤）')
      }
    },
    fetchDepts() {
      mrzzapi._z.wecom.getDepartmentList().then(res => {
        if (res.code == 200) {
          this.deptList = res.data || []
          this.deptTree = this.buildTree(this.deptList)
        }
      })
    },
    buildTree(list) {
      const map = {}
      const tree = []
      const bindMap = this.bindMap || {}
      list.forEach(item => {
        const leaders = item.department_leader ? JSON.parse(item.department_leader || '[]') : []
        const bind = bindMap[item.id] || {}
        map[item.id] = {
          ...item,
          leader: leaders.join(', '),
          children: [],
          memberCount: 0,
          match_status: bind.match_status || 'unbound',
          bound_store_id: bind.bound_store_id || null,
          bound_store_name: bind.bound_store_name || null,
          counter_code: bind.counter_code || null,
          bind_source: bind.bind_source || null
        }
      })
      list.forEach(item => {
        if (item.parentid && map[item.parentid]) {
          map[item.parentid].children.push(map[item.id])
        } else if (!item.parentid || item.parentid === 0) {
          tree.push(map[item.id])
        }
      })
      return tree
    },
    filterNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1
    },
    handleNodeClick(data) {
      this.currentDept = data
      this.memberPage = 1
      this.fetchMembers()
    },
    fetchMembers() {
      if (!this.currentDept) return
      this.memberLoading = true
      mrzzapi._z.wecom.getUserList({
        department_id: this.currentDept.id,
        page: this.memberPage,
        pageSize: this.memberPageSize
      }).then(res => {
        this.memberLoading = false
        if (res.code == 200) {
          this.deptMembers = res.data.data || []
          this.memberTotal = res.data.total || 0
        }
      }).catch(() => { this.memberLoading = false })
    },
    fetchUsers() {
      mrzzapi._z.wecom.getUserList({ page: 1, pageSize: 9999 }).then(res => {
        if (res.code == 200) {
          const map = {}
          ;(res.data.data || []).forEach(u => { map[u.userid] = u.name })
          this.userMap = map
        }
      })
    },
    getLeaderNames(leaderStr) {
      if (!leaderStr) return ''
      return leaderStr.split(', ').map(uid => this.userMap[uid] || uid).join(', ')
    },
    syncDepts() {
      this.syncing = true
      mrzzapi._z.wecom.syncDepartments().then(res => {
        this.syncing = false
        if (res.code == 200) {
          this.$message.success('同步完成: ' + res.data.count + ' 个部门')
          this.fetchDepts()
          this.currentDept = null
          this.deptMembers = []
        } else {
          this.$message.error(res.msg || '同步失败')
        }
      }).catch(() => { this.syncing = false })
    },
    // ===== 部门-门店绑定相关 =====
    isLeafDept(data) {
      if (!data) return false
      const noChildren = !data.children || data.children.length === 0
      // 排除根节点（parentid 为空 / 0）；保留各级叶子门店部门
      const notRoot = data.parentid !== 0 && data.parentid !== null && data.parentid !== undefined
      return noChildren && notRoot
    },
    fetchBindList() {
      mrzzapi._z.wecom.getDeptStoreBindList().then(res => {
        if (res.code === 200 && res.data) {
          const summary = res.data.summary || {}
          const list = res.data.list || []
          const map = {}
          list.forEach(item => { map[item.dept_id] = item })
          this.bindMap = map
          this.bindSummary = {
            total_leaf: summary.total_leaf || 0,
            auto_matched: summary.auto_matched || 0,
            manual: summary.manual || 0,
            unbound: summary.unbound || 0
          }
          // 已加载部门列表则重建树以注入 bind 信息
          if (this.deptList.length) {
            this.deptTree = this.buildTree(this.deptList)
            // 同步刷新 currentDept（保持引用更新）
            if (this.currentDept) {
              const fresh = this.findDeptInTree(this.deptTree, this.currentDept.id)
              if (fresh) this.currentDept = fresh
            }
          }
        }
      })
    },
    findDeptInTree(tree, id) {
      for (let i = 0; i < tree.length; i++) {
        const node = tree[i]
        if (node.id === id) return node
        if (node.children && node.children.length) {
          const found = this.findDeptInTree(node.children, id)
          if (found) return found
        }
      }
      return null
    },
    onAutoMatchAll() {
      this.$confirm('确认对全部叶子部门执行自动匹配？已手动绑定的部门会被跳过。', '预匹配确认', {
        confirmButtonText: '开始匹配',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.autoMatching = true
        mrzzapi._z.wecom.runDeptStoreAutoMatch().then(res => {
          this.autoMatching = false
          if (res.code === 200) {
            const d = res.data || {}
            this.$message.success('已自动匹配 ' + (d.affected_rows || 0) + ' 条 / 跳过手动 ' + (d.skipped_manual_count || 0) + ' 条')
            this.fetchBindList()
          } else {
            this.$message.error(res.msg || '匹配失败')
          }
        }).catch(() => { this.autoMatching = false })
      }).catch(() => {})
    },
    onCleanStale() {
      this.staleLoading = true
      mrzzapi._z.wecom.getDeptStoreBindStale().then(res => {
        this.staleLoading = false
        if (res.code !== 200) {
          this.$message.error(res.msg || '查询失败')
          return
        }
        const data = res.data || {}
        const list = data.list || []
        if (!list.length) {
          this.$message.info('无脏绑定，无需清理')
          return
        }
        this.staleList = list
        this.staleDialogVisible = true
      }).catch(() => { this.staleLoading = false })
    },
    onConfirmCleanStale() {
      this.staleCleaning = true
      mrzzapi._z.wecom.cleanDeptStoreBindStale().then(res => {
        this.staleCleaning = false
        if (res.code === 200) {
          const d = res.data || {}
          this.$message.success('已清理 ' + (d.deleted_count || 0) + ' 条')
          this.staleDialogVisible = false
          this.staleList = []
          this.fetchBindList()
        } else {
          this.$message.error(res.msg || '清理失败')
        }
      }).catch(() => { this.staleCleaning = false })
    },
    staleReasonText(reason) {
      const map = {
        dept_deleted: '部门已删除',
        dept_not_leaf: '部门已非叶子',
        store_deleted: '门店已删除',
        store_disabled: '门店已禁用/下线',
        auto_name_drift: '部门改名漂移'
      }
      return map[reason] || reason || '-'
    },
    staleReasonType(reason) {
      if (reason === 'dept_deleted' || reason === 'store_deleted') return 'danger'
      if (reason === 'store_disabled' || reason === 'dept_not_leaf') return 'warning'
      return 'info'
    },
    openBindDialog() {
      if (!this.currentDept) return
      this.selectedStoreId = null
      this.storeOptions = []
      this.bindDialogVisible = true
      // 初始拉一份候选（空关键字 → 后端返回默认列表）
      this.searchStoreOptions('')
    },
    onBindDialogClosed() {
      this.selectedStoreId = null
      this.storeOptions = []
    },
    searchStoreOptions(keyword) {
      if (!this.currentDept) return
      this.storeOptionsLoading = true
      mrzzapi._z.wecom.getStoreOptionsForBind({
        keyword: keyword || '',
        exclude_bound_for_dept_id: this.currentDept.id
      }).then(res => {
        this.storeOptionsLoading = false
        if (res.code === 200) {
          const data = res.data || {}
          this.storeOptions = data.list || data || []
        }
      }).catch(() => { this.storeOptionsLoading = false })
    },
    formatStoreLabel(opt) {
      const parts = [opt.store_name]
      const meta = []
      if (opt.counter_code) meta.push('POS:' + opt.counter_code)
      if (opt.sell_group_name) meta.push(opt.sell_group_name)
      if (opt.region_name) meta.push(opt.region_name)
      if (meta.length) parts.push('（' + meta.join(' · ') + '）')
      return parts.join('')
    },
    onConfirmBind() {
      if (!this.currentDept || !this.selectedStoreId) return
      this.bindSubmitting = true
      mrzzapi._z.wecom.bindDeptStore({
        dept_id: this.currentDept.id,
        store_id: this.selectedStoreId
      }).then(res => {
        this.bindSubmitting = false
        if (res.code === 200) {
          this.$message.success('绑定成功')
          this.bindDialogVisible = false
          this.fetchBindList()
        } else {
          this.$message.error(res.msg || '绑定失败')
        }
      }).catch(() => { this.bindSubmitting = false })
    },
    onUnbind() {
      if (!this.currentDept) return
      this.$confirm('确认解除部门 "' + this.currentDept.name + '" 的门店绑定？', '解除绑定', {
        confirmButtonText: '解除',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        mrzzapi._z.wecom.unbindDeptStore({ dept_id: this.currentDept.id }).then(res => {
          if (res.code === 200) {
            this.$message.success('已解除绑定')
            this.fetchBindList()
          } else {
            this.$message.error(res.msg || '解除失败')
          }
        })
      }).catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.notice-panel {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  padding: 12px 16px;
  margin-bottom: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

  &.is-all-clear {
    background: #f0f9eb;
    border-color: #e1f3d8;
  }
  .notice-panel-head {
    display: flex;
    align-items: center;
    gap: 8px;
    .notice-icon {
      color: #e6a23c;
      font-size: 16px;
    }
    .notice-title {
      font-weight: 600;
      font-size: 14px;
      color: #303133;
    }
    .notice-sub {
      color: #606266;
      font-size: 12px;
      b { color: #f56c6c; }
    }
    .notice-sub-clear {
      color: #67c23a;
      font-size: 12px;
    }
  }
  .notice-cards {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-top: 10px;
  }
  .notice-card {
    cursor: pointer;
    border-radius: 4px;
    padding: 8px 12px;
    border: 1px solid;
    transition: all 0.18s;
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 2px;

    &.lv-warn  { background: #fff8e6; border-color: #faecd8; color: #e6a23c; }
    &.lv-danger { background: #fef0f0; border-color: #fbc4c4; color: #f56c6c; }
    &.lv-ok    { background: #f4f4f5; border-color: #e9e9eb; color: #909399; cursor: default; }
    &.is-active { box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.25); border-color: #409eff; }

    .nc-num { font-size: 22px; font-weight: 600; line-height: 1.1; }
    .nc-label { font-size: 12px; color: #606266; }
    .nc-arrow {
      position: absolute;
      top: 10px;
      right: 10px;
      transition: transform 0.2s;
      &.is-rotate { transform: rotate(180deg); }
    }
  }
  .notice-expand {
    margin-top: 10px;
    border-top: 1px dashed #ebeef5;
    padding-top: 10px;
  }
}
.wecom-dept {
  padding: 20px;

  .title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 16px;
  }

  .dept-toolbar {
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;

    .bind-summary {
      margin-left: 4px;
      font-size: 13px;
      color: #606266;
      display: inline-flex;
      align-items: center;
      gap: 4px;

      .sep {
        color: #C0C4CC;
      }

      .num-auto {
        color: #67C23A;
        font-weight: 600;
      }

      .num-manual {
        color: #E6A23C;
        font-weight: 600;
      }

      .num-unbound {
        color: #909399;

        &.is-warn {
          color: #F56C6C;
          font-weight: 600;
        }
      }
    }
  }

  .dept-layout {
    display: flex;
    gap: 16px;
    height: calc(100vh - 220px);
  }

  .dept-tree-panel {
    width: 320px;
    flex-shrink: 0;
    background: #fff;
    border: 1px solid #EBEEF5;
    border-radius: 4px;
    padding: 12px;
    display: flex;
    flex-direction: column;

    .tree-wrapper {
      flex: 1;
      overflow-y: auto;
    }
  }

  .tree-node {
    display: inline-flex;
    align-items: center;
    font-size: 13px;
    padding: 2px 0;

    .node-icon {
      color: #409EFF;
      margin-right: 6px;
      font-size: 14px;
    }

    .node-name {
      color: #303133;
    }

    .node-count {
      color: #909399;
      font-size: 12px;
      margin-left: 4px;
    }

    .node-leader {
      margin-left: 8px;
      max-width: 100px;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .node-bind-tag {
      margin-left: 6px;
      max-width: 160px;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  ::v-deep .el-tree-node__content {
    height: 32px;
    border-radius: 4px;
    margin-bottom: 1px;

    &:hover {
      background-color: #F0F7FF;
    }
  }

  ::v-deep .el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content {
    background-color: #E6F1FC;
    color: #409EFF;
  }

  .dept-detail-panel {
    flex: 1;
    background: #fff;
    border: 1px solid #EBEEF5;
    border-radius: 4px;
    padding: 16px;
    overflow-y: auto;
  }

  .detail-header {
    padding-bottom: 12px;
    border-bottom: 1px solid #EBEEF5;

    .detail-title {
      font-size: 16px;
      font-weight: 600;
      color: #303133;

      i {
        color: #409EFF;
        margin-right: 6px;
      }
    }

    .detail-meta {
      margin-top: 8px;
      color: #909399;
      font-size: 13px;
    }
  }

  .bind-card {
    margin-top: 12px;
    border: 1px solid #EBEEF5;
    border-radius: 4px;
    background: #FAFCFF;

    .bind-card-title {
      padding: 8px 12px;
      font-size: 13px;
      font-weight: 600;
      color: #303133;
      border-bottom: 1px solid #EBEEF5;
      background: #F2F6FC;

      i {
        color: #409EFF;
        margin-right: 6px;
      }
    }

    .bind-card-body {
      padding: 10px 12px;
    }

    .bind-row {
      display: flex;
      align-items: center;
      font-size: 13px;
      padding: 4px 0;

      .bind-label {
        flex: 0 0 64px;
        color: #909399;
      }

      .bind-value {
        color: #303133;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }

      .bind-meta {
        color: #909399;
        font-size: 12px;
        margin-left: 4px;
      }

      .bind-empty {
        color: #C0C4CC;
      }
    }
  }

  .bind-dialog-body {
    padding: 0 4px;

    .bind-dialog-tip {
      font-size: 13px;
      color: #606266;
      margin-bottom: 10px;
    }
  }

  .stale-dialog-body {
    .stale-dialog-tip {
      font-size: 13px;
      color: #606266;
      margin-bottom: 12px;
    }
  }

  .detail-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 300px;
    color: #C0C4CC;

    i {
      font-size: 48px;
      margin-bottom: 12px;
    }

    p {
      font-size: 14px;
    }
  }
}
</style>
