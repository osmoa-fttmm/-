/**
  顶部logo管理
 */
<template>
  <div class="logo_main">
    <div class="title">Logo管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="LOGO列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addLogo"
          >新增Logo</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增/编辑 -->
    <Addlogo
      ref="addLogoRef"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import Addlogo from "@/xtcomponents/DrawDialog";
import { formatDateTime } from "@/utils/utils.js";
export default {
  components: { XtTablePage, Addlogo },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "interfaceManage_topLogo_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      isShowFooter: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "Logo名称",
          key: "title",
          minWidth: 250,
          align: "center",
          searchable: false,
          link: true,
          eventHandler: (e) => {
            this.isShowFooter = true;
            this.dialogTitle = "Logo详情";
            this.$refs.addLogoRef.openDialog(e);
          },
        },
        {
          title: "状态",
          key: "status",
          align: "center",
          textColor: function (row) {
            // 上线
            if (row.status == 1) {
              return "#59C23A";
            } else if (row.status == 2) {
              //下线
              return "#E6A23C";
            }
          },
          formatter: function (row) {
            return row.status == 1 ? "上线" : "下线";
          },
        },
        {
          title: "创建时间",
          key: "createAt",
          width: 200,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "Logo图标",
          key: "logoUrl",
          width: 160,
          align: "center",
          formatter: function (row) {
            return `<img loading="lazy" width='100%' src="${row.logoUrl}" />`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 130,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.dialogTitle = "编辑Logo";
                    this.isShowFooter = false;
                    this.$refs.addLogoRef.openDialog(params.row);
                  },
                },
              },
              "编辑"
            );
            let btn2 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$confirm(
                      `确定${
                        params.row.status == "1" ? "下线" : "上线"
                      }该Logo?`,
                      "提示",
                      {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        type: "warning",
                        center: true,
                      }
                    )
                      .then(() => {
                        let obj = {
                          id: params.row.id,
                          status: params.row.status == "1" ? "2" : "1",
                        };
                        this.setOnlineOrOffline(obj);
                      })
                      .catch(() => {
                        this.$message({
                          type: "info",
                          message: "已取消",
                        });
                      });
                  },
                },
              },
              params.row.status == "1" ? "下线" : "上线"
            );
            let btn3 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.delLogo(params.row.id);
                  },
                },
              },
              "删除"
            );
            btns = [btn1, btn2, btn3];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
    // 弹窗表单配置
    drawDialogOptions() {
      let obj = {
        width: "30%",
        title: this.dialogTitle,
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "名称",
            fieldType: "input",
            key: "title",
            defaults: "",
          },
          {
            title: "上传图标",
            fieldType: "pic",
            key: "logoUrl",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "是否上线",
            fieldType: "radio",
            key: "status",
            defaults: "",
            radioOptions: [
              {
                name: "上线",
                label: "1",
              },
              {
                name: "下线",
                label: "2",
              },
            ],
          },
        ],
        //校验字段
        fieldRules: {
          logoUrl: [{ required: true, message: "请上传图标" }],
          status: [{ required: true, message: "请选择是否上线" }],
          title: [{ required: true, message: "请输入名称" }],
        },
        menuApi: "logoManage",
        submitFun: "addOrUpLogo", //提交接口
        detailFun: "getLogoDetail", //Logo详情接口
      };
      return obj;
    },
  },
  created() {},
  methods: {
    //分页获取banner列表
    getDatas() {
      this.$store.commit('user/SET_TABLELOADING',true)
      subapi._w.logoManage.getLogoPageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit('user/SET_TABLELOADING',false)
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
    //删除Logo
    delLogo(id) {
      this.$confirm("此操作将永久删除该文件, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.logoManage.delLogoIcon({ id }).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.getDatas();
            } else {
              this.$message.error(res.msg);
            }
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消",
          });
        });
    },
    //设置Logo上下线
    setOnlineOrOffline(obj) {
      subapi._w.logoManage.setLogoStatus(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    //新增Logo
    addLogo() {
      this.dialogTitle = "新增Logo";
      this.isShowFooter = false;
      this.$refs.addLogoRef.openDialog();
    }
  },
};
</script>
<style lang="scss" scoped>
.logo_main {
  padding: 0 14px;
}
</style>
