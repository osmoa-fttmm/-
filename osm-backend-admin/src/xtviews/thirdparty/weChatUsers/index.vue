<template>
  <div class="todoList_main">
    <div class="title">企业微信成员管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="企业微信成员列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button type="primary" size="mini" @click="addUser"
          >新增企微成员</el-button
        >
      </template>
    </xt-table-page>
    <AddUser
      ref="addUserRef"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddUser from "@/xtcomponents/DrawDialog";
// import { formatDateTime } from "@/utils/utils";
export default {
  components: { XtTablePage, AddUser },
  data() {
    return {
      total: 0,
      id: "",
      title: "",
      datas: [],
      isShowFooter: false,
      routeData: { name: "thirdparty_weChatUsers_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "企业成员昵称",
          key: "userName",
          minWidth: 200,
          searchable: true,
          align: "center",
        },
        {
          title: "企业成员userid",
          key: "userId",
          minWidth: 200,
          align: "center",
        },
        {
          title: "所属企业微信",
          key: "wecomName",
          minWidth: 200,
          searchable: true,
          align: "center",
        },
        {
          title: "是否上线",
          key: "status",
          minWidth: 120,
          align: "center",
          searchable: true,
          selectlist: [
            { name: "是", value: "1" },
            { name: "否", value: "2" },
          ],
          formatter: function (row) {
            return `<span style="color:${
              row.status == 1 ? "#59C23A" : "#F56C6C"
            }">${row.status == 1 ? "上线" : "下线"}</span>`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 180,
          align: "center",
          render: (h, params) => {
            return (
              <span>
                <el-button
                  type="text"
                  onClick={() => {
                    this.title = "编辑";
                    this.$refs.addUserRef.openDialog({ id: params.row.id });
                  }}
                >
                  编辑
                </el-button>
                <el-button
                  type="text"
                  onClick={() => {
                    this.$confirm(
                      `确定${
                        params.row.status == "1" ? "下线" : "上线"
                      }该成员?`,
                      "提示",
                      {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        type: "warning",
                        center: true,
                      }
                    ).then(() => {
                      let obj = {
                        id: params.row.id,
                        status: params.row.status == 1 ? 2 : 1,
                      };
                      this.setOnlineOrOfflineWechatMember(obj);
                    });
                  }}
                >
                  {params.row.status == 2 ? "上线" : "下线"}
                </el-button>
              </span>
            );
            // <el-select v-model={params.row.counterCode} clearable>
            //    {this.options.map((item) => {
            //       return (
            //         <el-option
            //            key={item.value}
            //            label={item.label}
            //            value={item.value}
            //          ></el-option>
            //       );
            //    })}
            // </el-select>
          },
        },
      ];
      return arr;
    },
    drawDialogOptions() {
      let obj = {
        width: "30%",
        title: this.title,
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "企业成员昵称",
            fieldType: "input",
            key: "userName",
            defaults: "",
          },
          {
            title: "企业成员userId",
            fieldType: "input",
            key: "userId",
            defaults: "",
          },
          {
            title: "企业微信",
            fieldType: "radio",
            key: "wecomId",
            defaults: "wxf2519b4beda94284",
            radioOptions: [
              {
                name: "欧诗漫美如珍珠",
                label: "wxf2519b4beda94284",
              },
              {
                name: "OSM美如珍珠",
                label: "wwc0567604d533d582",
              },
            ],
          },
          {
            title: "是否上线",
            fieldType: "radio",
            key: "status",
            defaults: "1",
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
          userName: [{ required: true, message: "请输入" }],
          userId: [{ required: true, message: "请输入" }],
          status: [{ required: true, message: "请选择" }],
        },
        menuApi: "thirdManage",
        submitFun: "addOrUpWechatMember", //提交接口
        detailFun: "getDetailsWechatMember", //详情接口
      };
      return obj;
    },
  },
  created() {
  },
  methods: {
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.thirdManage
        .getPageListWechatMember(this.pageOpitons)
        .then((res) => {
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
    addUser() {
      this.title = "新增";
      this.$refs.addUserRef.openDialog();
    },
    setOnlineOrOfflineWechatMember(obj) {
      subapi._w.thirdManage.setOnlineOrOfflineWechatMember(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.todoList_main {
  padding: 0 14px;
}
</style>
