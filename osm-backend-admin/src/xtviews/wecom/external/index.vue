<template>
  <div class="wecom-external">
    <div class="title">外部联系人</div>

    <!-- 高级筛选 chip 区（每组可单独删除） -->
    <div v-if="advancedChips.length" class="adv-filter-bar">
      <el-tag size="small" type="warning" effect="plain" style="margin-right: 6px;">高级筛选</el-tag>
      <el-tag
        v-for="(chip, idx) in advancedChips"
        :key="idx"
        :type="chip.not ? 'danger' : 'info'"
        size="small"
        closable
        effect="plain"
        style="margin-right: 6px;"
        @close="removeAdvancedGroup(idx)"
      >{{ chip.text }}</el-tag>
      <el-button type="text" size="mini" style="margin-left: 4px;" @click="clearAdvancedFilter">清空</el-button>
      <el-button type="text" size="mini" style="margin-left: 4px;" @click="openBuilder">编辑</el-button>
    </div>

    <!-- 筛选条件标签 -->
    <div v-if="hasFilter" class="filter-tags">
      <el-tag size="small" type="warning" effect="plain" style="margin-right: 6px;">筛选中</el-tag>
      <el-tag v-for="(label, idx) in filterLabels" :key="idx" size="small" effect="plain" style="margin-right: 6px;">{{ label }}</el-tag>
      <span style="color:#909399;font-size:12px;margin-left:4px;">统计数据已按筛选条件更新</span>
    </div>

    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card">
        <div class="stat-value">{{ stats.totalContacts }}</div>
        <div class="stat-label">客户总数</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ stats.totalFollows }}</div>
        <div class="stat-label">跟进关系</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ stats.taggedCount }}</div>
        <div class="stat-label">已打标签</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ stats.followUsers }}</div>
        <div class="stat-label">跟进成员</div>
      </div>
      <div class="stat-card highlight">
        <div class="stat-value">{{ stats.miniMatched }}<span v-if="stats.totalContacts" class="stat-rate">{{ (stats.miniMatched / stats.totalContacts * 100).toFixed(1) }}%</span></div>
        <div class="stat-label">已匹配小程序</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ stats.posMembers }}</div>
        <div class="stat-label">POS会员</div>
      </div>
    </div>

    <xt-table-page
      ref="tableRef"
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      table-title="外部联系人列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :show-page-size="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-select v-model="filterUserId" placeholder="跟进人" size="mini" clearable filterable style="width: 160px; margin-right: 8px;" @change="onFilterChange">
          <el-option v-for="u in userList" :key="u.userid" :label="u.userid + ' ' + u.name" :value="u.userid" />
        </el-select>
        <el-select
          v-model="filterTagId"
          placeholder="客户标签（单选）"
          size="mini"
          clearable
          filterable
          :disabled="hasAdvancedFilter"
          style="width: 160px; margin-right: 8px;"
          @change="onSimpleTagChange"
        >
          <el-option-group v-for="g in tagGroups" :key="g.group_id" :label="g.group_name">
            <el-option v-for="t in g.tags" :key="t.id" :label="t.name" :value="t.id" />
          </el-option-group>
        </el-select>
        <el-button size="mini" type="primary" plain icon="el-icon-set-up" style="margin-right: 8px;" @click="openBuilder">高级筛选</el-button>
        <el-button size="mini" icon="el-icon-download" @click="exportData">导出</el-button>
        <el-button size="mini" type="primary" icon="el-icon-refresh" :loading="syncing" @click="syncData">
          {{ syncing ? syncProgress || '同步中...' : '同步客户' }}
        </el-button>
      </template>
    </xt-table-page>

    <tag-filter-builder
      :visible.sync="builderVisible"
      :tag-groups="tagGroups"
      :initial-filter="advancedFilter"
      @apply="onBuilderApply"
      @open-tracked="trackOpen"
      @validate-fail="trackValidateFail"
    />
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import XtTablePage from '_c/XtTablePage/index'
import TagFilterBuilder from './components/TagFilterBuilder.vue'

const MAX_GROUPS = 5
const MAX_TAGS_PER_GROUP = 20
const MAX_TOTAL_TAGS = 60
const URL_LEN_LIMIT = 1800

// Safe router replace that swallows NavigationDuplicated under vue-router < 3.1
function safeReplace(router, location) {
  try {
    const r = router.replace(location)
    if (r && typeof r.catch === 'function') r.catch(() => {})
  } catch (e) { /* ignore */ }
}

function validateAndNormalize(filter) {
  if (!filter || typeof filter !== 'object') return null
  if (filter.v !== 1) return null
  if (!Array.isArray(filter.g)) return null
  if (filter.g.length < 1 || filter.g.length > MAX_GROUPS) return null
  let total = 0
  const groups = []
  for (const grp of filter.g) {
    if (!grp || typeof grp !== 'object') return null
    const o = grp.o === 'and' ? 'and' : 'or'
    const n = grp.n === 1 ? 1 : 0
    if (o === 'and' && n === 1) return null
    if (!Array.isArray(grp.t)) return null
    const tags = Array.from(new Set(grp.t.filter(x => typeof x === 'string' || typeof x === 'number').map(String)))
    if (!tags.length || tags.length > MAX_TAGS_PER_GROUP) return null
    total += tags.length
    if (total > MAX_TOTAL_TAGS) return null
    const out = { t: tags }
    if (o === 'and') out.o = 'and'
    if (n === 1) out.n = 1
    groups.push(out)
  }
  return { v: 1, g: groups }
}

function parseTagFilterFromQuery(raw) {
  if (!raw) return null
  try {
    // vue-router auto-decodes query values, but be defensive
    let s = raw
    if (s.indexOf('%') !== -1 && s.indexOf('{') === -1) {
      try { s = decodeURIComponent(s) } catch (e) { /* ignore */ }
    }
    const obj = JSON.parse(s)
    return validateAndNormalize(obj)
  } catch (e) {
    return null
  }
}

function serializeTagFilter(filter) {
  return encodeURIComponent(JSON.stringify(filter))
}

export default {
  name: 'WecomExternalIndex',
  components: { XtTablePage, TagFilterBuilder },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: 'wecom_external_index' },
      pageOptions: { currpage: 1, pagesize: 10 },
      syncing: false,
      syncProgress: '',
      syncTaskId: null,
      syncTimer: null,
      userList: [],
      tagGroups: [],
      filterUserId: '',
      filterTagId: '',
      stats: { totalContacts: 0, totalFollows: 0, taggedCount: 0, followUsers: 0, miniMatched: 0, posMembers: 0 },
      hasFilter: false,
      filterLabels: [],
      // Advanced filter state — single source of truth (object or null)
      advancedFilter: null,
      builderVisible: false
    }
  },
  computed: {
    hasAdvancedFilter() {
      return !!(this.advancedFilter && this.advancedFilter.g && this.advancedFilter.g.length)
    },
    tagNameMap() {
      const m = {}
      const groups = this.tagGroups || []
      groups.forEach(g => {
        const tags = g.tags || []
        tags.forEach(t => { m[t.id] = t.name })
      })
      return m
    },
    advancedChips() {
      if (!this.hasAdvancedFilter) return []
      return this.advancedFilter.g.map(grp => {
        const names = grp.t.map(id => this.tagNameMap[id] || id)
        const truncated = names.length > 4 ? names.slice(0, 4).concat(['+' + (names.length - 4)]) : names
        const o = grp.o === 'and' ? 'and' : 'or'
        const not = grp.n === 1
        let prefix
        if (not) prefix = '不含'
        else if (o === 'and') prefix = '同时含'
        else prefix = '命中'
        return { not, text: prefix + ' ' + truncated.join(not ? '/' : (o === 'and' ? ' & ' : '/')) }
      })
    },
    columns() {
      return [
        { title: '客户', key: 'name', minWidth: 120, align: 'center', searchable: true,
          formatter: (row) => {
            const avatar = row.avatar
              ? '<img src="' + row.avatar + '" onerror="this.style.display=\'none\'" style="width:28px;height:28px;border-radius:50%;margin-right:6px;flex-shrink:0;" />'
              : '<i class="el-icon-user-solid" style="font-size:22px;margin-right:6px;color:#C0C4CC;flex-shrink:0;"></i>'
            return '<div style="display:inline-flex;align-items:center;">' + avatar + '<span>' + (row.name || '-') + '</span></div>'
          }
        },
        { title: '客户来源', key: 'type', width: 100, align: 'center', searchable: true,
          selectlist: [{ name: '添加个人微信', value: '1' }, { name: '企业微信互加', value: '2' }],
          formatter: (row) => row.type == 1
            ? '<span class="status-tag status-tag--success">添加个人微信</span>'
            : '<span class="status-tag status-tag--warning">企业微信互加</span>'
        },
        { title: '性别', key: 'gender', width: 60, align: 'center', searchable: true,
          selectlist: [{ name: '男', value: '1' }, { name: '女', value: '2' }],
          formatter: (row) => ({ 1: '男', 2: '女' }[row.gender] || '-')
        },
        { title: '跟进人数', key: 'follow_count', width: 100, align: 'center', sortable: true, searchable: true,
          selectlist: [{ name: '1人', value: '1' }, { name: '2人', value: '2' }, { name: '3人及以上', value: '3+' }],
          formatter: (row) => {
            const cnt = (row.follows || []).length
            return cnt > 1 ? '<span style="color:#E6A23C;font-weight:600;">' + cnt + '</span>' : String(cnt)
          }
        },
        { title: '跟进人', key: 'follows', minWidth: 200, align: 'center',
          formatter: (row) => {
            if (!row.follows || !row.follows.length) return '-'
            const colors = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399']
            return row.follows.map((f, i) => {
              const name = f.user_name || f.userid
              const uid = f.userid || ''
              const c = colors[i % colors.length]
              return '<div style="margin-bottom:4px;"><span style="display:inline-block;padding:2px 8px;border-radius:3px;border:1px solid ' + c + ';color:' + c + ';font-size:12px;line-height:18px;white-space:normal;">' + uid + ' ' + name + '</span></div>'
            }).join('')
          }
        },
        { title: '首个跟进人', key: 'first_follow', minWidth: 180, align: 'center',
          formatter: (row) => {
            if (!row.follows || !row.follows.length) return '-'
            const colors = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399']
            const sorted = row.follows.slice().sort((a, b) => (a.createtime || 0) - (b.createtime || 0))
            const f = sorted[0]
            const uid = f.userid || ''
            const name = f.user_name || uid
            const idx = row.follows.findIndex(x => x.userid === f.userid)
            const c = colors[(idx >= 0 ? idx : 0) % colors.length]
            return '<span style="display:inline-block;padding:2px 8px;border-radius:3px;border:1px solid ' + c + ';color:' + c + ';font-size:12px;line-height:18px;white-space:normal;">' + uid + ' ' + name + '</span>'
          }
        },
        { title: '跟进人小程序角色/门店', key: 'user_info', minWidth: 160,
          formatter: (row) => {
            if (!row.follows || !row.follows.length) return '-'
            const f = row.follows[0]
            const parts = []
            if (f.user_mini_role) parts.push('<span class="status-tag status-tag--success">' + f.user_mini_role + '</span>')
            if (f.user_mini_store) parts.push('<span style="color:#606266;font-size:12px;">' + f.user_mini_store + '</span>')
            if (!parts.length) return '<span style="color:#C0C4CC">未关联小程序</span>'
            return parts.join(' ')
          }
        },
        { title: '备注', key: 'remark', minWidth: 120, align: 'center',
          formatter: (row) => {
            if (!row.follows || !row.follows.length) return '-'
            return row.follows[0].remark || '-'
          }
        },
        { title: '小程序匹配', key: 'mini_matched', width: 90, align: 'center', searchable: true,
          selectlist: [{ name: '已匹配', value: '1' }, { name: '未匹配', value: '0' }],
          formatter: (row) => {
            if (row.mini_user) return '<span class="status-tag status-tag--success">已匹配</span>'
            return '<span class="status-tag status-tag--info">未匹配</span>'
          }
        },
        { title: '小程序门店', key: 'mini_store', minWidth: 160,
          formatter: (row) => {
            if (!row.mini_user) return '<span style="color:#C0C4CC">-</span>'
            const m = row.mini_user
            const parts = []
            if (m.mini_store_name) parts.push('<span style="color:#409EFF;">' + m.mini_store_name + '</span>')
            if (m.mini_role) parts.push('<span class="status-tag status-tag--success">' + m.mini_role + '</span>')
            if (!parts.length) return '<span style="color:#C0C4CC">未绑定门店</span>'
            return parts.join(' ')
          }
        },
        { title: 'POS会员', key: 'is_pos_member', minWidth: 200, searchable: true,
          selectlist: [{ name: '是', value: '1' }, { name: '否', value: '0' }],
          formatter: (row) => {
            if (!row.mini_user) return '<span style="color:#C0C4CC">-</span>'
            const m = row.mini_user
            if (m.is_offline !== '是') return '<span style="color:#E6A23C">非POS会员</span> ' + (m.phone ? '<span style="color:#909399;font-size:12px;">' + m.phone + '</span>' : '')
            return '<span style="color:#409EFF;font-weight:600">' + (m.member_name || '') + '</span>' +
              ' <span style="color:#909399;font-size:11px;">' + (m.level_name || '') + ' · ' + (m.current_point || '0') + '积分</span>' +
              '<br/><span style="font-size:11px;color:#909399;">' + (m.member_code || '') + '</span>'
          }
        },
        { title: '入会时间', key: 'join_date_col', width: 110, align: 'center',
          formatter: (row) => {
            if (!row.mini_user || row.mini_user.is_offline !== '是') return '<span style="color:#C0C4CC">-</span>'
            const v = row.mini_user.join_date
            if (!v || v === '/') return '<span style="color:#C0C4CC">-</span>'
            return '<span style="font-size:12px;color:#606266;">' + String(v).slice(0, 10) + '</span>'
          }
        },
        { title: '首单时间', key: 'first_shop_time_col', width: 110, align: 'center',
          formatter: (row) => {
            if (!row.mini_user || row.mini_user.is_offline !== '是') return '<span style="color:#C0C4CC">-</span>'
            const v = row.mini_user.first_shop_time
            if (!v) return '<span style="color:#C0C4CC">-</span>'
            return '<span style="font-size:12px;color:#606266;">' + String(v).slice(0, 10) + '</span>'
          }
        },
        { title: '标签', key: 'tags', minWidth: 200,
          formatter: (row) => {
            if (!row.tags || !row.tags.length) return '<span style="color:#C0C4CC;">-</span>'
            return row.tags.map(t => '<span style="display:inline-block;background:#f0f9eb;color:#67C23A;border:1px solid #c2e7b0;border-radius:3px;padding:0 6px;margin:0 4px 4px 0;font-size:12px;line-height:20px;">' + (t.tag_name || t.tag_id) + '</span>').join('')
          }
        },
        { title: '欢迎语状态', key: 'welcome_status', width: 110, align: 'center',
          formatter: (row) => {
            const map = { 1: '<span class="status-tag status-tag--success">已发送</span>', 0: '<span class="status-tag status-tag--danger">失败</span>', 2: '<span class="status-tag status-tag--warning">已存在</span>' }
            if (row.welcome_status === null || row.welcome_status === undefined) return '<span style="color:#C0C4CC;">-</span>'
            return map[row.welcome_status] || '<span style="color:#C0C4CC;">-</span>'
          }
        },
        { title: '添加时间', key: 'createtime', width: 155, align: 'center', sortable: true,
          formatter: (row) => {
            if (!row.follows || !row.follows[0] || !row.follows[0].createtime) return '-'
            const d = new Date(row.follows[0].createtime * 1000)
            return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
          }
        }
      ]
    }
  },
  created() {
    // Parse advanced filter from URL early; XtTablePage will read tag_filter into its vars on its own created()
    const q = this.$route.query || {}
    const raw = q.tag_filter
    if (raw) {
      const parsed = parseTagFilterFromQuery(raw)
      if (parsed) {
        this.advancedFilter = parsed
      } else {
        this.$message.error('筛选条件无效，已清除')
        this._stripTagFilterFromUrl()
      }
    }
    // Backward compat: if only tag_id present (no tag_filter), keep simple select; do not auto-rewrite URL
    if (!this.advancedFilter && q.tag_id) {
      this.filterTagId = String(q.tag_id)
      this.track('wecom_tag_filter_legacy_hit', { tag_id: this.filterTagId })
    }
    this.fetchUsers()
    this.fetchTags()
    this.fetchStats()
    this._resumeSyncIfNeeded()
  },
  beforeDestroy() {
    if (this.syncTimer) {
      clearInterval(this.syncTimer)
      this.syncTimer = null
    }
  },
  methods: {
    // ---------- Request param builder ----------
    buildRequestParams() {
      const p = {
        page: this.pageOptions.currpage,
        pageSize: this.pageOptions.pagesize,
        keyword: this.pageOptions.name || '',
        userid: this.filterUserId || '',
        type: this.pageOptions.type || '',
        gender: this.pageOptions.gender || '',
        mini_matched: this.pageOptions.mini_matched || '',
        is_pos_member: this.pageOptions.is_pos_member || '',
        follow_count: this.pageOptions.follow_count || ''
      }
      if (this.hasAdvancedFilter) {
        p.tag_filter = serializeTagFilter(this.advancedFilter)
      } else if (this.filterTagId) {
        p.tag_id = this.filterTagId
      }
      return p
    },
    // ---------- Data fetch ----------
    getDatas() {
      this.$store.commit('user/SET_TABLELOADING', true)
      const params = this.buildRequestParams()
      mrzzapi._z.wecom.getExternalContactList(params).then(res => {
        this.$store.commit('user/SET_TABLELOADING', false)
        if (res.code == 200) {
          this.datas = res.data.data || []
          this.total = res.data.total || 0
          this._updateFilterStatus(params)
        } else if (res.code == 422) {
          const reason = (res.data && res.data.reason) || ''
          this.$message.error(res.msg || ('筛选条件不合法' + (reason ? ' (' + reason + ')' : '')))
          this.track('wecom_tag_filter_validation_fail', { reason: reason || 'backend_422' })
        }
      }).catch(err => {
        this.$store.commit('user/SET_TABLELOADING', false)
        const r = err && err.response
        if (r && r.status === 422) {
          const reason = (r.data && r.data.data && r.data.data.reason) || ''
          this.$message.error((r.data && r.data.msg) || '筛选条件超出限制')
          this.track('wecom_tag_filter_validation_fail', { reason: reason || 'backend_422' })
        }
      })
    },
    getData(val) {
      if (val) {
        // XtTablePage drops empty params via makeData() then $router.push — tag_filter survives only if it's in vars.
        // We re-inject it into the URL after pagination if needed.
        this.pageOptions = val
        this._ensureUrlTagFilter()
        this.getDatas()
      }
    },
    onFilterChange() {
      this.pageOptions.currpage = 1
      this.getDatas()
    },
    onSimpleTagChange() {
      // Single tag select changed — clear advanced filter to enforce mutex
      if (this.hasAdvancedFilter) {
        this.advancedFilter = null
        this._stripTagFilterFromUrl()
      }
      this.pageOptions.currpage = 1
      this._syncTagIdToUrl()
      this.getDatas()
    },
    fetchUsers() {
      mrzzapi._z.wecom.getUserList({ page: 1, pageSize: 9999 }).then(res => {
        if (res.code == 200) this.userList = res.data.data || []
      })
    },
    fetchTags() {
      mrzzapi._z.wecom.getCorpTagList().then(res => {
        if (res.code == 200) this.tagGroups = res.data || []
      })
    },
    fetchStats(params) {
      const base = params || this.buildRequestParams()
      const query = {
        keyword: base.keyword || '',
        userid: base.userid || '',
        type: base.type || '',
        gender: base.gender || '',
        mini_matched: base.mini_matched || '',
        is_pos_member: base.is_pos_member || ''
      }
      if (base.tag_filter) query.tag_filter = base.tag_filter
      else if (base.tag_id) query.tag_id = base.tag_id
      mrzzapi._z.wecom.getExternalStats(query).then(res => {
        if (res.code == 200) this.stats = res.data
      })
    },
    _updateFilterStatus(params) {
      const labels = []
      if (params.keyword) labels.push('客户: ' + params.keyword)
      if (params.userid) {
        const u = this.userList.find(x => x.userid === params.userid)
        labels.push('跟进人: ' + (u ? u.userid + ' ' + u.name : params.userid))
      }
      if (params.tag_id) {
        let tagName = params.tag_id
        for (const g of this.tagGroups) {
          const t = (g.tags || []).find(x => x.id === params.tag_id)
          if (t) { tagName = t.name; break }
        }
        labels.push('标签: ' + tagName)
      }
      const typeMap = { '1': '添加个人微信', '2': '企业微信互加' }
      if (params.type) labels.push('来源: ' + (typeMap[params.type] || params.type))
      const genderMap = { '1': '男', '2': '女' }
      if (params.gender) labels.push('性别: ' + (genderMap[params.gender] || params.gender))
      if (params.mini_matched === '1') labels.push('小程序匹配: 已匹配')
      if (params.mini_matched === '0') labels.push('小程序匹配: 未匹配')
      if (params.is_pos_member === '1') labels.push('POS会员: 是')
      if (params.is_pos_member === '0') labels.push('POS会员: 否')
      const fcMap = { '1': '1人', '2': '2人', '3+': '3人及以上' }
      if (params.follow_count) labels.push('跟进人数: ' + (fcMap[params.follow_count] || params.follow_count))

      this.hasFilter = labels.length > 0
      this.filterLabels = labels

      this.fetchStats(params)
    },
    // ---------- URL state sync ----------
    _ensureUrlTagFilter() {
      // Called after XtTablePage paginates — its dispatch() may have stripped tag_filter.
      const q = Object.assign({}, this.$route.query)
      const expected = this.hasAdvancedFilter ? serializeTagFilter(this.advancedFilter) : null
      const current = q.tag_filter
      if (expected) {
        if (current !== expected) {
          q.tag_filter = expected
          delete q.tag_id
          safeReplace(this.$router, { name: this.$route.name, query: q })
        }
      } else {
        if (current) {
          delete q.tag_filter
          safeReplace(this.$router, { name: this.$route.name, query: q })
        }
      }
    },
    _syncTagIdToUrl() {
      const q = Object.assign({}, this.$route.query)
      delete q.tag_filter
      if (this.filterTagId) {
        q.tag_id = this.filterTagId
      } else {
        delete q.tag_id
      }
      safeReplace(this.$router, { name: this.$route.name, query: q })
    },
    _stripTagFilterFromUrl() {
      const q = Object.assign({}, this.$route.query)
      let changed = false
      if (q.tag_filter) { delete q.tag_filter; changed = true }
      if (changed) safeReplace(this.$router, { name: this.$route.name, query: q })
    },
    // ---------- Builder integration ----------
    openBuilder() {
      this.builderVisible = true
    },
    onBuilderApply(filter) {
      if (filter === null) {
        this.advancedFilter = null
        this._stripTagFilterFromUrl()
        this.track('wecom_tag_filter_clear', { previous_groups_count: this.advancedChips.length })
      } else {
        // URL length check
        const enc = serializeTagFilter(filter)
        if (enc.length > URL_LEN_LIMIT) {
          this.$message.error('筛选条件过长（' + enc.length + ' 字符），请精简')
          this.track('wecom_tag_filter_validation_fail', { reason: 'url_too_long' })
          return
        }
        this.advancedFilter = filter
        // Mutex with single-select
        if (this.filterTagId) this.filterTagId = ''
        const q = Object.assign({}, this.$route.query)
        q.tag_filter = enc
        delete q.tag_id
        safeReplace(this.$router, { name: this.$route.name, query: q })
        const groupsCount = filter.g.length
        const totalTags = filter.g.reduce((s, g) => s + g.t.length, 0)
        const hasNot = filter.g.some(g => g.n === 1)
        const hasAnd = filter.g.some(g => g.o === 'and')
        const hasOr = filter.g.some(g => g.o !== 'and')
        this.track('wecom_tag_filter_apply', {
          groups_count: groupsCount,
          total_tags: totalTags,
          has_not: hasNot,
          has_and: hasAnd,
          has_or: hasOr,
          source: 'builder'
        })
      }
      this.pageOptions.currpage = 1
      this.getDatas()
    },
    removeAdvancedGroup(idx) {
      if (!this.hasAdvancedFilter) return
      const newGroups = this.advancedFilter.g.slice()
      newGroups.splice(idx, 1)
      if (!newGroups.length) {
        this.clearAdvancedFilter()
        return
      }
      this.advancedFilter = { v: 1, g: newGroups }
      const enc = serializeTagFilter(this.advancedFilter)
      const q = Object.assign({}, this.$route.query)
      q.tag_filter = enc
      safeReplace(this.$router, { name: this.$route.name, query: q })
      this.track('wecom_tag_filter_chip_remove', {
        removed_group_index: idx,
        remaining_groups_count: newGroups.length
      })
      this.pageOptions.currpage = 1
      this.getDatas()
    },
    clearAdvancedFilter() {
      const prev = this.advancedChips.length
      this.advancedFilter = null
      this._stripTagFilterFromUrl()
      this.track('wecom_tag_filter_clear', { previous_groups_count: prev })
      this.pageOptions.currpage = 1
      this.getDatas()
    },
    // ---------- Tracking ----------
    track(event, payload) {
      // Lightweight analytics hook — replace with global tracker when wired up
      try { console.info('[track]', event, payload || {}) } catch (e) { /* ignore */ }
    },
    trackOpen(payload) {
      this.track('wecom_tag_filter_open_dialog', Object.assign({ entry: 'button' }, payload || {}))
    },
    trackValidateFail(payload) {
      this.track('wecom_tag_filter_validation_fail', payload || {})
    },
    // ---------- Export ----------
    exportData() {
      var baseUrl = process.env.VUE_APP_MRZZ_URL || 'https://mrzz.osmyxy.com/api/'
      var token = document.cookie.replace(/(?:(?:^|.*;\s*)Mrzz-Token\s*=\s*([^;]*).*$)|^.*$/, '$1')
      var params = ['token=' + encodeURIComponent(token)]
      if (this.pageOptions.name) params.push('keyword=' + encodeURIComponent(this.pageOptions.name))
      if (this.filterUserId) params.push('userid=' + encodeURIComponent(this.filterUserId))
      if (this.hasAdvancedFilter) {
        params.push('tag_filter=' + serializeTagFilter(this.advancedFilter))
      } else if (this.filterTagId) {
        params.push('tag_id=' + encodeURIComponent(this.filterTagId))
      }
      if (this.pageOptions.type) params.push('type=' + encodeURIComponent(this.pageOptions.type))
      if (this.pageOptions.gender) params.push('gender=' + encodeURIComponent(this.pageOptions.gender))
      if (this.pageOptions.mini_matched) params.push('mini_matched=' + encodeURIComponent(this.pageOptions.mini_matched))
      if (this.pageOptions.is_pos_member) params.push('is_pos_member=' + encodeURIComponent(this.pageOptions.is_pos_member))
      if (this.pageOptions.follow_count) params.push('follow_count=' + encodeURIComponent(this.pageOptions.follow_count))
      this.track('wecom_tag_filter_export', {
        groups_count: this.hasAdvancedFilter ? this.advancedFilter.g.length : 0,
        total_tags: this.hasAdvancedFilter ? this.advancedFilter.g.reduce((s, g) => s + g.t.length, 0) : (this.filterTagId ? 1 : 0),
        result_total: this.total
      })
      window.open(baseUrl + 'wechat_official.wecom_manage/exportExternalContacts?' + params.join('&'), '_blank')
    },
    syncData() {
      this.syncing = true
      this.syncProgress = '启动中...'
      mrzzapi._z.wecom.syncExternalContacts().then(res => {
        if (res.code == 200 && res.data && res.data.task_id) {
          this.syncTaskId = res.data.task_id
          localStorage.setItem('wecom_sync_task_id', this.syncTaskId)
          this._pollSyncProgress()
        } else {
          this.syncing = false
          this.syncProgress = ''
          this.$message.error(res.msg || '启动同步失败')
        }
      }).catch(() => {
        this.syncing = false
        this.syncProgress = ''
        this.$message.error('启动同步失败')
      })
    },
    _resumeSyncIfNeeded() {
      const taskId = localStorage.getItem('wecom_sync_task_id')
      if (!taskId) return
      this.syncTaskId = taskId
      this.syncing = true
      this.syncProgress = '恢复同步状态...'
      mrzzapi._z.wecom.getSyncProgress({ task_id: taskId }).then(res => {
        if (res.code == 200 && res.data && res.data.status === 'running') {
          this.syncProgress = res.data.message || '同步中...'
          this._pollSyncProgress()
        } else {
          this._clearSyncState()
        }
      }).catch(() => {
        this._clearSyncState()
      })
    },
    _pollSyncProgress() {
      if (this.syncTimer) clearInterval(this.syncTimer)
      this.syncTimer = setInterval(() => {
        mrzzapi._z.wecom.getSyncProgress({ task_id: this.syncTaskId }).then(res => {
          if (res.code == 200 && res.data) {
            const d = res.data
            this.syncProgress = d.message + (d.progress ? ' ' + d.progress + '%' : '')
            if (d.status === 'completed') {
              this._clearSyncState()
              const r = d.result || {}
              this.$message.success('同步完成: ' + (r.new_contacts || 0) + ' 新客户, ' + (r.synced_tag_members || 0) + ' 标签同步')
              this.getDatas()
              this.fetchStats()
            } else if (d.status === 'failed') {
              this._clearSyncState()
              this.$message.error(d.message || '同步失败')
            }
          }
        }).catch(() => {})
      }, 3000)
    },
    _clearSyncState() {
      if (this.syncTimer) clearInterval(this.syncTimer)
      this.syncTimer = null
      this.syncing = false
      this.syncProgress = ''
      this.syncTaskId = null
      localStorage.removeItem('wecom_sync_task_id')
    }
  }
}
</script>

<style lang="scss" scoped>
.wecom-external {
  padding: 0 14px;

  .title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 16px;
  }

  .adv-filter-bar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px 0;
    background: #f0f7ff;
    border: 1px solid #d9ecff;
    border-radius: 4px;
    padding: 6px 10px;
    margin-bottom: 10px;
  }

  .filter-tags {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    margin-bottom: 12px;
  }

  .stat-cards {
    display: flex;
    gap: 16px;
    margin-bottom: 16px;
  }

  .stat-card {
    flex: 1;
    background: #fff;
    border: 1px solid #EBEEF5;
    border-radius: 6px;
    padding: 16px 20px;
    text-align: center;

    &.highlight {
      border-color: #409EFF;
      background: #F0F7FF;
    }

    .stat-value {
      font-size: 28px;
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
      font-size: 13px;
      color: #909399;
      margin-top: 6px;
    }
  }
}
</style>
