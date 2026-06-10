/**
  标签人群（改用 PHP 后端，支持非微信 POS 会员）
 */
<template>
  <div class="publishRecord_main">
    <el-dialog title="标签人群" :visible.sync="tagCrowdDialog" width="900px">
      <el-row :gutter="20" style="margin-bottom: 10px">
        <el-col :span="8">
          <el-col :span="8">会员编码:</el-col>
          <el-col :span="16" style="padding: 0">
            <el-input
              v-model="pageOpitons.memberCode"
              placeholder="请输入会员编码"
              size="mini"
              clearable
            ></el-input>
          </el-col>
        </el-col>
        <el-col :span="8">
          <el-col :span="6">姓名:</el-col>
          <el-col :span="18" style="padding: 0">
            <el-input
              v-model="pageOpitons.name"
              placeholder="请输入姓名"
              size="mini"
              clearable
            ></el-input>
          </el-col>
        </el-col>
        <el-col :span="8">
          <el-col :span="6">手机号:</el-col>
          <el-col :span="18" style="padding: 0">
            <el-input
              v-model="pageOpitons.mobile"
              placeholder="请输入手机号"
              size="mini"
              clearable
            ></el-input>
          </el-col>
        </el-col>
      </el-row>
      <div class="btnbox">
        <el-button type="danger" size="mini" @click="delTag">批量删除标签</el-button>
        <el-button type="primary" size="mini" @click="search">查询</el-button>
        <el-button size="mini" @click="reset">重置</el-button>
      </div>
      <!-- table表格 -->
      <el-table
        :data="datas"
        border
        style="width: 100%"
        :max-height="500"
        v-loading="loadingTable"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="50"></el-table-column>
        <el-table-column
          align="center"
          prop="memberCode"
          label="会员编码"
          width="140"
        ></el-table-column>
        <el-table-column
          align="center"
          prop="name"
          label="姓名"
        >
          <template slot-scope="scope">
            {{ scope.row.name || '-' }}
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          prop="mobilePhone"
          label="手机号"
          width="140"
        >
          <template slot-scope="scope">
            {{ scope.row.mobilePhone || '-' }}
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          prop="levelName"
          label="卡等级"
          width="120"
        >
          <template slot-scope="scope">
            {{ scope.row.levelName || '-' }}
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          label="小程序用户"
          width="100"
        >
          <template slot-scope="scope">
            <el-tag v-if="scope.row.hasWechat" size="mini" type="success">是</el-tag>
            <el-tag v-else size="mini" type="info">否</el-tag>
          </template>
        </el-table-column>
        <el-table-column align="center" label="添加时间" width="170">
          <template slot-scope="scope">
            {{ formatDateTime(scope.row.createAt) }}
          </template>
        </el-table-column>
      </el-table>
      <el-row
        class="el-row-page"
        style="width: 100%; text-align: right; margin: 15px 0 0"
      >
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :page-sizes="[10, 20, 50, 100, 200]"
          :page-size="pageOpitons.pagesize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        ></el-pagination>
      </el-row>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import { formatDateTime } from '@/utils/utils.js'
export default {
  props: {},
  data() {
    return {
      total: 0,
      datas: [],
      loadingTable: false,
      tagCrowdDialog: false,
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
        memberCode: '',
        name: '',
        mobile: ''
      },
      idList: []
    }
  },
  methods: {
    openDialog(val) {
      this.pageOpitons = {
        currpage: 1,
        pagesize: 10,
        memberCode: '',
        name: '',
        mobile: '',
        userTagId: val.id
      }
      this.idList = []
      this.getDatas()
    },
    getDatas() {
      this.loadingTable = true
      mrzzapi.fansTagCrowd.getList(this.pageOpitons).then((res) => {
        this.loadingTable = false
        if (res.code === 1 && res.data) {
          this.datas = res.data.list || []
          this.total = res.data.total || 0
          this.tagCrowdDialog = true
        }
      }).catch(() => {
        this.loadingTable = false
      })
    },
    handleSelectionChange(val) {
      this.idList = val.map(item => item.id)
    },
    search() {
      if (!this.pageOpitons.memberCode && !this.pageOpitons.name && !this.pageOpitons.mobile) {
        return this.$message.error('请输入筛选条件再查询!')
      }
      this.pageOpitons.currpage = 1
      this.getDatas()
    },
    reset() {
      this.pageOpitons.currpage = 1
      this.pageOpitons.pagesize = 10
      this.pageOpitons.memberCode = ''
      this.pageOpitons.name = ''
      this.pageOpitons.mobile = ''
      this.getDatas()
    },
    delTag() {
      if (this.idList.length === 0) {
        return this.$message.warning('请至少选择一条数据进行删除!')
      }
      this.$confirm('此操作将永久删除该标签, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          mrzzapi.fansTagCrowd.delTag({
            idList: this.idList,
            userTagId: this.pageOpitons.userTagId
          }).then((res) => {
            if (res.code === 1) {
              this.$message.success('删除成功')
              this.$emit('updateDatas')
              this.idList = []
              this.pageOpitons.currpage = 1
              this.getDatas()
            } else {
              this.$message.error(res.msg || '删除失败')
            }
          }).catch(() => {
            this.$message.error('网络请求失败')
          })
        })
        .catch(() => {})
    },
    handleSizeChange(pageSize) {
      this.pageOpitons.pagesize = pageSize
      this.getDatas()
    },
    handleCurrentChange(current) {
      this.pageOpitons.currpage = current
      this.getDatas()
    },
    formatDateTime
  }
}
</script>

<style scoped lang="scss">
.publishRecord_main {
  ::v-deep .el-dialog__body {
    padding: 10px 20px 30px;
  }
  .btnbox {
    text-align: right;
    margin-bottom: 10px;
  }
}
</style>
