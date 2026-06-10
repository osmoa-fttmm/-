/**
 * 优惠券配置配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit ">
    <div class="title">优惠券配置管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="优惠券配置列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
      @selectChange="selectChange"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="danger" icon="el-icon-delete-solid" @click="batchDel"
          >批量删除</el-button
        >
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="AddCouponConfig"
          >新增优惠券配置</el-button
        >
      </template>
    </xt-table-page>
  </div>
  <AddCouponConfig :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <DetailCouponConfig :actParams="actParams" @closeForm="isDetail = true"  v-else-if="!isDetail"/>
  <EditCouponConfig :actParams="actParams" @closeForm="isEdit = true"  v-else-if="!isEdit"/>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddCouponConfig from "./addCouponConfig.vue";
import DetailCouponConfig from "./detailCouponConfig.vue";
import EditCouponConfig from "./editCouponConfig.vue";
import { diyCRMCouponConfigButtonType,diyCRMCouponConfigButtonType2,diyCRMCouponConfigButtonType3 } from "@/utils/formatterConfig";
export default {
  components: { XtTablePage,AddCouponConfig,DetailCouponConfig,EditCouponConfig },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "diyCRM_couponConfig_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
      isAdd: true,
      actParams: {
        id: "",
      },
      isDetail: true,
      isEdit: true,
      selectedList: [],
    };
    
  },
  computed: {
    columns() {
      let arr = [
        { title: "", key: "selection", align: "center" },
        {
          title: "优惠券配置名称",
          key: "title",
          minWidth: 180,
          align: "center",
          link: true,
          fixed:"left",
          searchable: true,
          eventHandler: (e) => {
            this.isDetail = false;
            this.actParams = {
              id: e.id,
            };
            
          },
        },
        {
          title: "类型",
          key: "type",
          width: 120,
          align: "center",
          fixed:"left",
          searchable: true,
          selectlist:[
            {name:'消费券',value:'1'},
            {name:'礼品券',value:'2'},
            {name:'护理服务券',value:'3'}
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${diyCRMCouponConfigButtonType[row.type]}">${row.type == '1' ? "消费券" : row.type == '2' ? "礼品券" : "护理券"}</span>`;
          },
        },
        {
          title: "限制使用期限",
          key: "isExistValidityTime",
          width: 120,
          fixed:"left",
          align: "center",
          searchable: true,
          selectlist:[
            {name:'不限制',value:'1'},
            {name:'限制',value:'2'}
          ],
          formatter: function (row) {
            return `<span class="el-tag dark el-tag--medium ${diyCRMCouponConfigButtonType2[row.isExistValidityTime]}">${row.isExistValidityTime == '1' ? "不限制" : "限制"}</span>`;
          },
        },
        {
          title: "限制券总库存数量",
          key: "isLimitInventory",
          width: 120,
          fixed:"left",
          align: "center",
          searchable: true,
          selectlist:[
            {name:'不限制',value:'1'},
            {name:'限制',value:'2'}
          ],
          formatter: function (row) {
            return `<span class="el-tag dark el-tag--medium ${diyCRMCouponConfigButtonType2[row.isLimitInventory]}">${row.isLimitInventory == '1' ? "不限制" : "限制"}</span>`;
          },
        },
        {
          title: "限制可领取数量",
          key: "isLimitGet",
          width: 120,
          fixed:"left",
          align: "center",
          searchable: true,
          selectlist:[
            {name:'不限制',value:'1'},
            {name:'限制',value:'2'}
          ],
          formatter: function (row) {
            return `<span class="el-tag dark el-tag--medium ${diyCRMCouponConfigButtonType2[row.isLimitGet]}">${row.isLimitGet == '1' ? "不限制" : "限制"}</span>`;
          },
        },
        {
          title: "仅限券码领取人使用",
          key: "isUsedRecipients",
          width: 120,
          fixed:"left",
          align: "center",
          searchable: true,
          selectlist:[
            {name:'是',value:'1'},
            {name:'否',value:'2'}
          ],
          formatter: function (row) {
            return `<span class="el-tag dark el-tag--medium ${diyCRMCouponConfigButtonType3[row.isUsedRecipients]}">${row.isUsedRecipients == '1' ? "是" : "否"}</span>`;
          },
        },
        {
          title: "仅限发券门店可核销",
          key: "isUsedStore",
          fixed:"left",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'不限制',value:'1'},
            {name:'限制',value:'2'}
          ],
          formatter: function (row) {
            return `<span class="el-tag dark el-tag--medium ${diyCRMCouponConfigButtonType3[row.isUsedStore]}">${row.isUsedStore == '1' ? "是" : "否"}</span>`;
          },
        },
        {
          title: "分组",
          key: "groupTitle",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.groupTitle ? row.groupTitle : "-"}</span>`;
          },
        },

        {
          title: "开始使用时间",
          key: "validityStart",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.validityStart);
          },
        },
        {
          title: "结束使用时间",
          key: "validityEnd",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.validityEnd);
          },
        },

        {
          title: "可领取数量",
          key: "limitGet",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.limitGet ? row.limitGet : "0"}</span>`;
          },
        },

        {
          title: "总库存数量",
          key: "limitInventory",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.limitInventory ? row.limitInventory : "0"}</span>`;
          },
        },

        {
          title: "创建时间",
          key: "createAt",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "备注",
          key: "remark",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.remark ? row.remark : "-"}</span>`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 300,
          align: "center",
          fixed:"right",
          render: (h, params) => {
            let btns = [];

            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "primary",
                  icon: "el-icon-edit",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.editNotice(params.row.id);
            
                  },
                },
              },
              "编辑优惠券配置"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "danger",
                  icon: "el-icon-delete",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.delQuestions(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [ btn2,btn3];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {
    // this.getListTemplate();
  },
  methods: {
    //分页获取规格列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.diyCRMManage.getCouponConfigPageList(this.pageOpitons).then((res) => {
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
    selectChange(val) {
      let arr = [];
      if (val.length > 0) {
        val.forEach((ele) => {
  
          arr.push(ele.id);
        });
      }
      this.selectedList = arr;
      console.log(this.selectedList);
    },
    //删除优惠券配置
    delQuestions(id) {
      this.$confirm("是否删除该优惠券配置, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.diyCRMManage.delCouponConfig({ id }).then((res) => {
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
    batchDel() {
      if (this.selectedList.length > 0) {
        let obj = this.selectedList
        this.$confirm("确定删除选中的优惠券配置?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.diyCRMManage.delBatchCouponConfig(obj).then((res) => {
            if (res.err === 0) {
              this.getDatas();
              this.$message.success(res.msg);
            } else {
              this.$message.error(res.msg);
            }
          });
        });
      } else {
        this.$message({
          message: "请至少选择一个需要删除的优惠券配置",
          type: "warning",
        });
      }
    },

    //新增优惠券配置
    AddCouponConfig() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
    editNotice(id) {
      this.isEdit = false;
      this.actParams = {
        id: id,
      };
    },
    closeForm(ref) {
      this.$refs[ref].resetFields();
    },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
}
</style>
