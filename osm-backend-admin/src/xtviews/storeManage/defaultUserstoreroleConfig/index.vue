/**
 * 角色关联配置
 */
<template>
  <div class="userTag_main">
    <div class="title">默认角色</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="角色关联列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
    </xt-table-page>
    <Roledetail ref="roledetailRef" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import Roledetail from './roleDetail.vue';
export default {
  components: { XtTablePage, Roledetail},
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "storeManage_defaultUserstoreroleConfig" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
      currentRow: {},   //当前行数据
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "手机号",
          key: "phone",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "角色姓名",
          key: "name",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "角色编码",
          key: "roleId",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "角色名称",
          key: "roleInfo",
          width: 220,
          align: "center",
          searchable: false,
          formatter: (row) => {
            if (row.roleInfo) {
              let roleInfo = row.roleInfo;
              return roleInfo.roleName;
            }
          },
        },
        {
          title: "角色层级名称",
          key: "roleInfo",
          width: 220,
          align: "center",
          searchable: false,
          formatter: (row) => {
            if (row.roleInfo) {
              let roleInfo = row.roleInfo;
              return roleInfo.dataAuthority;
            }
          },
        },
        {
          title: "角色绑定组织架构",
          key: "sortInfo",
          width: 220,
          align: "center",
          searchable: false,
          // link: true,
          formatter: (row) => {
            if (row.sortInfo) {
              let sortInfo = row.sortInfo;
              return sortInfo.sortName;
            }
          },
          // eventHandler: (e) => {
          //   this.$refs.addUserstorerole.openDialog(e);
          // },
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
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.$refs.roledetailRef.openDialog(params.row.userroleId);
                  },
                },
              },
              "组织架构详情"
            );

            btns = [btn1];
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
    //分页获取用户关联列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.storeManage.selectDefaultRolePageList(this.pageOpitons).then((res) => {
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
    gerRowData(row) {
      this.currentRow = row;
    },
    //删除角色关联关系
    delUserStorerole(id) {
      this.$confirm("此操作将永久删除该角色关联关系, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.storeManage.delUserStorerole({ id }).then((res) => {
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
    //新增角色关联关系
    addRole() {
      this.$refs.addUserStoreRoleRef.openDialog();
    },

    closeForm(ref) {
      this.$refs[ref].resetFields();
    },
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
}
</style>
