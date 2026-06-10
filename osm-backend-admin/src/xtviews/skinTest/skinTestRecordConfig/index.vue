/**
 * 分类配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit && isCompare">
    <div class="title">分类管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="肌肤测试档案记录"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
    <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="onExport"
          >导出记录</el-button
        >
      </template>
    </xt-table-page>
    <el-dialog
      :visible.sync="showAllTestRecord"
      width="500px"
      title="请选择想查看的记录"
      :close="closeDialog"
    >
      <el-form
        ref="tagFormRef"
        label-position="top"
        label-width="110px"
      >
        <el-form-item label="测试记录" prop="labelIdList">
          <el-select
            size="small"
            clearable
            style="width: 100%"
            v-model="currentRecordId"
            placeholder="请选择测试记录"
          >
            <el-option
              v-for="ele in currentAllRecordList"
              :key="ele.id"
              :label="ele.name"
              :value="ele.id"
            >
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <!-- <el-button size="mini" @click="cancelChoose">取 消</el-button> -->
        <el-button
          size="mini"
          type="primary"
          @click="submitChoose"
          >确 定</el-button
        >
      </span>
    </el-dialog>
  </div>
  <DetailResultConfig :actParams="actParams" @closeForm="isDetail = true"  v-else-if="!isDetail"/>
  <CompareResultConfig :actParams="actParams" @closeForm="isCompare = true"  v-else-if="!isCompare"/>

</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import DetailResultConfig from "./detailResultConfig.vue";
import CompareResultConfig from "./compareResultConfig.vue";

export default {
  components: { XtTablePage,DetailResultConfig,CompareResultConfig },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "skinTest_skinTestRecordConfig_index" },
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
      currentRecordId:"",
      currentAllRecordList:[],
      showAllTestRecord:false,
      isDetail: true,
      isEdit: true,
      isCompare: true,
      selectedList: [],
      tableTitle: "分类列表",
    };
    
  },
  computed: {
    columns() {
      let arr = [
        { title: "", key: "selection", align: "center" },
        {
          title: "openid",
          key: "openid",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "昵称",
          key: "nickName",
          searchable: true,

          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.nickName ? row.nickName : "-"}</span>`;
          },
        },
        {
          title: "头像",
          key: "headimgurl",
          minWidth: 180,
          align: "center",
          formatter: function (row) {  
            // 添加一个包裹元素，并设置样式使图片水平居中  
            return `<div style='display: flex; justify-content: center; align-items: center; height: 100%;'>  
                      <img style='max-height: 100px; object-fit: contain;' src="${row.headimgurl}"/>  
                    </div>`;  
          },  
        },
        {
          title: "手机号",
          key: "phone",
          searchable: true,
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.phone ? row.phone : "-"}</span>`;
          },
        },
        {
          title: "小程序所属门店",
          key: "csStore",
          searchable: true,

          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.csStore ? row.csStore : "-"}</span>`;
          },
        },
        {
          title: "完成肌肤测试数量",
          key: "testCount",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.testCount ? row.testCount : "0"}</span>`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 300,
          align: "center",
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
                    this.seeAllRecord(params.row.openid);
            
                  },
                },
              },
              "查看全部测试记录"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "success",
                  icon: "el-icon-rank",
                  plain: true,
                  round: true,
                },
                on: {
                  click: () => {
                    this.compareRecord(params.row.openid);
            
                  },
                },
              },
              "横向对比历史"
            );
            btns = [ btn2, btn3];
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
      subapi._w.skinTestManage.getRecordUserPageList(this.pageOpitons).then((res) => {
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
    closeDialog() {
      console.log(111);
      this.showAllTestRecord = false;
      this.currentRecordId = "";
      this.currentAllRecordList = [];
    },
    cancelChoose() {
      console.log(222);

      this.showAllTestRecord = false;
      this.currentRecordId = "";
      this.currentAllRecordList = [];
    },
    getUserAllRecord(openid) {
      this.currentAllRecordList = [];
      this.currentRecordId = "";
      subapi._w.skinTestManage.getRecordSelectList({ openid: openid }).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          let arr = [];
          rs.forEach((ele) => {
            arr.push({
              name: ele.resultName,
              id: ele.resultId,
            });
          });
          this.currentAllRecordList = arr;
        } else {
          this.$message.error(res.msg);
        }
      });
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

    // 查看全部分类
    seeAllRecord(openid) {
      this.showAllTestRecord = true;
      this.getUserAllRecord(openid);
      // this.getDatas();
    },
    //删除分类
    delType(id) {
      this.$confirm("是否删除该分类, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.skinTestManage.delSkinTestType({ id }).then((res) => {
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
        let obj = {
          idList: this.selectedList,
        };
        this.$confirm("确定删除选中的分类?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.trainManage.deleteBatchTypeConfig(obj).then((res) => {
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
          message: "请至少选择一个需要删除的分类",
          type: "warning",
        });
      }
    },

    //新增分类
    AddTypeConfigs() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
    editTypeConfig(id) {
      this.isEdit = false;
      this.actParams = {
        id: id,
      };
    },
    compareRecord(openid) {
      this.isCompare = false;
      this.actParams = {
        id: openid,
      };
    },
    submitChoose() {
      this.isDetail = false;
      this.actParams = {
        id: this.currentRecordId,
      };
      this.showAllTestRecord = false;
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
      subapi._w.skinTestManage.exportSkinTestRecordExcel(vars).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], { type: "application/vnd.ms-excel" });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `肌肤测试记录.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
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
