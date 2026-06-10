/**
 * 下载资源配置
 */
<template>
  <div class="userTag_main" v-if="isAdd && isDetail && isEdit ">
    <div class="title">下载资源管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="下载资源列表"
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
        <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="AddNotices"
          >新增下载资源</el-button
        >
      </template>
    </xt-table-page>
 </div>

  <AddDownload :actParams="actParams" @closeForm="isAdd = true" v-else-if="!isAdd" />
  <DetailDownload :actParams="actParams" @closeForm="isDetail = true"  v-else-if="!isDetail"/>
  <EditDownload :actParams="actParams" @closeForm="isEdit = true"  v-else-if="!isEdit"/>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import AddDownload from "./addDownload.vue";
import DetailDownload from "./detailDownload.vue";
import EditDownload from "./editDownload.vue";
export default {
  components: { XtTablePage,AddDownload,DetailDownload,EditDownload },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "train_downloadConfig" },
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
          title: "名称",
          key: "fileName",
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
          title: "资源类型",
          key: "fileType",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'图片',value:'image'},
            {name:'ppt文件',value:'ppt'},
            {name:'百度网盘分享链接',value:'baiduwangpan'},
            {name:'pdf文件',value:'pdf'},
            {name:'excel文件',value:'excel'},
            {name:'word文件',value:'word'},
            {name:'视频',value:'video'},
            {name:'其他',value:'other'},
          ],
          formatter: function (row) {
            return `<span>${
              row.fileType == 'image' ? '图片' :
              row.fileType == 'ppt' ? 'ppt文件' :
              row.fileType == 'baiduwangpan' ? '百度网盘分享链接' :
              row.fileType == 'pdf' ? 'pdf文件' :
              row.fileType == 'excel' ? 'excel文件' :
              row.fileType == 'word' ? 'word文件' :
              row.fileType == 'video' ? '视频' :
              row.fileType == 'other' ? '其他' : '-'
            }</span>`;
          },
        },
        {
          title: "资源标签",
          key: "tag",
          minWidth: 180,
          align: "center",
          searchable: true,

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
              "编辑下载资源"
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
                    this.deleteMultimedia(params.row.id);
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

  },
  methods: {
    //分页获取下载列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.trainManage.getDownloadPageList(this.pageOpitons).then((res) => {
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
    //删除下载资源
    deleteMultimedia(id) {
      this.$confirm("是否删除该下载资源, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.trainManage.deleteDownload({ id }).then((res) => {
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
        this.$confirm("确定删除选中的下载资源?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.trainManage.deleteBatchDownload(obj).then((res) => {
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
          message: "请至少选择一个要需要删除的下载资源",
          type: "warning",
        });
      }
    },

    //新增下载资源
    AddNotices() {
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
