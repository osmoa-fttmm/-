<template>
  <div class="todoList_main area-data-page">
    <div class="title">省市区维护</div>

    <!-- 顶部统计卡 -->
    <el-row :gutter="16" class="area-stats">
      <el-col :span="6">
        <div class="area-stat-card stat-total">
          <div class="stat-icon"><i class="el-icon-location-outline" /></div>
          <div class="stat-body">
            <div class="stat-value">{{ stats.total }}</div>
            <div class="stat-label">已加载省份</div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="area-stat-card stat-active">
          <div class="stat-icon"><i class="el-icon-success" /></div>
          <div class="stat-body">
            <div class="stat-value">{{ stats.active }}</div>
            <div class="stat-label">启用省份</div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="area-stat-card stat-inactive">
          <div class="stat-icon"><i class="el-icon-remove-outline" /></div>
          <div class="stat-body">
            <div class="stat-value">{{ stats.inactive }}</div>
            <div class="stat-label">停用省份</div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="area-stat-card stat-rate">
          <div class="stat-icon"><i class="el-icon-data-line" /></div>
          <div class="stat-body">
            <div class="stat-value">{{ stats.activeRate }}<small>%</small></div>
            <div class="stat-label">启用率</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 筛选 -->
    <el-card class="cardbox area-filter-card" shadow="never">
      <div slot="header" class="clearfix">
        <div class="header">
          <div>
            <i class="el-icon-search" />
            <span>筛选查询</span>
          </div>
        </div>
      </div>
      <div class="area-filter-body">
        <div class="filter-item">
          <span class="filter-label">关键字</span>
          <el-input
            v-model="filterText"
            placeholder="输入名称 / 拼音 / 首字母"
            size="mini"
            class="filter-input"
            clearable
            @input="onFilterChange"
            @clear="onFilterChange"
          >
            <i slot="prefix" class="el-input__icon el-icon-search" />
          </el-input>
        </div>
        <div class="filter-item">
          <span class="filter-label">状态</span>
          <el-radio-group v-model="statusFilter" size="mini" @change="onStatusChange">
            <el-radio-button label="all">全部</el-radio-button>
            <el-radio-button label="1">启用</el-radio-button>
            <el-radio-button label="0">停用</el-radio-button>
          </el-radio-group>
        </div>
        <div class="filter-spacer" />
        <el-button size="mini" icon="el-icon-refresh" @click="reload">刷新</el-button>
        <el-button
          size="mini"
          :type="allExpanded ? 'default' : 'primary'"
          :icon="allExpanded ? 'el-icon-folder' : 'el-icon-folder-opened'"
          plain
          @click="toggleExpandAll"
        >
          {{ allExpanded ? '全部收起' : '展开全部省份' }}
        </el-button>
        <el-button
          size="mini"
          type="primary"
          icon="el-icon-plus"
          @click="openAddDialog(null)"
        >
          新增节点
        </el-button>
      </div>
    </el-card>

    <!-- 表格主体 -->
    <el-card class="cardbox area-table-card" shadow="never">
      <div slot="header" class="clearfix">
        <div class="header">
          <div>
            <i class="el-icon-s-grid" />
            <span>行政区划</span>
            <span class="tableTitleTips">省级节点不可启停 · 含关联门店时须二次确认</span>
          </div>
          <div class="legend">
            <span class="legend-item"><i class="dot dot-province" />省</span>
            <span class="legend-item"><i class="dot dot-city" />市</span>
            <span class="legend-item"><i class="dot dot-district" />区/县</span>
          </div>
        </div>
      </div>

      <div v-if="searchMode" class="search-result-banner">
        <i class="el-icon-search" />
        搜索 "{{ filterText }}" 命中 {{ tableData.length }} 条
        <span v-if="hasMore" class="more-warning">（结果较多，建议精确关键字 · 已展示前 200 条）</span>
      </div>

      <el-table
        ref="areaTable"
        v-loading="loading"
        :data="tableData"
        :indent="22"
        row-key="code"
        :lazy="!searchMode"
        :load="loadChildren"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
        :row-class-name="rowClassName"
        border
        stripe
        style="width: 100%;"
      >
        <el-table-column prop="sort" label="序号" width="80" align="center">
          <template slot-scope="{ row }">
            <span class="row-index" :class="'lv-' + row.level">{{ row.sort }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="名称" min-width="240">
          <template slot-scope="{ row }">
            <div class="cell-name">
              <span :class="['level-pill', 'level-pill-' + row.level]">{{ levelLabel(row.level) }}</span>
              <span class="name-text">{{ row.name }}</span>
              <el-tag
                v-if="Number(row.status) === 0"
                type="info"
                size="mini"
                effect="plain"
                class="muted-tag"
              >已停用</el-tag>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="code" label="行政区划编码" width="140" align="center">
          <template slot-scope="{ row }">
            <span class="mono-cell">{{ row.code }}</span>
          </template>
        </el-table-column>

        <el-table-column label="拼音" min-width="200">
          <template slot-scope="{ row }">
            <div class="cell-pinyin">
              <span class="pinyin-full">{{ row.pinyin || '-' }}</span>
              <el-tag v-if="row.shortCode || row.short_code" size="mini" type="info" effect="plain" class="short-code-tag">
                {{ (row.shortCode || row.short_code).toUpperCase() }}
              </el-tag>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="子节点" width="100" align="center">
          <template slot-scope="{ row }">
            <span v-if="Number(row.child_count || 0) > 0" class="count-cell count-children">
              {{ row.child_count }}
            </span>
            <span v-else class="count-cell count-empty">—</span>
          </template>
        </el-table-column>

        <el-table-column label="引用门店" width="120" align="center">
          <template slot-scope="{ row }">
            <span v-if="Number(row.store_count || 0) > 0" class="count-cell count-stores">
              <i class="el-icon-shop" /> {{ row.store_count }}
            </span>
            <span v-else class="count-cell count-empty">0</span>
          </template>
        </el-table-column>

        <el-table-column label="状态" width="110" align="center">
          <template slot-scope="{ row }">
            <el-tag
              :type="Number(row.status) === 1 ? 'success' : 'info'"
              size="mini"
              effect="dark"
              class="status-tag"
            >
              <i :class="Number(row.status) === 1 ? 'el-icon-check' : 'el-icon-close'" />
              {{ Number(row.status) === 1 ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="启停" width="100" align="center">
          <template slot-scope="{ row }">
            <el-tooltip
              :content="canEditNode(row) ? '点击切换启用/停用' : '省级节点不可启停'"
              placement="top"
              :disabled="canEditNode(row) && !rowToggling[row.code]"
            >
              <span>
                <el-switch
                  :value="Number(row.status) === 1"
                  :disabled="!canEditNode(row) || !!rowToggling[row.code]"
                  active-color="#10b981"
                  inactive-color="#cbd5e1"
                  @change="handleToggleStatus(row, $event)"
                />
              </span>
            </el-tooltip>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="240" align="center" fixed="right">
          <template slot-scope="{ row }">
            <el-button type="text" size="mini" @click="openDetail(row)">
              <i class="el-icon-view" /> 详情
            </el-button>
            <el-button
              type="text"
              size="mini"
              :disabled="!canEditNode(row)"
              @click="openEditDialog(row)"
            >
              <i class="el-icon-edit" /> 编辑
            </el-button>
            <el-button
              v-if="Number(row.level) < 3"
              type="text"
              size="mini"
              @click="openAddDialog(row)"
            >
              <i class="el-icon-plus" /> 子节点
            </el-button>
          </template>
        </el-table-column>

        <template slot="empty">
          <div class="area-empty">
            <i class="el-icon-folder-delete" />
            <p v-if="loading">加载中...</p>
            <p v-else-if="searchMode">未匹配到 “{{ filterText }}” 相关的行政区划</p>
            <p v-else>暂无数据</p>
          </div>
        </template>
      </el-table>
    </el-card>

    <!-- 详情侧滑 -->
    <el-drawer
      :visible.sync="detailVisible"
      direction="rtl"
      size="420px"
      title="行政区划详情"
      :wrapper-closable="true"
      :destroy-on-close="true"
      custom-class="area-detail-drawer"
    >
      <div v-if="detailRow" class="detail-content">
        <div class="detail-hero">
          <span :class="['level-pill', 'level-pill-' + detailRow.level]">{{ levelLabel(detailRow.level) }}</span>
          <h3 class="detail-name">{{ detailRow.name }}</h3>
          <el-tag
            :type="Number(detailRow.status) === 1 ? 'success' : 'info'"
            size="small"
            effect="dark"
          >
            {{ Number(detailRow.status) === 1 ? '启用中' : '已停用' }}
          </el-tag>
        </div>

        <div class="detail-grid">
          <div class="detail-cell">
            <div class="detail-label">行政区划编码</div>
            <div class="detail-value mono-cell">{{ detailRow.code }}</div>
          </div>
          <div class="detail-cell">
            <div class="detail-label">层级</div>
            <div class="detail-value">{{ levelLabel(detailRow.level) }}（level={{ detailRow.level }}）</div>
          </div>
          <div class="detail-cell">
            <div class="detail-label">拼音</div>
            <div class="detail-value">{{ detailRow.pinyin || '-' }}</div>
          </div>
          <div class="detail-cell">
            <div class="detail-label">首字母</div>
            <div class="detail-value">{{ (detailRow.shortCode || detailRow.short_code || '-').toUpperCase() }}</div>
          </div>
          <div class="detail-cell">
            <div class="detail-label">下级节点数</div>
            <div class="detail-value">{{ detailRow.child_count || 0 }}</div>
          </div>
          <div class="detail-cell">
            <div class="detail-label">关联门店数</div>
            <div class="detail-value">
              <span :class="Number(detailRow.store_count || 0) > 0 ? 'detail-warn' : ''">
                {{ detailRow.store_count || 0 }}
              </span>
            </div>
          </div>
          <div class="detail-cell">
            <div class="detail-label">最近更新</div>
            <div class="detail-value">{{ detailRow.updated_at || detailRow.update_time || '-' }}</div>
          </div>
        </div>

        <div v-if="!canEditNode(detailRow)" class="detail-note">
          <i class="el-icon-lock" />
          省级节点对管理员只读，仅 super-admin 可走 API 旁路启停。
        </div>
        <div v-else-if="Number(detailRow.store_count || 0) > 0 && Number(detailRow.status) === 1" class="detail-note warn">
          <i class="el-icon-warning-outline" />
          停用本节点会影响 <b>{{ detailRow.store_count }}</b> 家关联门店在新增 / 编辑下拉中的可见性。
        </div>
      </div>

      <div class="detail-footer">
        <el-button size="small" @click="detailVisible = false">关闭</el-button>
        <el-button
          v-if="canEditNode(detailRow)"
          size="small"
          :type="Number(detailRow && detailRow.status) === 1 ? 'danger' : 'primary'"
          :loading="!!(detailRow && rowToggling[detailRow.code])"
          @click="toggleFromDetail"
        >
          {{ Number(detailRow && detailRow.status) === 1 ? '停用此节点' : '启用此节点' }}
        </el-button>
      </div>
    </el-drawer>

    <!-- UA-5 (2026-05-09) · 新增节点弹窗 -->
    <el-dialog
      :visible.sync="addDialogVisible"
      title="新增行政区划节点"
      width="520px"
      :close-on-click-modal="false"
      :destroy-on-close="true"
      custom-class="area-form-dialog"
      @closed="resetAddForm"
    >
      <el-form
        ref="addForm"
        :model="addForm"
        :rules="addRules"
        label-width="110px"
        size="small"
      >
        <el-form-item label="父级节点" prop="parent_code">
          <div v-if="addForm.parent_label" class="parent-display">
            <span :class="['level-pill', 'level-pill-' + addForm.parent_level]">
              {{ levelLabel(addForm.parent_level) }}
            </span>
            <span class="parent-name">{{ addForm.parent_label }}</span>
            <span class="mono-cell parent-code">{{ addForm.parent_code }}</span>
          </div>
          <span v-else class="parent-empty">未选择（请通过"行操作 + 子节点"按钮选择父级）</span>
        </el-form-item>
        <el-form-item label="新节点层级">
          <el-tag size="small" type="info">
            {{ levelLabel(addForm.parent_level + 1) }}（level={{ addForm.parent_level + 1 }} · 自动推导）
          </el-tag>
        </el-form-item>
        <el-form-item label="行政区划编码" prop="code">
          <el-input
            v-model="addForm.code"
            placeholder="6 位数字 GB/T 2260（如 320100）"
            maxlength="6"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="名称" prop="name">
          <el-input
            v-model="addForm.name"
            placeholder="行政区划名称（最多 64 字符）"
            maxlength="64"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="addForm.sort" :min="0" :max="9999" :step="1" controls-position="right" />
          <span class="form-hint">数字越小越靠前，默认 0</span>
        </el-form-item>
        <el-form-item label="拼音 / 简码">
          <el-tag size="mini" type="info" effect="plain">提交后由后端 overtrue/pinyin 自动计算</el-tag>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button size="small" @click="addDialogVisible = false">取消</el-button>
        <el-button size="small" type="primary" :loading="addSubmitting" @click="submitAdd">确认新增</el-button>
      </div>
    </el-dialog>

    <!-- UA-5 (2026-05-09) · 编辑节点弹窗 -->
    <el-dialog
      :visible.sync="editDialogVisible"
      title="编辑行政区划节点"
      width="520px"
      :close-on-click-modal="false"
      :destroy-on-close="true"
      custom-class="area-form-dialog"
      @closed="resetEditForm"
    >
      <el-form
        ref="editForm"
        :model="editForm"
        :rules="editRules"
        label-width="110px"
        size="small"
      >
        <el-form-item label="行政区划编码">
          <el-input v-model="editForm.code" readonly class="readonly-input" />
          <span class="form-hint">不可修改 · 防止历史数据回填命中率破坏</span>
        </el-form-item>
        <el-form-item label="层级">
          <el-tag size="small" type="info">
            {{ levelLabel(editForm.level) }}（level={{ editForm.level }} · 不可修改）
          </el-tag>
        </el-form-item>
        <el-form-item label="父级编码">
          <el-input v-model="editForm.parent_code" readonly class="readonly-input" />
          <span class="form-hint">不可修改 · 防止树结构错位</span>
        </el-form-item>
        <el-form-item label="名称" prop="name">
          <el-input
            v-model="editForm.name"
            placeholder="行政区划名称（最多 64 字符）"
            maxlength="64"
            show-word-limit
          />
          <span class="form-hint">改名后 拼音 / 简码 由后端自动重算</span>
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="editForm.sort" :min="0" :max="9999" :step="1" controls-position="right" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="editForm.status">
            <el-radio-button :label="1">启用</el-radio-button>
            <el-radio-button :label="0">停用</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="editForm.pinyin || editForm.shortCode" label="当前拼音">
          <span class="readonly-text">{{ editForm.pinyin || '-' }}</span>
          <el-tag v-if="editForm.shortCode" size="mini" type="info" effect="plain" class="short-code-tag">
            {{ (editForm.shortCode || '').toUpperCase() }}
          </el-tag>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button size="small" @click="editDialogVisible = false">取消</el-button>
        <el-button size="small" type="primary" :loading="editSubmitting" @click="submitEdit">保存修改</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

const LEVEL_TEXT = { 1: '省', 2: '市', 3: '区/县' }

export default {
  name: 'AreaDataIndex',
  data() {
    return {
      filterText: '',
      filterTimer: null,
      statusFilter: 'all',
      tableData: [],
      // lazy 加载缓存：parentCode -> resolve fn（reload 时清空，但元素树状态由 row-key 维持）
      lazyResolveMap: {},
      // 当前正在切换状态的节点 code -> true，防重复点击
      rowToggling: {},
      loading: false,
      allExpanded: false,
      detailVisible: false,
      detailRow: null,
      // UA-5 (2026-05-09) · 新增弹窗
      addDialogVisible: false,
      addSubmitting: false,
      addForm: {
        code: '',
        name: '',
        parent_code: '',
        parent_label: '',
        parent_level: 0,
        sort: 0
      },
      addRules: {
        code: [
          { required: true, message: '请输入 6 位行政区划编码', trigger: 'blur' },
          { pattern: /^\d{6}$/, message: '必须是 6 位数字（GB/T 2260）', trigger: 'blur' }
        ],
        name: [
          { required: true, message: '请输入名称', trigger: 'blur' },
          { max: 64, message: '名称最多 64 字符', trigger: 'blur' }
        ],
        parent_code: [
          { required: true, message: '请通过"行操作 + 子节点"按钮选择父级', trigger: 'change' }
        ]
      },
      // UA-5 (2026-05-09) · 编辑弹窗
      editDialogVisible: false,
      editSubmitting: false,
      editForm: {
        code: '',
        name: '',
        parent_code: '',
        level: 0,
        sort: 0,
        status: 1,
        pinyin: '',
        shortCode: ''
      },
      editRules: {
        name: [
          { required: true, message: '请输入名称', trigger: 'blur' },
          { max: 64, message: '名称最多 64 字符', trigger: 'blur' }
        ]
      },
      // ISSUE-161 · 搜索态状态
      reqSeq: 0,
      provinceCache: [],
      searchMode: false,
      hasMore: false
    }
  },
  computed: {
    stats() {
      // ISSUE-161 · 改读 provinceCache 防搜索态污染统计卡（AC-6）
      const total = this.provinceCache.length
      let active = 0
      let inactive = 0
      this.provinceCache.forEach((row) => {
        if (Number(row.status) === 1) active += 1
        else inactive += 1
      })
      const rate = total > 0 ? Math.round((active / total) * 100) : 0
      return { total, active, inactive, activeRate: rate }
    }
  },
  mounted() {
    this.fetchRoot()
  },
  methods: {
    levelLabel(level) {
      return LEVEL_TEXT[Number(level)] || '-'
    },
    rowClassName({ row }) {
      const cls = ['area-row', 'area-row-level-' + row.level]
      if (Number(row.status) === 0) cls.push('area-row-disabled')
      return cls.join(' ')
    },
    canEditNode(row) {
      if (!row) return false
      if (Number(row.level) === 1) return false
      return true
    },
    async fetchRoot() {
      // ISSUE-161 · 搜索分支 + reqSeq 防 stale 渲染 + provinceCache 同步 + catch 重置（AC-5/6/7/8 + NP-4）
      this.loading = true
      const mySeq = ++this.reqSeq
      const kw = (this.filterText || '').trim()
      const isSearchReq = kw !== ''
      try {
        if (isSearchReq) {
          const res = await mrzzapi.apiArea.adminSearch({ keyword: kw, status: this.statusFilter })
          if (mySeq !== this.reqSeq) return
          const payload = (res && res.data) || { rows: [], has_more: false }
          const list = (payload.rows || []).map((item) => ({
            ...item,
            hasChildren: false
          }))
          this.tableData = list
          this.hasMore = !!payload.has_more
          this.searchMode = true
        } else {
          const res = await mrzzapi.apiArea.adminList({
            parent_code: '0',
            keyword: '',
            status: this.statusFilter
          })
          if (mySeq !== this.reqSeq) return
          const list = ((res && res.data) ? res.data : []).map((item) => ({
            ...item,
            hasChildren: Number(item.level) < 3
          }))
          this.tableData = list
          this.provinceCache = list
          this.hasMore = false
          this.searchMode = false
        }
      } catch (e) {
        if (mySeq !== this.reqSeq) return
        console.error('[areaData] fetchRoot failed', e)
        // NP-4 v2.1 修订：错误文案 + 状态重置按当前 isSearchReq 分支
        this.$message.error(isSearchReq ? '搜索失败' : '加载省市区列表失败')
        this.tableData = []
        this.hasMore = false
        this.searchMode = isSearchReq
      } finally {
        if (mySeq === this.reqSeq) this.loading = false
      }
    },
    async loadChildren(tree, treeNode, resolve) {
      // ISSUE-161 · 搜索态时不触发 lazy（hasChildren 已置 false 实际不会进入 · 防御性短路）
      if (this.searchMode) {
        resolve([])
        return
      }
      // el-table lazy load 回调：tree=row 数据 / treeNode=树节点 meta / resolve=回填子节点
      try {
        const res = await mrzzapi.apiArea.adminList({
          parent_code: tree.code,
          keyword: this.filterText || '',
          status: this.statusFilter
        })
        const list = ((res && res.data) ? res.data : []).map((item) => ({
          ...item,
          hasChildren: Number(item.level) < 3
        }))
        this.lazyResolveMap[tree.code] = resolve
        resolve(list)
      } catch (e) {
        console.error('[areaData] loadChildren failed', e)
        this.$message.error('加载下级节点失败')
        resolve([])
      }
    },
    onFilterChange() {
      // 节流：300ms 内多次输入合并一次请求
      if (this.filterTimer) clearTimeout(this.filterTimer)
      this.filterTimer = setTimeout(() => {
        this.reload()
      }, 300)
    },
    onStatusChange() {
      this.reload()
    },
    reload() {
      // 清空懒加载状态 → 重拉根节点
      this.lazyResolveMap = {}
      // el-table lazyTreeNodeMap 重置（强制 row-key 维持新树状态）
      const table = this.$refs.areaTable
      if (table && table.store && table.store.states && table.store.states.lazyTreeNodeMap) {
        table.store.states.lazyTreeNodeMap = {}
      }
      // ISSUE-161 · 搜索态状态全清
      this.reqSeq = 0
      this.searchMode = false
      this.hasMore = false
      this.allExpanded = false
      this.fetchRoot()
    },
    toggleExpandAll() {
      const table = this.$refs.areaTable
      if (!table) return
      const target = !this.allExpanded
      this.tableData.forEach((row) => {
        table.toggleRowExpansion(row, target)
      })
      this.allExpanded = target
    },
    openDetail(row) {
      this.detailRow = row
      this.detailVisible = true
    },
    async toggleFromDetail() {
      if (!this.detailRow) return
      const newVal = Number(this.detailRow.status) !== 1
      await this.handleToggleStatus(this.detailRow, newVal)
    },
    async handleToggleStatus(row, newVal) {
      const newStatus = newVal ? 1 : 0
      const action = newStatus === 1 ? '启用' : '停用'

      // 二次确认（停用且 store_count > 0 时强警告 · 强制输入「确认停用」放行）
      if (newStatus === 0 && Number(row.store_count || 0) > 0) {
        const html = '<div class="area-confirm">' +
          '<div class="area-confirm-banner"><i class="el-icon-warning"></i> 高风险操作</div>' +
          '<p class="area-confirm-lead">即将停用 <b>' + this.escape(row.name) + '</b>（编码 <span class="mono">' + row.code + '</span>）。</p>' +
          '<p class="area-confirm-impact">该节点当前关联 <b class="impact-num">' + row.store_count + '</b> 家门店。停用后，这些门店在新增 / 编辑「省市区」下拉中将无法被选中。</p>' +
          '<p class="area-confirm-note">请输入下方文字以确认：<code>确认停用</code></p>' +
          '</div>'
        try {
          await this.$prompt(html, '二次确认', {
            confirmButtonText: '确认停用',
            cancelButtonText: '取消',
            type: 'warning',
            dangerouslyUseHTMLString: true,
            inputPlaceholder: '请输入「确认停用」',
            inputValidator: (val) => val === '确认停用' || '输入不一致，请输入「确认停用」'
          })
        } catch (cancelErr) {
          // 取消：switch 通过 :value 自动回归
          this.$forceUpdate()
          return
        }
      }

      this.$set(this.rowToggling, row.code, true)
      try {
        const res = await mrzzapi.apiArea.adminSetStatus({
          code: row.code,
          status: newStatus,
          force: Number(row.store_count || 0) > 0 && newStatus === 0
        })
        row.status = newStatus
        const versionStr = res && res.data && res.data.version ? ' · v' + res.data.version : ''
        this.$message.success(action + '成功' + versionStr)
        // 同步详情面板
        if (this.detailRow && this.detailRow.code === row.code) {
          this.detailRow = { ...this.detailRow, status: newStatus }
        }
        // 刷新当前父级的子节点（确保 child_count / store_count 等聚合数即时同步）
        this.refreshSubtreeOf(row)
      } catch (e) {
        const errResp = e && e.response && e.response.data
        const errcode = errResp && errResp.errcode
        if (errcode === 'AREA_LEVEL_1_LOCKED') {
          this.$message.error('省级节点禁止启停')
        } else if (errcode === 'AREA_HAS_STORES') {
          const sc = errResp && errResp.data && errResp.data.store_count
          this.$message.warning('存在 ' + (sc || '部分') + ' 家关联门店，需二次确认')
        } else if (errcode === 'AREA_NOT_FOUND') {
          this.$message.error('节点不存在或已删除')
        } else {
          this.$message.error(action + '失败：' + (e.message || '未知错误'))
        }
        this.$forceUpdate()
      } finally {
        this.$set(this.rowToggling, row.code, false)
      }
    },
    refreshSubtreeOf(row) {
      // 找出父级 code（顶层节点 row.parent_code 可能为 null/0/'0'）
      const parentCode = (row.parent_code === null || row.parent_code === undefined || row.parent_code === '0' || Number(row.parent_code) === 0) ? null : row.parent_code
      if (parentCode === null) {
        // 根级变化：整树 reload
        this.reload()
        return
      }
      // 子级变化：重拉父级 children
      mrzzapi.apiArea.adminList({
        parent_code: parentCode,
        keyword: this.filterText || '',
        status: this.statusFilter
      }).then((res) => {
        const newChildren = ((res && res.data) ? res.data : []).map((item) => ({
          ...item,
          hasChildren: Number(item.level) < 3
        }))
        const table = this.$refs.areaTable
        if (table && table.store && table.store.states) {
          // 更新 lazyTreeNodeMap 中对应父节点的 children 缓存
          const map = table.store.states.lazyTreeNodeMap || {}
          if (map[parentCode]) {
            this.$set(map, parentCode, newChildren)
          }
        }
      }).catch(() => {
        // 静默失败 · 不打扰用户（主操作 toast 已展示）
      })
    },
    escape(str) {
      if (str === null || str === undefined) return ''
      return String(str).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        '\'': '&#39;'
      })[c])
    },
    // UA-5 (2026-05-09) · 新增节点
    openAddDialog(parentRow) {
      // parentRow=null → 顶部"新增节点"按钮（要求选父级）
      // parentRow=具体行 → 行操作"+ 子节点"按钮（自动预填父级）
      this.addForm = {
        code: '',
        name: '',
        parent_code: parentRow ? String(parentRow.code) : '',
        parent_label: parentRow ? parentRow.name : '',
        parent_level: parentRow ? Number(parentRow.level) : 0,
        sort: 0
      }
      this.addDialogVisible = true
    },
    resetAddForm() {
      if (this.$refs.addForm) this.$refs.addForm.clearValidate()
      this.addForm = {
        code: '',
        name: '',
        parent_code: '',
        parent_label: '',
        parent_level: 0,
        sort: 0
      }
      this.addSubmitting = false
    },
    submitAdd() {
      if (!this.addForm.parent_code) {
        this.$message.warning('请通过表格行操作的「+ 子节点」按钮选择父级')
        return
      }
      this.$refs.addForm.validate(async(valid) => {
        if (!valid) return
        this.addSubmitting = true
        try {
          const res = await mrzzapi.apiArea.adminAdd({
            code: this.addForm.code,
            name: this.addForm.name,
            parent_code: this.addForm.parent_code,
            sort: this.addForm.sort
          })
          const versionStr = res && res.data && res.data.version ? ' · ' + res.data.version : ''
          this.$message.success('新增成功' + versionStr)
          this.addDialogVisible = false
          // 刷新父级 children
          this.refreshSubtreeOf({ parent_code: this.addForm.parent_code, code: this.addForm.code })
        } catch (e) {
          const errResp = e && e.response && e.response.data
          const errcode = errResp && errResp.errcode
          const map = {
            INVALID_PARAMS: '参数缺失',
            INVALID_CODE_FORMAT: '编码必须 6 位数字（GB/T 2260）',
            NAME_TOO_LONG: '名称超长（最多 64 字符）',
            PARENT_NOT_FOUND: '父级节点不存在',
            MAX_DEPTH_REACHED: '已达最深层级（区/县），不能再下钻',
            CODE_DUPLICATE: '编码已存在',
            AREA_TX_FAILED: '事务失败'
          }
          this.$message.error(map[errcode] || ('新增失败：' + (e.message || '未知错误')))
        } finally {
          this.addSubmitting = false
        }
      })
    },
    // UA-5 (2026-05-09) · 编辑节点
    openEditDialog(row) {
      if (!this.canEditNode(row)) {
        this.$message.warning('省级节点禁止编辑')
        return
      }
      this.editForm = {
        code: String(row.code || ''),
        name: row.name || '',
        parent_code: row.parent_code != null ? String(row.parent_code) : '',
        level: Number(row.level || 0),
        sort: Number(row.sort || 0),
        status: Number(row.status) === 1 ? 1 : 0,
        pinyin: row.pinyin || '',
        shortCode: row.shortCode || row.short_code || ''
      }
      this.editDialogVisible = true
    },
    resetEditForm() {
      if (this.$refs.editForm) this.$refs.editForm.clearValidate()
      this.editForm = {
        code: '',
        name: '',
        parent_code: '',
        level: 0,
        sort: 0,
        status: 1,
        pinyin: '',
        shortCode: ''
      }
      this.editSubmitting = false
    },
    submitEdit() {
      this.$refs.editForm.validate(async(valid) => {
        if (!valid) return
        this.editSubmitting = true
        try {
          const payload = {
            code: this.editForm.code,
            name: this.editForm.name,
            sort: this.editForm.sort,
            status: this.editForm.status
          }
          const res = await mrzzapi.apiArea.adminEdit(payload)
          const versionStr = res && res.data && res.data.version ? ' · ' + res.data.version : ''
          this.$message.success('保存成功' + versionStr)
          this.editDialogVisible = false
          // 刷新父级 children
          this.refreshSubtreeOf({ parent_code: this.editForm.parent_code, code: this.editForm.code })
        } catch (e) {
          const errResp = e && e.response && e.response.data
          const errcode = errResp && errResp.errcode
          const map = {
            AREA_NOT_FOUND: '节点不存在或已删除',
            AREA_LEVEL_1_LOCKED: '省级节点禁止编辑',
            INVALID_PARAMS: '参数错误',
            NAME_TOO_LONG: '名称超长',
            NO_FIELDS_TO_UPDATE: '无可更新字段',
            AREA_TX_FAILED: '事务失败'
          }
          this.$message.error(map[errcode] || ('保存失败：' + (e.message || '未知错误')))
        } finally {
          this.editSubmitting = false
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';

.area-data-page {
  padding: 20px 24px 32px;
  min-height: 100%;
  background: $slate-50;
}

// === 顶部统计卡 ===
.area-stats {
  margin-bottom: 16px;
}

.area-stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  background: #fff;
  border: 1px solid $slate-200;
  border-radius: $radius-lg;
  box-shadow: $shadow-sm;
  transition: box-shadow 180ms ease, transform 180ms ease;

  &:hover {
    box-shadow: $shadow-md;
    transform: translateY(-1px);
  }

  .stat-icon {
    width: 44px;
    height: 44px;
    border-radius: $radius-md;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    flex-shrink: 0;
  }

  .stat-body {
    flex: 1;
    min-width: 0;
  }

  .stat-value {
    font-size: 24px;
    font-weight: 600;
    line-height: 1.1;
    color: $slate-800;
    letter-spacing: -0.01em;

    small {
      font-size: 14px;
      font-weight: 500;
      color: $slate-500;
      margin-left: 2px;
    }
  }

  .stat-label {
    font-size: 12px;
    color: $slate-500;
    margin-top: 4px;
    letter-spacing: 0.02em;
  }

  &.stat-total .stat-icon { background: $indigo-50; color: $indigo-600; }
  &.stat-active .stat-icon { background: $color-success-light; color: $color-success; }
  &.stat-inactive .stat-icon { background: $slate-100; color: $slate-500; }
  &.stat-rate .stat-icon { background: $color-warning-light; color: $color-warning; }
}

// === 筛选区 ===
.cardbox {
  margin-bottom: 14px;
  border: 1px solid $slate-200;
  border-radius: $radius-lg;

  ::v-deep .el-card__header {
    padding: 12px 18px;
    border-bottom: 1px solid $slate-100;
  }

  ::v-deep .el-card__body {
    padding: 16px 18px;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: $slate-700;
    font-weight: 600;
    font-size: 14px;

    > div:first-child {
      display: flex;
      align-items: center;
      gap: 6px;

      i {
        color: $indigo-500;
      }
    }

    .tableTitleTips {
      font-size: 12px;
      color: $slate-400;
      font-weight: 400;
      margin-left: 10px;
    }
  }
}

.area-filter-body {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;

  .filter-item {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .filter-label {
    font-size: 12px;
    color: $slate-500;
    white-space: nowrap;
  }

  .filter-input {
    width: 280px;
  }

  .filter-spacer {
    flex: 1;
  }
}

// === Legend ===
.legend {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 12px;
  color: $slate-500;
  font-weight: 400;

  .legend-item {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .dot {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;

    &.dot-province { background: $indigo-500; }
    &.dot-city { background: $indigo-300; }
    &.dot-district { background: $slate-300; }
  }
}

// === 表格区 ===
.area-table-card {
  ::v-deep .el-card__body {
    padding: 0;
  }

  ::v-deep .el-table {
    border-radius: 0 0 $radius-lg $radius-lg;
    overflow: hidden;
  }

  ::v-deep .el-table__header th {
    background: $slate-50 !important;
    color: $slate-600;
    font-weight: 600;
    font-size: 12px;
    letter-spacing: 0.02em;
  }

  ::v-deep .area-row td {
    transition: background 120ms ease;
  }

  ::v-deep .area-row-disabled {
    background: $slate-50 !important;

    .name-text {
      color: $slate-400;
    }
  }

  ::v-deep .el-table__row:hover > td {
    background: $indigo-50 !important;
  }
}

// === 名称单元格 ===
.cell-name {
  display: flex;
  align-items: center;
  gap: 8px;

  .name-text {
    color: $slate-800;
    font-weight: 500;
    font-size: 13px;
  }

  .muted-tag {
    margin-left: 4px;
  }
}

.level-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 18px;
  flex-shrink: 0;

  &.level-pill-1 {
    background: $indigo-50;
    color: $indigo-700;
    border: 1px solid $indigo-100;
  }

  &.level-pill-2 {
    background: #fff;
    color: $indigo-500;
    border: 1px solid $indigo-200;
  }

  &.level-pill-3 {
    background: #fff;
    color: $slate-500;
    border: 1px solid $slate-200;
  }
}

.mono-cell {
  font-family: ui-monospace, SFMono-Regular, 'JetBrains Mono', Consolas, monospace;
  font-size: 12px;
  color: $slate-600;
  letter-spacing: 0.01em;
}

// === 拼音单元格 ===
.cell-pinyin {
  display: flex;
  align-items: center;
  gap: 6px;

  .pinyin-full {
    color: $slate-500;
    font-size: 12px;
    font-style: italic;
  }

  .short-code-tag {
    font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
    font-size: 11px;
    letter-spacing: 0.05em;
  }
}

// === 计数单元格 ===
.count-cell {
  font-size: 13px;
  font-variant-numeric: tabular-nums;

  &.count-children {
    color: $indigo-600;
    font-weight: 600;
  }

  &.count-stores {
    color: $color-warning;
    font-weight: 600;

    i {
      margin-right: 2px;
    }
  }

  &.count-empty {
    color: $slate-300;
  }
}

// === 状态 tag ===
.status-tag {
  display: inline-flex;
  align-items: center;
  gap: 3px;

  i {
    font-size: 12px;
  }
}

// === 空态 ===
.area-empty {
  padding: 60px 0;
  text-align: center;
  color: $slate-400;

  i {
    font-size: 48px;
    color: $slate-200;
  }

  p {
    margin: 12px 0 0;
    font-size: 13px;
  }
}

// === 详情侧滑 ===
.area-detail-drawer {
  ::v-deep .el-drawer__header {
    padding: 16px 20px;
    margin-bottom: 0;
    border-bottom: 1px solid $slate-100;
  }

  ::v-deep .el-drawer__body {
    padding: 0;
    display: flex;
    flex-direction: column;
  }
}

.detail-content {
  padding: 20px;
  flex: 1;
  overflow-y: auto;
}

.detail-hero {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding-bottom: 18px;
  border-bottom: 1px solid $slate-100;
  margin-bottom: 18px;

  .detail-name {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: $slate-800;
    letter-spacing: -0.01em;
    flex: 1;
    min-width: 0;
  }
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px 20px;
}

.detail-cell {
  .detail-label {
    font-size: 11px;
    color: $slate-400;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 4px;
  }

  .detail-value {
    font-size: 13px;
    color: $slate-700;
    font-weight: 500;
  }

  .detail-warn {
    color: $color-warning;
    font-weight: 600;
  }
}

.detail-note {
  margin-top: 18px;
  padding: 10px 12px;
  background: $slate-50;
  border-left: 3px solid $slate-300;
  border-radius: 0 $radius-sm $radius-sm 0;
  font-size: 12px;
  color: $slate-600;
  line-height: 1.6;

  i {
    margin-right: 4px;
    color: $slate-500;
  }

  &.warn {
    background: $color-warning-light;
    border-left-color: $color-warning;
    color: #92400e;

    i {
      color: $color-warning;
    }
  }
}

.detail-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 14px 20px;
  border-top: 1px solid $slate-100;
  background: #fff;
}

// === UA-5 (2026-05-09) · 新增 / 编辑弹窗 ===
.parent-display {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: $slate-50;
  border: 1px solid $slate-200;
  border-radius: $radius-md;
  padding: 6px 10px;

  .parent-name {
    font-weight: 500;
    color: $slate-800;
  }

  .parent-code {
    font-size: 12px;
    color: $slate-500;
  }
}

.parent-empty {
  color: $slate-500;
  font-size: 13px;
  font-style: italic;
}

.form-hint {
  display: inline-block;
  margin-left: 10px;
  font-size: 12px;
  color: $slate-500;
}

.readonly-input ::v-deep .el-input__inner {
  background: $slate-50;
  color: $slate-600;
  cursor: not-allowed;
}

.readonly-text {
  color: $slate-700;
  font-family: 'Monaco', 'Menlo', 'Consolas', 'Courier New', monospace;
}

.row-index {
  display: inline-block;
  min-width: 24px;
  font-variant-numeric: tabular-nums;
  &.lv-1 { font-weight: 700; color: $slate-800; }
  &.lv-2 { font-weight: 500; color: $slate-600; }
  &.lv-3 { font-weight: 400; color: $slate-400; font-size: $font-size-sm; }
}
</style>

<style lang="scss">
@import '@/styles/variables.scss';

// === 二次确认弹窗（非 scoped · MessageBox 渲染在 body） ===
.area-confirm {
  font-size: 13px;
  line-height: 1.65;
  color: $slate-700;

  .area-confirm-banner {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    background: $color-danger-light;
    color: $color-danger;
    border-radius: $radius-sm;
    font-weight: 600;
    font-size: 12px;
    margin-bottom: 10px;

    i {
      font-size: 14px;
    }
  }

  .area-confirm-lead {
    margin: 0 0 8px;
  }

  .area-confirm-impact {
    margin: 0 0 12px;
    padding: 10px 12px;
    background: $color-warning-light;
    border-left: 3px solid $color-warning;
    border-radius: 0 $radius-sm $radius-sm 0;
    color: #92400e;

    .impact-num {
      color: $color-danger;
      font-size: 15px;
    }
  }

  .area-confirm-note {
    margin: 0;
    color: $slate-500;
    font-size: 12px;

    code {
      padding: 1px 6px;
      background: $slate-100;
      border-radius: 3px;
      color: $color-danger;
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-size: 12px;
    }
  }

  .mono {
    font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
    background: $slate-100;
    padding: 1px 5px;
    border-radius: 3px;
    font-size: 12px;
  }
}

.search-result-banner {
  padding: 10px 16px;
  background: $indigo-50;
  border-bottom: 1px solid $indigo-100;
  font-size: 13px;
  color: $slate-700;

  i {
    color: $indigo-500;
    margin-right: 6px;
  }

  .more-warning {
    color: $color-warning;
    margin-left: 10px;
    font-size: 12px;
  }
}
</style>
