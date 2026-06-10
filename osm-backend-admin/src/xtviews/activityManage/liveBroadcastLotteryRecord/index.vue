/**
 * 礼品橱窗配置
 */
<template>
  <div class="userTag_main">
    <div class="title">直播中奖记录</div>
    <div class="subtitle"></div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="直播中奖列表"
      :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData">
      <template slot="tableHeaderRight">
        <!-- <el-button size="mini" type="primary" @click="uploadImport">
          上传导入excel
        </el-button> -->
        <el-button size="mini" type="primary" @click="downloadImportExcel2">
          下载修改导入模板（修改中奖记录，例快递单号）
        </el-button>
        <el-button size="mini" type="primary" @click="downloadImportExcel"
          >下载新增导入模板（新增中奖记录）</el-button
        >
        <el-button size="mini" type="primary" @click="onExport"
          >导出中奖记录</el-button
        >
        <el-button size="mini" type="primary" @click="addLiveBroadcastLotteryRecord">新增中奖记录</el-button>
      </template>
    </xt-table-page>
    <!-- 新增/编辑 -->
    <addLiveBroadcastLotteryRecord ref="addLiveBroadcastLotteryRecordRes" :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter" @on-success="getDatas" />
    <RecordDetail ref="RecordDetailRef" />
    <!-- 上传导入excel -->
    <ImportExcel ref="ImportExcelRef" />

  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import RecordDetail from "./recordDetail.vue";
import ImportExcel from "./importExcel.vue";
import addLiveBroadcastLotteryRecord from "@/xtcomponents/DrawDialog";
export default {
  components: { XtTablePage, RecordDetail,ImportExcel,addLiveBroadcastLotteryRecord },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "activityManage_liveBroadcastLotteryRecord" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "奖品",
          key: "priceName",
          minWidth: 180,
          align: "center",
          link: true,
          searchable: true,
          eventHandler: (e) => {
            this.dialogTitle = "中奖详情";
            this.isShowFooter = true;
            this.$refs.RecordDetailRef.openDialog(e.id);
          },
        },
        {
          title: "发货情况",
          key: "isSend",
          width: 120,
          align: "center",
          searchable: true,
          selectlist: [
            { name: '已发货', value: '1' },
            { name: '未发货', value: '0' }
          ],
          formatter: function (row) {
            return `<span style="color:${row.isSend == 1 ? "#59C23A" : "#F56C6C"
              }">${row.isSend == 1 ? "已发货" : "未发货"}</span>`;
          },
        },
        {
          title: "中奖人openid",
          key: "userId",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "直播名称",
          key: "liveName",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "直播日期",
          key: "liveAt",
          minWidth: 180,
          align: "center",
        },
        {
          title: "收件：省份",
          key: "province",
          minWidth: 180,
          align: "center",
        },
        {
          title: "收件：城市",
          key: "city",
          minWidth: 180,
          align: "center",
        },
        {
          title: "收件：区域",
          key: "area",
          minWidth: 180,
          align: "center",
        },
        {
          title: "收件：详细地址",
          key: "address",
          minWidth: 180,
          align: "center",
        },
        {
          title: "收件人",
          key: "receiver",
          minWidth: 180,
          align: "center",
        },
        {
          title: "收件电话",
          key: "mobile",
          minWidth: 180,
          align: "center",
        },
        {
          title: "收件信息整合(地址+收件人+电话)",
          key: "mobile",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span style="color:${row.isSend == 1 ? "#59C23A" : "#F56C6C"
              }">${row.province + row.city + row.area + row.address + ',' + row.receiver + ',' + row.mobile}</span>`;
          },
        },
        {
          title: "快递公司",
          key: "emsCompany",
          minWidth: 180,
          align: "center",
        },
        {
          title: "快递单号",
          key: "emsCode",
          minWidth: 180,
          align: "center",
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 300,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.isShowFooter = false;
                    this.dialogTitle = "编辑/发货";
                    this.$refs.addLiveBroadcastLotteryRecordRes.openDialog(params.row);
                  },
                },
              },
              "发货/编辑"
            );
            let btn4 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.delLiveBroadcastLotteryRecord(params.row.id);
                  },
                },
              },
              "删除"
            );
            // let btn4 = h(
            //   "el-button",
            //   {
            //     props: {
            //       size: "small",
            //       type: "text",
            //     },
            //     on: {
            //       click: () => {
            //         let obj = {
            //           pathValue: "/pages/home/index",
            //           queryPath: "/packagePerson/pages/shop/product",
            //           param: params.row.id,
            //         };
            //         this.creatUrlShort(obj);
            //       },
            //     },
            //   },
            //   "商品短链"
            // );
            // btns = [btn0, btn1, btn2, btn3, btn4];
            btns = [ btn3, btn4];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
    // 弹窗表单配置
    drawDialogOptions() {
      return {
        width: "30%",
        title: this.dialogTitle,
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "直播名称",
            fieldType: "input",
            key: "liveName",
            span: 12,
            defaults: "",
          },
          {
            title: "直播日期",
            fieldType: "input",
            key: "liveAt",
            span: 12,
            defaults: "",
          },
          {
            title: "中奖人openid",
            fieldType: "input",
            key: "userId",
            span: 24,
            defaults: "",
          },
          {
            title: "奖品名称",
            fieldType: "input",
            key: "priceName",
            span: 12,
            defaults: "",
          },

          {
            title: "发货情况",
            fieldType: "select",
            key: "isSend",
            span: 12,
            selectOptions: {
              list: [
                {
                  label: "未发货",
                  value: "0",
                },
                {
                  label: "已发货",
                  value: "1",
                },
              ],
              multiple: false,
            },
            defaults: "",
          },
          {
            title: "收件：省份",
            fieldType: "input",
            key: "province",
            span: 12,
            defaults: "",
          },
          {
            title: "收件：城市",
            fieldType: "input",
            key: "city",
            span: 12,
            defaults: "",
          },
          {
            title: "收件：区域",
            fieldType: "input",
            key: "area",
            span: 12,
            defaults: "",
          },
          {
            title: "收件：详细地址",
            fieldType: "input",
            key: "address",
            span: 24,
            defaults: "",
          },

          {
            title: "收件人",
            fieldType: "input",
            key: "receiver",
            span: 12,
            defaults: "",
          },
          {
            title: "收件电话",
            fieldType: "input",
            key: "mobile",
            span: 12,
            defaults: "",
          },
          {
            title: "快递公司",
            fieldType: "input",
            key: "emsCompany",
            span: 12,
            defaults: "",
          },
          {
            title: "快递单号",
            fieldType: "input",
            key: "emsCode",
            span: 12,
            defaults: "",
          },
          {
            title: "备注",
            fieldType: "input",
            key: "remark",
            span: 24,
            defaults: "",
          },
        ],
        //校验字段
        fieldRules: {
          liveName: [{ required: true, message: "请输入直播名称" }],
          liveAt: [{ required: true, message: "请输入直播日期" }],
          priceName: [{ required: true, message: "请输入奖品名称" }],
          userId: [{ required: true, message: "请输入用户openid" }],
          isSend: [{ required: true, message: "请选择发货情况" }],
          province: [{ required: true, message: "请输入收件：省份" }],
          city: [{ required: true, message: "请输入收件：城市" }],
          area: [{ required: true, message: "请输入收件：区域" }],
          address: [{ required: true, message: "请输入收件：详细地址" }],
          receiver: [{ required: true, message: "请输入收件人" }],
          mobile: [{ required: true, message: "请输入收件电话" }],
        },
        menuApi: "activityManage",
        submitFun: "liveLotteryAddOrUp", //提交接口
        detailFun: "liveLotteryGetDetail", //礼品详情接口
      };
    },
    // 弹窗表单配置
    uploadOptions() {
      return {
        width: "30%",
        title: "上传导入excel",
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "excel",
            fieldType: "upload",
            key: "excel",
            span: 12,
            defaults: "",
          },
        ],
        //校验字段
        fieldRules: {
          liveName: [{ required: true, message: "请输入直播名称" }],
        },
        menuApi: "activityManage",
        submitFun: "liveLotteryAddOrUp", //提交接口
      };
    },
  },
  created() {
    // this.getListTemplate();
  },
  methods: {
    //分页获取礼品橱窗列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.activityManage.liveLotteryrecordList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.total = res.data.total;
        }
      });

    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.getDatas();
      }
    },

    //删除礼品
    delLiveBroadcastLotteryRecord(id) {
      this.$confirm("此操作将永久删除该商品, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.activityManage.liveLotteryDel({ id }).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.getDatas();
            } else {
              this.$message.error(res.msg);
            }
          });
        })
        .catch(() => { });
    },

    //新增Gift
    addLiveBroadcastLotteryRecord() {
      this.dialogTitle = "新增商品";
      this.isShowFooter = false;
      this.$refs.addLiveBroadcastLotteryRecordRes.openDialog();
    },
    closeForm(ref) {
      this.$refs[ref].resetFields();
    },
    // 关闭审核弹窗
    closeDialog() {
      this.id = "";
      this.btnLoading = false;
      this.manuscriptStatus = "";
      this.$refs.supriseEggRef.resetFields();
    },
    onExport() {
      const da = JSON.parse(JSON.stringify(this.pageOpitons));
      delete da.pagesize;
      delete da.currpage;
      this.$confirm("确定导出该记录?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.doExport2(da);
        })
        .catch(() => {});
    },
    doExport2(vars) {
      subapi._w.activityManage.exportLiveLotteryrecord(vars).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], { type: "application/vnd.ms-excel" });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `直播中奖记录.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    },
    // 下载导入模板
    downloadImportExcel() {
      window.open(
        "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/excel/response.xls"
      );
    },
    // 下载导入模板2
    downloadImportExcel2() {
      const h = this.$createElement;

      this.$notify({
        title: '标题名称',
        message: h('i', { style: 'color: teal'}, '如果是需要导入快递单号，请先导出一份中奖记录，在导出的excel上修改，再导入修改好的excel')
      });
    },
    // 上传导入excel
    uploadImport() {
      console.log('uploadImport')
      this.$refs.ImportExcelRef.openDialog();
    },
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
}
.subtitle{
  font-size: 16px;
}
</style>
