/**
  用户管理
 */
<template>
  <div class="roleManage_main">
    <div class="title">用户管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="用户列表"
      tableTitleTips="*配置完成角色之后，可以将用户与角色进行绑定，使得用户获得该角色的权限"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-select
          class="approveBox"
          size="mini"
          style="width: 140px"
          clearable
          v-model="enabled"
          @change="ruleChange"
          placeholder="状态"
        >
          <el-option
            v-for="ele in ruleOptions"
            :key="ele.value"
            :label="ele.label"
            :value="ele.value"
          >
          </el-option>
        </el-select>
        <el-button
          style="margin-left: 16px"
          type="primary"
          size="mini"
          @click="addUser()"
          >新增用户</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增/编辑 -->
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
//新增用户
import AddUser from "@/xtcomponents/DrawDialog";
import { formatDateTime, openPage } from "@/utils/utils.js";
export default {
  components: { XtTablePage, AddUser },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "settings_userManagement_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      ruleOptions: [
        {
          value: 1,
          label: "上线",
        },
        {
          value: 2,
          label: "下线",
        },
      ],
      enabled: "", //上/下线状态
      dialogTitle: "", //弹窗标题
      isShowFooter: false,
      roleList:[],//角色列表
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "用户名称",
          key: "userName",
          align: "center",
          minWidth: 200,
          searchable: true,
        },
        {
          title: "状态",
          key: "enabled",
          width: 200,
          align: "center",
          searchable: false,
          textColor: function (row) {
            // 上线
            if (row.enabled == 1) {
              return "#59C23A";
            } else if (row.enabled == 2) {
              //下线
              return "#F56C6C";
            }
          },
          formatter: function (row) {
            return row.enabled == 1 ? "上线" : "下线";
          },
        },
        {
          title: "创建时间",
          key: "createAt",
          width: 200,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "绑定角色",
          key: "roleList",
          width: 200,
          align: "center",
          formatter: function (row) {
            let str = "";
            if (row.roleList && row.roleList.length > 0) {
              for (let item of row.roleList) {
                str += `${item.name}、`;
              }
              str = str.slice(0, -1);
            } else {
              return "暂无";
            }
            return str;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 240,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn2 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    this.dialogTitle = "编辑系统用户";
                    this.isShowFooter = false;
                    this.$refs.addUserRef.openDialog(params.row);
                  },
                },
              },
              "编辑"
            );
            let btn1 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                on: {
                  click: () => {
                    this.$confirm(
                      params.row.enabled == 2
                        ? "确定上线该用户?"
                        : "确定下线该用户?",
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
                          enabled: params.row.enabled == 1 ? 2 : 1,
                        };
                        this.setUserOnlineOrOffline(obj);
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
              params.row.enabled == 1 ? "下线" : "上线"
            );
            btns = [btn1, btn2];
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
        modal: true, //是否需要遮罩层
        labelPosition: "top",
        fieldList: [
          {
            title: "用户名称",
            fieldType: "input",
            key: "userName",
            defaults: "",
          },
          {
            title: "备注",
            fieldType: "input",
            key: "remark",
            defaults: "",
          },
          {
            title: "绑定角色",
            fieldType: "select",
            key: "roleIds",
            defaults: [],
            selectOptions: {
              list: this.roleList,
              multiple: true,
            },
          },
          {
            title: "是否启用",
            fieldType: "radio",
            key: "enabled",
            defaults: "",
            radioOptions: [
              {
                name: "启用",
                label: 1,
              },
              {
                name: "不启用",
                label: 2,
              },
            ],
          },
        ],
        //校验字段
        fieldRules: {
          nickName: [{ required: true, message: "请输入用户名称" }],
          role: [{ required: true, message: "请选择绑定角色" }],
        },
        menuApi: "settings",
        submitFun: "addSystemUser", //提交接口
        detailFun: "getUserInfo", //用户详情接口
        updateFun: "updateSystemUser", //更新
      };
    },
  },
  created() {
    this.getRoleLists();
  },
  methods: {
    // 分页获取用户列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.settings.getUserList(this.pageOpitons).then((res) => {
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
    // 规则状态筛选
    ruleChange() {
      this.pageOpitons.enabled = this.enabled;
      this.getDatas();
    },
    // 新增用户
    addUser() {
      this.dialogTitle = "创建系统用户";
      this.isShowFooter = false;
      this.$refs.addUserRef.openDialog();
    },
    // 获取所有角色
    getRoleLists() {
      subapi._w.settings.getRoleLists({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach(ele => {
            arr.push({
              label:ele.name,
              value:ele.id,
            })
          });
          this.roleList = arr;
        }
      });
    },
    // 设置角色上下线
    setUserOnlineOrOffline(val) {
      subapi._w.settings.setUserOnlineOrOffline(val).then((res) => {
        if (res.err === 0) {
          this.getDatas();
          this.$message.success(res.msg);
        } else {
          this.$message.error(res.msg);
        }
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 0 14px;
}
</style>
