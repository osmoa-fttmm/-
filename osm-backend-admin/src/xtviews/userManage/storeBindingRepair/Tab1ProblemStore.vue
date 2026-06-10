<template>
  <div>
    <div class="toolbar">
      <el-button
        type="primary"
        :loading="scanning"
        :disabled="scanLockUntil > now"
        @click="onScan"
      >
        刷新规则识别
      </el-button>
      <el-button @click="addDialogVisible = true">+ 手动追加门店</el-button>
      <el-input
        v-model="keyword"
        placeholder="按门店名/counter_code 搜索"
        style="width:240px"
        clearable
        @keyup.enter.native="loadList"
        @clear="loadList"
      />
      <el-button @click="loadList">查询</el-button>
      <span v-if="scanLockUntil > now" class="lock-hint">
        {{ Math.ceil((scanLockUntil - now) / 1000) }}s 后可再次扫描
      </span>
    </div>

    <el-table
      v-loading="loading"
      :data="list"
      border
      @selection-change="onSelectionChange"
    >
      <el-table-column type="selection" width="48" />
      <el-table-column prop="store_name" label="门店名" min-width="200" />
      <el-table-column prop="counter_code" label="counter_code" width="140" />
      <el-table-column label="is_offline" width="100">
        <template slot-scope="{row}">
          <el-tag :type="row.is_offline == 1 ? 'success' : 'warning'">
            {{ row.is_offline == 1 ? '实体' : '非实体' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="来源" width="100">
        <template slot-scope="{row}">
          {{ sourceText(row.source) }}
        </template>
      </el-table-column>
      <el-table-column prop="note" label="备注" min-width="160" />
      <el-table-column prop="create_at" label="加入时间" width="160" />
    </el-table>

    <div class="bulk-actions">
      <el-button
        :disabled="selected.length === 0"
        type="warning"
        @click="onExclude"
      >
        批量加入排除（{{ selected.length }}）
      </el-button>
    </div>

    <el-dialog
      title="手动追加问题门店"
      :visible.sync="addDialogVisible"
      width="640px"
    >
      <div class="add-dialog-search">
        <el-input
          v-model="addKw"
          placeholder="按门店名搜索"
          style="width: 300px"
          @keyup.enter.native="searchStores"
        />
        <el-button :loading="searching" @click="searchStores">搜索</el-button>
      </div>
      <el-table
        v-loading="searching"
        :data="searchResults"
        border
        max-height="320"
        @selection-change="onSearchSelect"
      >
        <el-table-column type="selection" width="48" />
        <el-table-column prop="name" label="门店名" />
        <el-table-column prop="counter_code" label="counter_code" width="140" />
      </el-table>
      <el-input
        v-model="addNote"
        placeholder="备注（可选）"
        style="margin-top: 12px"
      />
      <span slot="footer">
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          :disabled="addSelected.length === 0"
          @click="onAdd"
        >
          追加
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi_z'

export default {
  name: 'Tab1ProblemStore',
  data() {
    return {
      list: [],
      selected: [],
      loading: false,
      scanning: false,
      scanLockUntil: 0,
      now: Date.now(),
      tickerHandle: null,
      keyword: '',

      addDialogVisible: false,
      addKw: '',
      addNote: '',
      searchResults: [],
      addSelected: [],
      searching: false
    }
  },
  mounted() {
    this.loadList()
    this.tickerHandle = setInterval(() => {
      this.now = Date.now()
    }, 1000)
  },
  beforeDestroy() {
    if (this.tickerHandle) clearInterval(this.tickerHandle)
  },
  methods: {
    sourceText(s) {
      return ({ 1: '规则', 2: '手动', 3: '排除' })[s] || s
    },
    loadList() {
      this.loading = true
      mrzzapi._z.fansStoreRepair.problemStoreList({ keyword: this.keyword })
        .then((res) => {
          if (res.code === 200) {
            this.list = res.data.list || []
            this.$emit('changed', this.list.map((r) => r.store_id))
          }
        })
        .finally(() => {
          this.loading = false
        })
    },
    onSelectionChange(rows) {
      this.selected = rows
    },
    onScan() {
      this.scanning = true
      mrzzapi._z.fansStoreRepair.scanProblemStores({})
        .then((res) => {
          if (res.code === 200) {
            this.$message.success(`新增 ${res.data.added} 家，当前共 ${res.data.total} 家`)
            this.loadList()
            this.scanLockUntil = Date.now() + 30000
          } else {
            this.scanLockUntil = Date.now() + 30000
            this.$message.warning(res.msg || '请稍后再试')
          }
        })
        .catch(() => {
          this.$message.error('刷新失败')
        })
        .finally(() => {
          this.scanning = false
        })
    },
    onExclude() {
      this.$confirm(`将 ${this.selected.length} 家门店标记为排除？`, '确认').then(() => {
        const ids = this.selected.map((r) => r.id)
        mrzzapi._z.fansStoreRepair.excludeProblemStores({ ids }).then((res) => {
          if (res.code === 200) {
            this.$message.success(`已排除 ${res.data.excluded}`)
            this.loadList()
          }
        })
      }).catch(() => {})
    },
    searchStores() {
      // 复用既有 adminStore 接口（mrzzapi_z.js:507 adminStore.getStoreList → nearby_store/getAdminStoreList）
      this.searching = true
      mrzzapi._z.adminStore.getStoreList({
        keyword: this.addKw,
        currpage: 1,
        pagesize: 50
      })
        .then((res) => {
          if (res.code === 200) {
            this.searchResults = res.data.list || res.data || []
          }
        })
        .catch(() => {
          this.$message.error('搜索失败')
        })
        .finally(() => {
          this.searching = false
        })
    },
    onSearchSelect(rows) {
      this.addSelected = rows
    },
    onAdd() {
      const storeIds = this.addSelected.map((r) => r.id)
      mrzzapi._z.fansStoreRepair.addProblemStores({
        storeIds,
        note: this.addNote
      }).then((res) => {
        if (res.code === 200) {
          this.$message.success(`新增 ${res.data.added} 家`)
          this.addDialogVisible = false
          this.addNote = ''
          this.addSelected = []
          this.searchResults = []
          this.addKw = ''
          this.loadList()
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.toolbar {
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.bulk-actions {
  margin-top: 12px;
}
.lock-hint {
  color: #999;
  margin-left: 8px;
}
.add-dialog-search {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}
</style>
