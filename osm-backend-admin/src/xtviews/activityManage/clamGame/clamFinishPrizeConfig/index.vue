/**
 * 礼品配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit">
    <div class="title">礼品管理</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="礼品列表" :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData"
      @selectChange="selectChange">
      <template slot="tableHeaderRight">
        <el-button size="mini" type="danger" icon="el-icon-delete-solid" @click="batchDel">批量删除</el-button>
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="AddGift">新增礼品</el-button>
      </template>
    </xt-table-page>
  </div>
  <Add :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <Edit :actParams="actParams" @closeForm="isEdit = true" v-else-if="!isEdit" />
  <Detail :actParams="actParams" @closeForm="isDetail = true" v-else-if="!isDetail" />
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import Add from "./add.vue";
import Detail from "./detail.vue";
import Edit from "./edit.vue";
export default {
  components: {
    XtTablePage,
    Add,
    Edit,
    Detail
  },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "activityManage_clamGame_clamFinishPrizeConfig_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      loading: false,
      isAdd: true,
      isDetail: true,
      isEdit: true,
      actParams: {
        id: "",
      },
    };
  },
  computed: {
    columns() {
      let arr = [
        { title: "", key: "selection", align: "center" },
        {
          title: "礼品名称",
          key: "name",
          minWidth: 180,
          align: "center",
          link: true,
          searchable: true,
          eventHandler: (e) => {
            this.isDetail = false;
            this.actParams = {
              id: e.id,
            };
          },
        },
        {
          title: "封面图",
          key: "coverImage",
          minWidth: 180,
          align: "center",
          formatter: function (row) {  
            // 添加一个包裹元素，并设置样式使图片水平居中  
            return `<div style='display: flex; justify-content: center; align-items: center; height: 100%;'>  
                      <img style='max-height: 100px; max-width: 100px;object-fit: contain;' src="${row.coverImage}"/>  
                    </div>`;  
          }, 
        },
        {
          title: "展示图",
          key: "picture",
          minWidth: 180,
          align: "center",
          formatter: function (row) {  
            // 添加一个包裹元素，并设置样式使图片水平居中  
            return `<div style='display: flex; justify-content: center; align-items: center; height: 100%;'>  
                      <img style='max-height: 100px; max-width: 100px;object-fit: contain;' src="${row.picture}"/>  
                    </div>`;  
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
                    this.editGift(params.row.id);
                  },
                },
              },
              "编辑礼品"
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
                    this.delGift(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [btn2, btn3];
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
      subapi._w.clamGame.getGiftPageList(this.pageOpitons).then((res) => {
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
    //删除礼品
    delGift(id) {
      this.$confirm("是否删除该礼品, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.clamGame.deleteGift({ id }).then((res) => {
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
        this.$confirm("确定删除选中的礼品?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.clamGame.deleteBatchGift(obj).then((res) => {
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
          message: "请至少选择一个需要删除的礼品",
          type: "warning",
        });
      }
    },

    //新增礼品
    AddGift() {
      this.isAdd = false;
      this.actParams = {
        id: "s",
      };
    },
    editGift(id) {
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
