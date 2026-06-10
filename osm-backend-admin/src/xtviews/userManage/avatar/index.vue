/**
  预设头像管理
 */
<template>
  <div class="app-container">
    <div class="title">预设头像管理</div>
    <xt-table-page
      ref="tableRef"
      class="xt_table_page"
      :columns="columns"
      :data="tableData"
      :total="total"
      tableTitle="预设头像列表"
      :buttons-in-row="false"
      :showPageSize="false"
      :route-data="routeData"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-select
          size="mini"
          style="width: 110px; margin-right: 10px"
          clearable
          v-model="filterCategory"
          @change="refreshData"
          placeholder="全部分类"
        >
          <el-option label="男生" value="male" />
          <el-option label="女生" value="female" />
          <el-option label="中性" value="neutral" />
        </el-select>
        <el-button size="mini" type="primary" icon="el-icon-plus" @click="openDialog(null)">新增头像</el-button>
      </template>
    </xt-table-page>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      :title="dialogForm.id ? '编辑预设头像' : '新增预设头像'"
      :visible.sync="dialogVisible"
      width="520px"
      @close="resetDialog"
    >
      <el-form ref="dialogFormRef" :model="dialogForm" :rules="formRules" label-width="80px" size="small">
        <el-form-item label="名称" prop="name">
          <el-input v-model="dialogForm.name" placeholder="如: 珍珠少年1" />
        </el-form-item>
        <el-form-item label="图片URL" prop="url">
          <el-input v-model="dialogForm.url" placeholder="请输入图片URL" />
          <div v-if="dialogForm.url" class="preview-box">
            <img :src="dialogForm.url" class="preview-img" />
          </div>
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-select v-model="dialogForm.category" placeholder="请选择分类" style="width: 100%">
            <el-option label="男生" value="male" />
            <el-option label="女生" value="female" />
            <el-option label="中性" value="neutral" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="dialogForm.sort" :min="0" :max="9999" />
          <span style="margin-left: 10px; color: #999; font-size: 12px;">数值越小越靠前</span>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch
            v-model="dialogForm.status"
            :active-value="1"
            :inactive-value="0"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="dialogVisible = false">取 消</el-button>
        <el-button size="mini" type="primary" :loading="btnLoading" @click="submitForm">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import mrzzapi from '@/api/mrzzapi'
import XtTablePage from '_c/XtTablePage/index'

const categoryMap = {
  male: '男生',
  female: '女生',
  neutral: '中性'
}
const categoryTagType = {
  male: '',
  female: 'danger',
  neutral: 'warning'
}

export default {
  name: 'userManage_avatar_index',
  components: { XtTablePage },
  data() {
    return {
      routeData: { path: '/userManage/avatar/index', query: {} },
      total: 0,
      tableData: [],
      filterCategory: '',
      pageOptions: {
        currpage: 1,
        pagesize: 10,
      },
      btnLoading: false,
      dialogVisible: false,
      dialogForm: {
        id: '',
        name: '',
        url: '',
        category: 'male',
        sort: 0,
        status: 1,
      },
      formRules: {
        url: [
          { required: true, message: '请输入图片URL', trigger: 'blur' },
        ],
        category: [
          { required: true, message: '请选择分类', trigger: 'change' },
        ],
      },
    }
  },
  computed: {
    columns() {
      const self = this
      return [
        {
          title: 'ID',
          key: 'id',
          width: 80,
          align: 'center',
        },
        {
          title: '缩略图',
          key: 'url',
          width: 80,
          align: 'center',
          render: (h, params) => {
            return h('img', {
              attrs: { src: params.row.url },
              style: {
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                objectFit: 'cover',
                verticalAlign: 'middle',
                cursor: 'pointer',
              },
              on: {
                click: () => {
                  window.open(params.row.url, '_blank')
                }
              }
            })
          },
        },
        {
          title: '名称',
          key: 'name',
          minWidth: 150,
          align: 'center',
          searchable: true,
          formatter: function(row) {
            return row.name || '--'
          },
        },
        {
          title: '分类',
          key: 'category',
          width: 100,
          align: 'center',
          render: (h, params) => {
            const cat = params.row.category
            return h('el-tag', {
              props: {
                size: 'mini',
                type: categoryTagType[cat] || 'info',
              },
            }, categoryMap[cat] || cat)
          },
        },
        {
          title: '排序',
          key: 'sort',
          width: 80,
          align: 'center',
        },
        {
          title: '状态',
          key: 'status',
          width: 100,
          align: 'center',
          render: (h, params) => {
            return h('el-switch', {
              props: {
                value: params.row.status,
                activeValue: 1,
                inactiveValue: 0,
              },
              on: {
                change: (val) => {
                  self.handleStatusChange(params.row, val)
                }
              }
            })
          },
        },
        {
          title: '创建时间',
          key: 'create_at',
          width: 170,
          align: 'center',
          formatter: function(row) {
            return row.create_at || '--'
          },
        },
        {
          title: '操作',
          key: 'handleBtn',
          width: 160,
          align: 'center',
          render: (h, params) => {
            return h('div', [
              h('el-button', {
                props: { size: 'mini', type: 'primary' },
                on: { click: () => self.openDialog(params.row) },
              }, '编辑'),
              h('el-button', {
                props: { size: 'mini', type: 'danger' },
                on: { click: () => self.handleDelete(params.row) },
              }, '删除'),
            ])
          },
        },
      ]
    },
  },
  created() {
    this.fetchData()
  },
  methods: {
    getData(val) {
      if (val) {
        this.pageOptions = val
        this.fetchData()
      }
    },
    refreshData() {
      this.pageOptions.currpage = 1
      this.fetchData()
    },
    fetchData() {
      this.$store.commit('user/SET_TABLELOADING', true)
      const params = { ...this.pageOptions }
      if (this.filterCategory) {
        params.category = this.filterCategory
      }
      mrzzapi._z.presetAvatar.getPageList(params).then((res) => {
        if (res.code === 1) {
          this.tableData = res.data.list || []
          this.total = res.data.total || 0
        }
      }).catch(() => {
        this.$message.error('获取预设头像列表失败')
      }).finally(() => {
        this.$store.commit('user/SET_TABLELOADING', false)
      })
    },
    // 打开新增/编辑弹窗
    openDialog(row) {
      if (row) {
        this.dialogForm = {
          id: row.id,
          name: row.name || '',
          url: row.url || '',
          category: row.category || 'male',
          sort: row.sort || 0,
          status: row.status != null ? row.status : 1,
        }
      } else {
        this.dialogForm = {
          id: '',
          name: '',
          url: '',
          category: 'male',
          sort: 0,
          status: 1,
        }
      }
      this.dialogVisible = true
    },
    resetDialog() {
      this.$nextTick(() => {
        if (this.$refs.dialogFormRef) {
          this.$refs.dialogFormRef.clearValidate()
        }
      })
    },
    submitForm() {
      this.$refs.dialogFormRef.validate((valid) => {
        if (!valid) return
        this.btnLoading = true
        const params = { ...this.dialogForm }
        if (!params.id) delete params.id
        mrzzapi._z.presetAvatar.addOrUpdate(params).then((res) => {
          if (res.code === 1) {
            this.$message.success(params.id ? '编辑成功' : '新增成功')
            this.dialogVisible = false
            this.fetchData()
          } else {
            this.$message.error(res.msg || '操作失败')
          }
        }).catch(() => {
          this.$message.error('操作失败, 请重试')
        }).finally(() => {
          this.btnLoading = false
        })
      })
    },
    // 状态切换
    handleStatusChange(row, val) {
      mrzzapi._z.presetAvatar.setStatus({ id: row.id, status: val }).then((res) => {
        if (res.code === 1) {
          this.$message.success('状态更新成功')
          row.status = val
        } else {
          this.$message.error(res.msg || '状态更新失败')
          this.fetchData()
        }
      }).catch(() => {
        this.$message.error('状态更新失败')
        this.fetchData()
      })
    },
    // 删除
    handleDelete(row) {
      this.$confirm('确定要删除该预设头像吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        mrzzapi._z.presetAvatar.delete({ id: row.id }).then((res) => {
          if (res.code === 1) {
            this.$message.success('删除成功')
            this.fetchData()
          } else {
            this.$message.error(res.msg || '删除失败')
          }
        }).catch(() => {
          this.$message.error('删除失败, 请重试')
        })
      }).catch(() => {})
    },
  },
}
</script>
<style lang="scss" scoped>
.app-container {
  padding: 20px;
}
.title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 15px;
}
.preview-box {
  margin-top: 10px;
}
.preview-img {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid #eee;
}
</style>
