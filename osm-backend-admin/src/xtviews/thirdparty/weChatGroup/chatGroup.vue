<template>
  <div class="todoList_main">
    <div class="title">客户群编组管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="客户群编组列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button type="primary" size="mini" @click="addWxCode"
          >新增</el-button
        >
      </template>
    </xt-table-page>
    <AddChatGroup
      ref="chatGroupRef"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddChatGroup from "@/xtcomponents/DrawDialog";
// import { formatDateTime } from "@/utils/utils";
export default {
  components: { XtTablePage, AddChatGroup },
  data() {
    return {
      total: 0,
      id: "",
      title: "",
      datas: [],
      chatList: [],
      isShowFooter: false,
      routeData: { name: "thirdparty_weChatGroup_chatGroup" },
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
          title: "编组名称",
          key: "groupName",
          width: 220,
          align: "center",
        },
        {
          title: "客户群范围",
          key: "chatIdRange",
          minWidth: 200,
          align: "center",
          formatter: function (row) {
            if (row.baseList.length > 0) {
              let str = "";
              for(let key of row.baseList){
                str += `${key.name}、`
              }
              return str.slice(0, -1);
            } else {
              return "暂无";
            }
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
                    this.$refs.chatGroupRef.openDialog({ id: params.row.id });
                  }}
                >
                  编辑
                </el-button>
                <el-button
                  type="text"
                  onClick={() => {
                    this.$confirm(`确定删除该群组?`, "提示", {
                      confirmButtonText: "确定",
                      cancelButtonText: "取消",
                      type: "warning",
                    }).then(() => {
                      this.delCustomerBaseGroup(params.row.id);
                    }).catch(()=>{});
                  }}
                >
                  删除
                </el-button>
              </span>
            );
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
            title: "编组名称",
            fieldType: "input",
            key: "groupName",
            defaults: "",
          },
          {
            title: "客户群范围",
            fieldType: "select",
            key: "chatIdRange",
            defaults: [],
            selectOptions: {
              list: this.chatList,
              multiple: true,
            },
          },
        ],
        //校验字段
        fieldRules: {
          groupName: [{ required: true, message: "请输入" }],
          chatIdRange: [{ required: true, message: "请选择" }],
        },
        menuApi: "thirdManage",
        submitFun: "addOrUpCustomerBaseGroup", //提交接口
        detailFun: "getDetailsCustomerBaseGroup", //详情接口
      };
      return obj;
    },
  },
  created() {
    this.getListWechatCustomerBase();
  },
  methods: {
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.thirdManage
        .getPageListCustomerBaseGroup(this.pageOpitons)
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
    getListWechatCustomerBase() {
      subapi._w.thirdManage.getListWechatCustomerBase({}).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          let arr = [];
          rs.forEach((ele) => {
            arr.push({ label: ele.name, value: ele.chatId });
          });
          this.chatList = arr;
        }
      });
    },
    addWxCode() {
      this.title = "新增";
      this.$refs.chatGroupRef.openDialog();
    },
    delCustomerBaseGroup(id) {
      subapi._w.thirdManage.delCustomerBaseGroup({ id }).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    // formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.todoList_main {
  padding: 0 14px;
}
</style>
