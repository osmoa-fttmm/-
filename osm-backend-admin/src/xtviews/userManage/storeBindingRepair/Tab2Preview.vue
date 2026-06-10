<template>
  <div>
    <div class="header">
      <span>当前问题门店：{{ problemStoreIds.length }} 家</span>
      <el-radio-group
        v-model="nonPosBehavior"
        @change="onBehaviorChanged"
      >
        <el-radio-button label="skip">非 POS 不动</el-radio-button>
        <el-radio-button label="dirty_store_to_fallback">非POS+停用门店→fallback</el-radio-button>
        <el-radio-button label="allowlist">允许勾选放行</el-radio-button>
        <el-radio-button label="all">非 POS 全部走 fallback</el-radio-button>
      </el-radio-group>
      <el-button
        :loading="loading"
        @click="loadPreview"
      >
        刷新预览
      </el-button>
    </div>

    <div
      v-if="summary"
      class="summary"
    >
      命中 {{ summary.total }} | POS {{ summary.pos === null ? '加载中' : summary.pos }} | 非POS {{ summary.nonPos === null ? '加载中' : summary.nonPos }} | 模式 {{ mode === 'full' ? '全量' : '分页' }}
    </div>

    <div class="view-toggle">
      <el-radio-group
        v-model="viewMode"
        size="small"
      >
        <el-radio-button label="aggregate">聚合视图（源 → 目标）</el-radio-button>
        <el-radio-button label="detail">明细视图</el-radio-button>
      </el-radio-group>
      <span
        v-if="viewMode === 'aggregate'"
        class="view-hint"
      >
        提示：目标门店若同时也在问题门店清单内，标红色「⚠ 目标也是问题门店」 — 数据脏（如 is_offline 误标），建议在 Tab1 把它也加入问题门店或修 osm_store 数据
      </span>
    </div>

    <el-table
      v-if="viewMode === 'aggregate'"
      ref="aggregateTable"
      v-loading="loading"
      :data="aggregateRows"
      border
      max-height="520"
      row-key="aggKey"
      @selection-change="onAggregateSelectionChange"
    >
      <el-table-column
        type="selection"
        :selectable="row => row.targetSource !== 'skip'"
        reserve-selection
        width="48"
      />
      <el-table-column
        prop="fromStoreName"
        label="源门店（问题门店）"
        min-width="220"
      />
      <el-table-column
        label="→"
        width="40"
        align="center"
      >
        <template>→</template>
      </el-table-column>
      <el-table-column
        label="目标门店"
        min-width="220"
      >
        <template slot-scope="{row}">
          <span :class="{ 'dirty-target': row.targetIsAlsoProblemStore }">
            {{ row.targetStoreName || '(跳过/无目标)' }}
          </span>
          <el-tag
            v-if="row.targetIsAlsoProblemStore"
            type="danger"
            size="mini"
            style="margin-left:6px"
          >
            目标也是问题门店
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="目标来源"
        width="100"
      >
        <template slot-scope="{row}">
          <el-tag
            v-if="row.targetSource === 'pos'"
            type="success"
            size="mini"
          >
            POS
          </el-tag>
          <el-tag
            v-else-if="row.targetSource === 'fallback'"
            type="warning"
            size="mini"
          >
            fallback
          </el-tag>
          <el-tag
            v-else
            type="info"
            size="mini"
          >
            跳过
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        prop="count"
        label="用户数"
        width="100"
        align="right"
        sortable
      />
    </el-table>

    <el-table
      v-if="viewMode === 'detail'"
      ref="previewTable"
      v-loading="loading"
      :data="list"
      border
      max-height="520"
      @selection-change="onSelectionChange"
    >
      <el-table-column
        type="selection"
        width="48"
      />
      <el-table-column
        label="openid 后4"
        width="100"
      >
        <template slot-scope="{row}">
          {{ row.openid.slice(-4) }}
        </template>
      </el-table-column>
      <el-table-column
        prop="phoneMasked"
        label="手机"
        width="140"
      />
      <el-table-column
        prop="fromStoreName"
        label="当前门店"
        min-width="160"
      />
      <el-table-column
        prop="targetStoreName"
        label="建议目标门店"
        min-width="160"
      />
      <el-table-column
        label="状态"
        width="100"
      >
        <template slot-scope="{row}">
          <el-tag
            v-if="row.isPosMember"
            type="success"
          >
            POS
          </el-tag>
          <el-tag
            v-else
            type="info"
          >
            非POS
          </el-tag>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-if="mode === 'paged' && summary"
      :current-page.sync="currpage"
      :page-size="pagesize"
      :total="summary.total"
      layout="prev, pager, next, jumper, total"
      @current-change="loadPreview"
    />

    <div class="footer">
      <span>已勾选 {{ selectedCount }} / {{ summary ? summary.total : 0 }}</span>
      <el-button
        type="primary"
        :disabled="selectedCount === 0 || starting"
        :loading="starting"
        @click="onNext"
      >
        下一步：执行 →
      </el-button>
    </div>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi_z'

const PREVIEW_TTL = 10 * 60 * 1000

export default {
  name: 'Tab2Preview',
  props: {
    problemStoreIds: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      viewMode: 'aggregate', // 'aggregate' | 'detail'
      nonPosBehavior: 'dirty_store_to_fallback',
      list: [],
      summary: null,
      mode: 'empty',
      currpage: 1,
      pagesize: 200,
      loading: false,
      starting: false,
      previewedAt: 0,

      // 选择状态
      selectedOpenidsFull: new Set(), // full 模式下精确勾选集合（明细视图）
      excludeOpenids: [], // paged 模式下反勾的明细
      selectedNonPosOpenids: [], // 非 POS 中被勾选放行的（仅 allowlist 模式下使用）
      selectedAggKeys: new Set() // 聚合视图勾选的 aggKey 集合
    }
  },
  computed: {
    selectedCount() {
      if (!this.summary) return 0
      if (this.viewMode === 'aggregate') {
        // 聚合视图：勾选的 aggKey 对应的总用户数
        let n = 0
        for (const row of this.aggregateRows) {
          if (this.selectedAggKeys.has(row.aggKey)) n += row.count
        }
        return n
      }
      if (this.mode === 'full') {
        return this.selectedOpenidsFull.size
      }
      // paged: total 减去反勾数
      return Math.max(0, this.summary.total - this.excludeOpenids.length)
    },
    aggregateRows() {
      // 按 (fromStoreId, targetStoreId, targetSource) GROUP BY 聚合
      const map = new Map()
      const problemSet = new Set(this.problemStoreIds || [])
      for (const r of this.list) {
        const key = `${r.fromStoreId}|${r.targetStoreId || ''}|${r.targetSource}`
        if (!map.has(key)) {
          map.set(key, {
            aggKey: key,
            fromStoreId: r.fromStoreId,
            fromStoreName: r.fromStoreName || '(空)',
            targetStoreId: r.targetStoreId,
            targetStoreName: r.targetStoreName,
            targetSource: r.targetSource,
            targetIsAlsoProblemStore: r.targetStoreId ? problemSet.has(r.targetStoreId) : false,
            count: 0
          })
        }
        map.get(key).count++
      }
      return Array.from(map.values()).sort((a, b) => b.count - a.count)
    }
  },
  watch: {
    problemStoreIds: {
      immediate: true,
      handler() {
        if (this.problemStoreIds && this.problemStoreIds.length > 0) {
          this.loadPreview()
        }
      }
    }
  },
  methods: {
    onBehaviorChanged() {
      this.currpage = 1
      this.excludeOpenids = []
      this.selectedNonPosOpenids = []
      this.selectedOpenidsFull = new Set()
      this.loadPreview()
    },
    loadPreview() {
      if (!this.problemStoreIds || !this.problemStoreIds.length) {
        return
      }
      this.loading = true
      mrzzapi._z.fansStoreRepair.preview({
        problemStoreIds: this.problemStoreIds,
        nonPosBehavior: this.nonPosBehavior,
        currpage: this.currpage,
        pagesize: this.pagesize
      }).then((res) => {
        if (res.code === 200) {
          this.list = res.data.list || []
          this.summary = res.data.summary
          this.mode = res.data.mode
          this.previewedAt = Date.now()
          this.$nextTick(() => this.applyDefaultSelection())
        }
      }).finally(() => {
        this.loading = false
      })
    },
    applyDefaultSelection() {
      // 聚合视图默认全选所有 non-skip
      this.selectedAggKeys = new Set(
        this.aggregateRows
          .filter((r) => r.targetSource !== 'skip')
          .map((r) => r.aggKey)
      )
      const aggTbl = this.$refs.aggregateTable
      if (aggTbl) {
        this.aggregateRows.forEach((row) => {
          aggTbl.toggleRowSelection(row, this.selectedAggKeys.has(row.aggKey))
        })
      }

      // 明细视图默认勾选
      const tbl = this.$refs.previewTable
      if (!tbl) return
      this.list.forEach((row) => {
        const shouldSelect = this.shouldDefaultSelect(row)
        tbl.toggleRowSelection(row, shouldSelect)
      })
    },
    onAggregateSelectionChange(rows) {
      this.selectedAggKeys = new Set(rows.map((r) => r.aggKey))
    },
    shouldDefaultSelect(row) {
      // POS 命中默认勾选
      if (row.isPosMember) {
        if (this.mode === 'paged') {
          // paged 模式下若已被反勾则不勾
          return !this.excludeOpenids.includes(row.openid)
        }
        return true
      }
      // 非 POS：仅 'all' 模式默认勾，'allowlist' 默认不勾，'skip' 默认不勾
      if (this.nonPosBehavior === 'all') {
        if (this.mode === 'paged') {
          return !this.excludeOpenids.includes(row.openid)
        }
        return true
      }
      return false
    },
    onSelectionChange(rows) {
      const set = new Set(rows.map((r) => r.openid))
      if (this.mode === 'full') {
        this.selectedOpenidsFull = set
        this.selectedNonPosOpenids = rows
          .filter((r) => !r.isPosMember)
          .map((r) => r.openid)
      } else {
        // paged: 维护 excludeOpenids（当前页未勾选 → 加入 exclude；已勾选 → 从 exclude 移除）
        this.list.forEach((row) => {
          if (!set.has(row.openid)) {
            if (!this.excludeOpenids.includes(row.openid)) {
              this.excludeOpenids.push(row.openid)
            }
          } else {
            this.excludeOpenids = this.excludeOpenids.filter((o) => o !== row.openid)
          }
        })
        // paged 下 selectedNonPosOpenids 仅当 allowlist 模式有意义；
        // paged 模式 + allowlist 模式跨页勾选维护成本高，暂只支持当前页
        this.selectedNonPosOpenids = rows
          .filter((r) => !r.isPosMember)
          .map((r) => r.openid)
      }
    },
    onNext() {
      if (Date.now() - this.previewedAt > PREVIEW_TTL) {
        this.$message.warning('预览结果已超过 10 分钟，请重新刷新预览')
        return
      }
      if (this.selectedCount === 0) {
        this.$message.warning('未勾选任何用户')
        return
      }
      // 聚合视图：未勾选的 aggKey → 该组所有 openid 入 excludeOpenids
      const excludeOpenids = this.mode === 'paged' ? [...this.excludeOpenids] : []
      if (this.viewMode === 'aggregate') {
        for (const r of this.list) {
          const key = `${r.fromStoreId}|${r.targetStoreId || ''}|${r.targetSource}`
          if (!this.selectedAggKeys.has(key) && !excludeOpenids.includes(r.openid)) {
            excludeOpenids.push(r.openid)
          }
        }
      }
      this.starting = true
      mrzzapi._z.fansStoreRepair.start({
        problemStoreIds: this.problemStoreIds,
        nonPosBehavior: this.nonPosBehavior,
        excludeOpenids,
        selectedNonPosOpenids: this.selectedNonPosOpenids
      }).then((res) => {
        if (res.code === 200) {
          this.$emit('goto-execute', res.data.runId, res.data)
        } else {
          this.$message.error(res.msg || '创建任务失败')
        }
      }).catch((err) => {
        this.$message.error(err.message || '请求失败')
      }).finally(() => {
        this.starting = false
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.header {
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.summary {
  padding: 8px 0;
  color: #555;
}
.view-toggle {
  margin: 8px 0 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.view-hint {
  color: #909399;
  font-size: 12px;
}
.dirty-target {
  color: #f56c6c;
  font-weight: 600;
}
.footer {
  margin-top: 12px;
  text-align: right;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
