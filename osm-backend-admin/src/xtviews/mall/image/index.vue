<template>
  <!-- ISSUE-105 Sprint 2 - Mall Image Asset Library
       Browse / upload / delete. Size filter helps ops find high-res sources. -->
  <div class="mall-image">
    <div class="title">商城图片素材库</div>

    <el-card class="mall-image__filter">
      <el-form :inline="true" size="mini" @submit.native.prevent>
        <el-form-item label="分辨率">
          <el-select
            v-model="filters.size_bucket"
            placeholder="全部"
            clearable
            style="width: 180px"
          >
            <el-option label="低 (宽 < 1080)" value="low" />
            <el-option label="中 (宽 1080-2000)" value="medium" />
            <el-option label="高 (宽 > 2000)" value="high" />
          </el-select>
        </el-form-item>
        <el-form-item label="用途">
          <el-select
            v-model="filters.usage"
            placeholder="全部"
            clearable
            style="width: 180px"
          >
            <el-option label="商品主图" value="product_cover" />
            <el-option label="商品轮播" value="product_banner" />
            <el-option label="分类图标" value="category_icon" />
            <el-option label="富文本内嵌" value="rich_text_inline" />
          </el-select>
        </el-form-item>
        <el-form-item label="上传时间">
          <el-date-picker
            v-model="filters.date_range"
            type="daterange"
            range-separator="至"
            start-placeholder="开始"
            end-placeholder="结束"
            value-format="yyyy-MM-dd"
            style="width: 260px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="onSearch">
            查询
          </el-button>
          <el-button icon="el-icon-refresh" @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="mall-image__upload">
      <div class="mall-image__upload-title">上传素材</div>
      <mall-image-uploader
        v-model="uploadedImages"
        :multiple="true"
        :max-count="20"
        :min-resolution="[600, 600]"
        :recommended-resolution="[1080, 1080]"
        :max-size-kb="2048"
        usage="library"
        @change="onUploadFinished"
      />
      <div class="mall-image__upload-hint">
        上传成功后自动入库，可在下方列表管理；如需批量删除先在列表中选中再操作
      </div>
    </el-card>

    <xt-table-page
      class="xt_table_page"
      stripe="true"
      :columns="columns"
      :data="datas"
      :total="total"
      table-title="素材列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :show-page-size="false"
      :has-search="false"
      :selection="true"
      @on-change="getData"
      @selection-change="onSelectionChange"
    >
      <template slot="tableHeaderRight">
        <el-button
          size="mini"
          type="danger"
          :disabled="!selectedIds.length"
          @click="batchDelete"
        >批量删除</el-button>
      </template>
    </xt-table-page>

    <!-- Preview dialog -->
    <el-dialog
      :visible.sync="previewVisible"
      width="760px"
      :append-to-body="true"
      custom-class="mall-image-preview"
    >
      <img :src="previewUrl" style="display:block;max-width:100%;margin:0 auto">
    </el-dialog>
  </div>
</template>

<script>
import XtTablePage from '_c/XtTablePage/index'
import mall from '@/api/mall'
import MallImageUploader from '../components/MallImageUploader.vue'
import { formatDateTime } from '@/utils/utils.js'

const buildInitialFilters = () => ({
  size_bucket: '',
  usage: '',
  date_range: []
})

const USAGE_LABEL = {
  product_cover: '商品主图',
  product_banner: '商品轮播',
  category_icon: '分类图标',
  rich_text_inline: '富文本内嵌',
  library: '素材库'
}

export default {
  name: 'mall_image_index',
  components: { XtTablePage, MallImageUploader },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: 'mall_image_index' },
      pageOpitons: {
        currpage: 1,
        pagesize: 12
      },
      filters: buildInitialFilters(),
      selectedIds: [],
      uploadedImages: [],
      previewVisible: false,
      previewUrl: ''
    }
  },
  computed: {
    columns() {
      return [
        {
          title: '缩略图',
          key: 'url',
          width: 100,
          align: 'center',
          fixed: 'left',
          formatter(row) {
            if (!row.url) return '-'
            return `<img loading="lazy" style="width:56px;height:56px;object-fit:cover;border-radius:4px;cursor:pointer" src="${row.url}" />`
          },
          eventHandler: (row) => this.preview(row.url)
        },
        {
          title: '分辨率',
          key: 'dimensions',
          width: 120,
          align: 'center',
          formatter(row) {
            const w = row.width || row.w
            const h = row.height || row.h
            if (!w || !h) return '-'
            return `${w}×${h}`
          }
        },
        {
          title: '大小',
          key: 'size',
          width: 100,
          align: 'center',
          formatter(row) {
            const size = row.size_kb != null ? row.size_kb : row.size
            if (size == null) return '-'
            const kb = Number(size) || 0
            if (kb >= 1024) return (kb / 1024).toFixed(2) + ' MB'
            return Math.round(kb) + ' KB'
          }
        },
        {
          title: '用途',
          key: 'usage',
          width: 130,
          align: 'center',
          formatter(row) {
            return USAGE_LABEL[row.usage] || row.usage || '-'
          }
        },
        {
          title: 'MD5',
          key: 'md5',
          minWidth: 240,
          align: 'left',
          formatter(row) {
            return row.md5 || '-'
          }
        },
        {
          title: '使用位置',
          key: 'reference_hint',
          minWidth: 160,
          align: 'left',
          formatter(row) {
            if (row.reference_count != null) {
              return `被引用 ${row.reference_count} 次`
            }
            return row.reference_hint || '-'
          }
        },
        {
          title: '上传时间',
          key: 'created_at',
          width: 170,
          align: 'center',
          formatter(row) {
            return row.created_at ? formatDateTime(row.created_at) : '-'
          }
        },
        {
          title: '操作',
          key: 'handleBtn',
          width: 130,
          align: 'center',
          fixed: 'right',
          render: (h, params) => {
            const row = params.row
            return h('div', [
              h(
                'el-button',
                {
                  props: { size: 'mini', type: 'text' },
                  on: { click: () => this.preview(row.url) }
                },
                '查看'
              ),
              h(
                'el-button',
                {
                  props: { size: 'mini', type: 'text' },
                  style: 'color:#F56C6C',
                  on: { click: () => this.handleDelete(row) }
                },
                '删除'
              )
            ])
          }
        }
      ]
    }
  },
  mounted() {
    this.fetchList()
  },
  methods: {
    fetchList() {
      this.$store.commit('user/SET_TABLELOADING', true)
      const params = this.buildParams()
      mall.image
        .getList(params)
        .then((res) => {
          this.$store.commit('user/SET_TABLELOADING', false)
          if (res && Number(res.code) === 1) {
            const d = res.data || {}
            this.datas = d.list || d.rows || []
            this.total = d.total != null ? d.total : this.datas.length
          } else {
            this.$message.error((res && res.msg) || '获取素材失败')
          }
        })
        .catch(() => {
          this.$store.commit('user/SET_TABLELOADING', false)
          this.$message.error('网络异常，请稍后重试')
        })
    },
    buildParams() {
      const [beginAt, endAt] = this.filters.date_range || []
      return {
        page: this.pageOpitons.currpage,
        limit: this.pageOpitons.pagesize,
        currpage: this.pageOpitons.currpage,
        pagesize: this.pageOpitons.pagesize,
        size_bucket: this.filters.size_bucket || '',
        usage: this.filters.usage || '',
        begin_at: beginAt ? beginAt + ' 00:00:00' : '',
        end_at: endAt ? endAt + ' 23:59:59' : ''
      }
    },
    getData(val) {
      // Skill: xt-table-page-pagination-filter-loss
      if (!val) return
      this.pageOpitons.currpage = val.currpage
      this.pageOpitons.pagesize = val.pagesize
      this.fetchList()
    },
    onSearch() {
      this.pageOpitons.currpage = 1
      this.fetchList()
    },
    onReset() {
      this.filters = buildInitialFilters()
      this.pageOpitons = { currpage: 1, pagesize: 12 }
      this.fetchList()
    },
    onSelectionChange(rows) {
      this.selectedIds = (rows || []).map((r) => r.id)
    },
    onUploadFinished() {
      // Refresh list to pick up newly-written metadata rows
      this.fetchList()
    },
    handleDelete(row) {
      const id = row.id
      const url = row.url
      this.$confirm(`删除该素材？此操作不可撤销。\n${url}`, '提示', {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          mall.image
            .delete({ id })
            .then((res) => {
              if (res && Number(res.code) === 1) {
                this.$message.success('已删除')
                this.fetchList()
              } else {
                this.$message.error((res && res.msg) || '删除失败')
              }
            })
            .catch(() => this.$message.error('删除失败'))
        })
        .catch(() => {})
    },
    batchDelete() {
      const ids = this.selectedIds.slice()
      if (!ids.length) return
      this.$confirm(`删除选中的 ${ids.length} 个素材？`, '提示', {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          const jobs = ids.map((id) => mall.image.delete({ id }))
          Promise.all(jobs)
            .then(() => {
              this.$message.success('已批量删除')
              this.selectedIds = []
              this.fetchList()
            })
            .catch(() => this.$message.error('批量删除失败'))
        })
        .catch(() => {})
    },
    preview(url) {
      this.previewUrl = url
      this.previewVisible = true
    }
  }
}
</script>

<style lang="scss" scoped>
.mall-image {
  padding: 0 14px;
  .title {
    font-size: 16px;
    font-weight: 500;
    color: #303133;
    padding: 14px 0 8px;
  }
  .mall-image__filter {
    margin-bottom: 10px;
    ::v-deep .el-card__body {
      padding: 14px 18px 2px;
    }
  }
  .mall-image__upload {
    margin-bottom: 10px;
    ::v-deep .el-card__body {
      padding: 14px 18px;
    }
  }
  .mall-image__upload-title {
    font-size: 13px;
    font-weight: 500;
    color: #303133;
    margin-bottom: 10px;
  }
  .mall-image__upload-hint {
    margin-top: 10px;
    font-size: 12px;
    color: #909399;
  }
}
</style>
