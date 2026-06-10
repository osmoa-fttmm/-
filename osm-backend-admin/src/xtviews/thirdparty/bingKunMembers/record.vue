<template>
  <div class="dataReport_main">
    <el-card class="box-card">
      <div class="table_title flex_jsb mr15">
        <span>公众号积分商城兑换记录:</span>
        <el-button type="primary" size="mini" @click="onExport"
          >导出数据</el-button
        >
      </div>
      <xt-table
        :columns="column"
        :data="data"
        :total="total"
        :isShowPagination="true"
        @on-change="getData"
      >
      </xt-table>
    </el-card>
    <el-dialog title="核销码" :visible.sync="dialogVisible" width="420px">
      <div class="codebox">
        <vue-qr :text="codeUrl" :size="300"></vue-qr>
        <div class="codeFont">{{ couponCode }}</div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="dialogVisible = false"
          >确 定</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
var moment = require('moment')
import vueQr from 'vue-qr'
import mrzzapi from '@/api/mrzzapi'
import { mrzzExportData, formatDateTime } from '@/utils/utils'
import XtTable from '_c/XtTable/index'
export default {
  name: 'userManage_userManagement_offlineData',
  props: {},
  data() {
    return {
      data: [],
      total: 0,
      userdetail: {},
      pageOpitons: {
        pageNum: 1,
        pageSize: 10,
        memberCode: '',
      },
      codeUrl: '',
      couponCode: '',
      dialogVisible: false,
    }
  },
  computed: {
    column() {
      let arr = [
        {
          title: '礼品名称',
          key: 'productName',
          minWidth: 160,
          align: 'center',
        },
        {
          title: '兑换图',
          key: 'productPic',
          width: 150,
          align: 'center',
          formatter: function(row) {
            const pic = (row.productPic || '').replace(/[<>"']/g, '')
            return `<img loading="lazy" height='80px' style='display:inline-block;vertical-align: bottom;' src="http://www.osmcrm.com/osm_h5_api${pic}" />`
          },
        },
        {
          title: '所属百货门店名称',
          key: 'storeName',
          width: 150,
          align: 'center',
        },
        {
          title: '所属百货门店ID',
          key: 'storeId',
          width: 140,
          align: 'center',
        },
        {
          title: '兑换门店名称',
          key: 'shopName',
          width: 150,
          align: 'center',
        },
        {
          title: '兑换门店ID',
          key: 'shopCode',
          width: 150,
          align: 'center',
        },
        {
          title: '消耗积分',
          key: 'totalAmount',
          width: 150,
          align: 'center',
        },
        {
          title: '兑换时间',
          key: 'createTime',
          width: 160,
          align: 'center',
          formatter: function(row) {
            return formatDateTime(row.createTime)
          },
        },
        {
          title: '是否核销',
          key: 'couponStatus',
          width: 120,
          align: 'center',
        },
        {
          title: '核销时间',
          key: 'couponTime',
          width: 160,
          align: 'center',
          formatter: function(row) {
            return row.couponTime ? formatDateTime(row.couponTime) : '暂无'
          },
        },
        {
          title: '操作',
          key: 'handleBtn',
          width: 100,
          align: 'center',
          render: (h, params) => {
            let btns = []
            let btn1 = h(
              'el-button',
              {
                props: {
                  size: 'mini',
                  type: 'text',
                  disabled: params.row.couponStatus == '已核销' ? true : false,
                },
                on: {
                  click: () => {
                    this.couponCode = params.row.couponCode
                    this.codeUrl = params.row.couponCode
                    this.dialogVisible = true
                  },
                },
              },
              '核销码'
            )
            btns = [btn1]
            return h('div', btns)
          },
        },
      ]
      return arr
    },
  },
  created() {
    this.userdetail = this.$route.query
    this.init()
  },
  mounted() {},
  watch: {},
  methods: {
    init() {
      this.pageOpitons.memberCode = this.userdetail.memberCode
      this.getDatas()
    },
    getData(val) {
      if (val) {
        this.pageOpitons.pageNum = val.currpage
        this.pageOpitons.pageSize = val.pagesize
        this.getDatas()
      }
    },
    getDatas() {
      this.$store.commit('user/SET_MINITABLELOADING', true)
      mrzzapi.bingkunMember.exchangeList(this.pageOpitons).then((res) => {
        this.$store.commit('user/SET_MINITABLELOADING', false)
        if (res.code === 1) {
          this.data = res.data.list
          this.total = res.data.total
        }
      }).catch(() => {
        this.$store.commit('user/SET_MINITABLELOADING', false)
      })
    },
    onExport() {
      const obj = { memberCode: this.userdetail.memberCode }
      mrzzExportData(this, mrzzapi.bingkunMember.exportExchange, obj, '公众号积分商城兑换记录')
    },
    formatDateTime,
  },
  components: {
    XtTable,
    vueQr,
  },
}
</script>

<style lang="scss" scoped>
.dataReport_main {
  height: 100%;
  padding: 20px 14px 0;
  box-sizing: border-box;
  .flex {
    display: flex;
  }
  .codebox {
    width: 100%;
    height: 300px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    img {
      margin: 0 auto;
      width: 80%;
    }
    .codeFont {
      font-size: 24px;
      text-align: center;
      margin-top: 15px;
      font-weight: 600;
    }
  }
  .mr15 {
    margin: 15px 0;
  }
  .table_title {
    font-size: 16px;
    color: #757575;
    font-weight: bold;
    margin-bottom: 15px;
  }
  .exportTip {
    color: #909399;
    margin-right: 10px;
    font-size: 14px;
  }
  .mr50 {
    margin-right: 50px;
  }
}
</style>
