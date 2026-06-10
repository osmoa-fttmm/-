/**
  角色管理
 */
<template>
  <div class="roleManage_main">
    <div class="title">角色管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="角色列表"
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
          @change="roleChange"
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
          @click="addRole()"
          >新增角色</el-button
        >
      </template>
    </xt-table-page>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime, openPage } from "@/utils/utils.js";
export default {
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "settings_roleManagement_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      ruleOptions: [
        {
          value: 1,
          label: "已启用",
        },
        {
          value: 2,
          label: "未启用",
        },
      ],
      enabled: "", //启用状态
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "角色名称",
          key: "name",
          align: "center",
          minWidth: 200,
          searchable: true,
        },
        {
          title: "启用状态",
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
            return row.enabled == 1 ? "已启用" : "未启用";
          },
        },
        {
          title: "创建时间",
          key: "createAt",
          width: 300,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          formatter: function (row) {
            return formatDateTime(row.createAt);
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
                    let vm = this;
                    openPage(vm, "settings_roleManagement_addRole", {
                      id: params.row.id,
                    });
                  },
                },
              },
              "编辑"
            );
            let btn1 = h(
              "el-button",
              {
                props: { size: "small", type: "text" },
                // directives: [
                //   {
                //     name: "permission",
                //     value: { action: "set" },
                //   },
                // ],
                on: {
                  click: () => {
                    this.$confirm(
                      params.row.enabled == 2
                        ? "确定上线该角色?"
                        : "确定下线该角色?",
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
                        this.setRoleOnlineOrOffline(obj);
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
  },
  created() {},
  methods: {
    //分页获取角色列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.settings.getRolePageList(this.pageOpitons).then((res) => {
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
    // 角色状态筛选
    roleChange() {
      this.pageOpitons.enabled = this.enabled;
      this.getDatas();
    },
    // 新增角色
    addRole() {
      const vm = this;
      openPage(vm, "settings_roleManagement_addRole", { id: "s" });
    },
    // 设置角色上下线
    setRoleOnlineOrOffline(val) {
      subapi._w.settings.setRoleOnlineOrOffline(val).then((res) => {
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
