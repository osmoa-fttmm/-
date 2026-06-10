/**
 * 赠品配置
 */
<template>
  <div class="userTag_main">
    <div class="title">赠品管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="商品列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addGoodgift"
          >新增规格</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增/编辑 -->
    <addGoodgift
      ref="addGoodgiftRes"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
    <!-- <addGoodgift ref="shareConfigRef" :drawDialogOptions="shareOptions" /> -->
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime, copyUsername } from "@/utils/utils.js";
import addGoodgift from "@/xtcomponents/DrawDialog";
export default {
  components: { XtTablePage, addGoodgift },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "paylMall_goodgiftConfig" },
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
          title: "赠品名称",
          key: "giftName",
          minWidth: 180,
          align: "center",
          link: true,
          searchable: true,
          eventHandler: (e) => {
            this.dialogTitle = "赠品详情";
            this.isShowFooter = true;
            this.$refs.addGoodgiftRes.openDialog(e);
          },
        },
        {
          title: "上架情况",
          key: "shelfAvailability",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'上架',value:'1'},
            {name:'下架',value:'2'}
          ],
          formatter: function (row) {
            return `<span style="color:${
              row.shelfAvailability == 1 ? "#59C23A" : "#F56C6C"
            }">${row.shelfAvailability == 1 ? "上架" : "下架"}</span>`;
          },
        },
        {
          title: "状态",
          key: "delFlag",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'正常',value:'0'},
            {name:'删除',value:'1'}
          ],
          formatter: function (row) {
            return `<span style="color:${
              row.delFlag == 0 ? "#59C23A" : "#F56C6C"
            }">${row.delFlag == 0 ? "正常" : "删除"}</span>`;
          },
        },
        {
          title: "赠品类型",
          key: "giftType",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'周边赠品',value:'1'},
            {name:'产品赠品',value:'2'}
          ],
          formatter: function (row) {
            return `<span style="color:${
              row.delFlag == 0 ? "#59C23A" : "#F56C6C"
            }">${row.delFlag == 0 ? "周边赠品" : "产品赠品"}</span>`;
          },
        },
        {
          title: "赠送数量",
          key: "giftQuantity",
          minWidth: 180,
          align: "center",
        },
        {
          title: "关联规格id",
          key: "specificationsId",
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
            let btn1 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$confirm(
                      params.row.shelfAvailability == 1
                        ? "确定下架该赠品?"
                        : "确定上架该赠品?",
                      "提示",
                      {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        type: "warning",
                      }
                    )
                      .then(() => {
                        let obj = {
                          id: params.row.id,
                          shelfAvailability: params.row.shelfAvailability == 1 ? 2 : 1,
                        };
                        this.setOnlineOrOfflineGift(obj);
                      })
                      .catch(() => {});
                  },
                },
              },
              params.row.shelfAvailability == 1 ? "下架" : "上架"
            );
            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.isShowFooter = false;
                    this.dialogTitle = "编辑赠品";
                    this.$refs.addGoodgiftRes.openDialog(params.row);
                  },
                },
              },
              "编辑"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.delMyGift(params.row.id);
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
            btns = [ btn1, btn2, btn3];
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
            title: "赠品名称",
            fieldType: "input",
            key: "giftName",
            span: 12,
            defaults: "",
          },
          {
            title: "赠送数量",
            fieldType: "input",
            key: "giftQuantity",
            span: 12,
            defaults: "",
          },
          {
            title: "关联规格id",
            fieldType: "input",
            key: "specificationsId",
            span: 12,
            defaults: "",
          },
          {
            title: "赠品类型",
            fieldType: "select",
            key: "giftType",
            span: 12,
            selectOptions: {
              list: [
                {
                  label: "周边赠品",
                  value: "1",
                },
                {
                  label: "产品赠品",
                  value: "2",
                },
              ],
              multiple: false,
            },
            defaults: "",
          },
          {
            title: "是否立即上架",
            fieldType: "radio",
            key: "shelfAvailability",
            defaults: "",
            radioOptions: [
              {
                name: "上架",
                label: "1",
              },
              {
                name: "不上架",
                label: "2",
              },
            ],
          },
        ],
        //校验字段
        fieldRules: {

          shelfAvailability: [{ required: true, message: "请选择是否上架" }],
          // timeLimit:[{ required: true, message: "请选择礼品兑换时间" }],
          giftName: [
            { required: true, message: "请输入赠品名称" },
            { max: 20, message: "不能超过 20 个字符", trigger: "blur" },
          ],
          giftQuantity: [{ required: true, message: "请输入赠品数量" }],
          specificationsId: [{ required: true, message: "请输入关联规格id" }],
          price: [{ required: true, message: "请输入规格价格" }],
          giftType: [{ required: true, message: "请选择赠品类型" }],
        },
        menuApi: "payMallManage",
        submitFun: "addOrUpPayMallGifts", //提交接口
        detailFun: "getPayMallGiftsDetail", //规格详情接口
      };
    },
  },
  created() {
    // this.getListTemplate();
  },
  methods: {
    //分页获取规格列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.payMallManage.getGiftsList(this.pageOpitons).then((res) => {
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
    creatUrlShort(obj) {
      if (this.loadingUrlShort) return;
      this.loadingUrlShort = true;
      subapi._w.activityManage.bindingUrlLink(obj).then((res) => {
        if (res.err === 0) {
          this.copyUsername(res.data);
          this.loadingUrlShort = false;
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    //删除规格
    delMyGift(id) {
      this.$confirm("此操作将永久删除该商品, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.payMallManage.delPayMallGifts({ id }).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.getDatas();
            } else {
              this.$message.error(res.msg);
            }
          });
        })
        .catch(() => {});
    },
    //上下架礼品
    setOnlineOrOfflineGift(obj) {
      subapi._w.payMallManage.setOnlineOrOfflinePayMallGifts(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },

    //新增Gift
    addGoodgift() {
      this.dialogTitle = "新增商品";
      this.isShowFooter = false;
      this.$refs.addGoodgiftRes.openDialog();
    },
    shareConfig() {
      this.$refs.shareConfigRef.openDialog({
        id: "3e17804d7aeb454a98c3a910ad72cc02",
      });
    },
    closeForm(ref) {
      this.$refs[ref].resetFields();
    },
    formatDateTime,
    copyUsername,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
}
</style>
