/**
 * 角色关联配置
 */
<template>
  <div class="userTag_main">
    <div class="title">角色关联配置</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="角色关联列表(只新增或删除，不修改，编辑功能暂时关闭)"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addRole"
          >新增角色关联关系</el-button
        >
      </template>
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="onExport"
          >导出</el-button
        >
      </template>
      <template slot="tableHeaderRight">
        <el-button size="mini" type="warning" @click="repairOrgBind"
          >修复组织架构</el-button
        >
      </template>
    </xt-table-page>
    <addUserstorerole ref="addUserStoreRoleRef" />
    <editUserStoreRole ref="editUserStoreRoleRef" />
    <Roledetail ref="roledetailRef" />

    <el-dialog
      title="组织架构修复预览"
      :visible.sync="previewDialogVisible"
      width="900px"
      :close-on-click-modal="false"
    >
      <div v-if="previewLoading" style="text-align:center;padding:40px">
        <i class="el-icon-loading" style="font-size:32px" />
        <p style="margin-top:12px">正在计算差异...</p>
      </div>
      <div v-else>
        <p style="margin-bottom:12px">
          共 <b>{{ previewTotal }}</b> 条角色关联记录，其中 <b style="color:#E6A23C">{{ previewChanged }}</b> 条需要更新
        </p>
        <div v-if="previewChanged === 0" style="text-align:center;padding:20px;color:#909399">
          所有记录均无需更新，组织架构已是最新
        </div>
        <div v-else style="max-height:400px;overflow-y:auto">
          <div
            v-for="(item, idx) in previewList"
            :key="idx"
            style="border:1px solid #EBEEF5;border-radius:4px;padding:12px;margin-bottom:8px"
          >
            <div style="margin-bottom:6px">
              <span style="font-weight:bold">{{ item.name }}</span>
              <span style="color:#909399;margin-left:8px">{{ item.phone }}</span>
              <el-tag size="mini" style="margin-left:8px">{{ item.roleCode }}</el-tag>
              <el-tag size="mini" type="info" style="margin-left:4px">{{ item.roleName }}</el-tag>
              <span style="color:#909399;margin-left:8px">绑定: {{ item.boundNode }}</span>
            </div>
            <div style="padding-left:8px">
              <span
                v-for="(chg, ci) in item.changes"
                :key="ci"
                style="margin-right:12px;font-size:13px;line-height:22px"
              >
                <b>{{ chg.label }}</b>:
                <span style="color:#F56C6C;text-decoration:line-through">{{ chg.oldVal || '空' }}</span>
                →
                <span style="color:#67C23A">{{ chg.newVal || '空' }}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
      <span slot="footer">
        <el-button @click="previewDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          :disabled="previewChanged === 0"
          :loading="repairLoading"
          @click="doRepairOrgBind"
        >确认修复</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import addUserstorerole from "./addUserStoreRole.vue";
import editUserStoreRole from "./editUserStoreRole.vue";
import Roledetail from './roleDetail.vue';
export default {
  components: { XtTablePage, Roledetail,addUserstorerole,editUserStoreRole },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "storeManage_userstoreroleConfig" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
      currentRow: {},   //当前行数据
      previewDialogVisible: false,
      previewLoading: false,
      repairLoading: false,
      previewTotal: 0,
      previewChanged: 0,
      previewList: [],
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
          title: "是否为默认角色",
          key: "isDefaultrole",
          width: 120,
          align: "center",
          formatter: function (row) {
            return `<span style="color:${
              row.isDefaultrole == true ? "#6DD400" : "#909191"
            }">${row.isDefaultrole == true ? "是" : "否"}</span>`;
          },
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
            // let btn5 = h(
            //   "el-button",
            //   {
            //     props: {
            //       size: "mini",
            //       type: "text",
            //       disabled: params.row.isDefaultrole == false,
            //     },
            //     on: {
            //       click: () => {
            //         this.delUserDefaultStorerole(params.row.phone);
            //       },
            //     },
            //   },
            //   "删除该默认角色"
            // );
            let btn4 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled: params.row.isDefaultrole == true,
                },
                on: {
                  click: () => {
                    this.changeUserDefaultStorerole(params.row.phone,params.row.id);
                  },
                },
              },
              "变更为默认角色"
            );
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                 
                },
                on: {
                  click: () => {
                    this.$refs.roledetailRef.openDialog(params.row.id);
                  },
                },
              },
              "组织架构详情"
            );
            // let btn2 = h(
            //   "el-button",
            //   {
            //     props: {
            //       size: "mini",
            //       type: "text",
            //     },
            //     on: {
            //       click: () => {
            //         this.$refs.editUserStoreRoleRef.openDialog(params.row.id);
            //       },
            //     },
            //   },
            //   "编辑"
            // );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.delUserStorerole(params.row.id);
                  },
                },
              },
              "删除角色"
            );
            btns = [btn4,btn1, btn3];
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
      subapi._w.storeManage.getUserstoreroleList(this.pageOpitons).then((res) => {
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
      this.getStoreSelectList();
      this.getStoreSortSelectList();
    },

        //获取课程列表
        getStoreSelectList() {
      subapi._w.storeManage.getStoreSelectList({}).then((res) => {
        if (res.err === 0) {
          console.log('门店列表');
          console.log(res.data);

        }
      });
    },

    //获取课程列表
    getStoreSortSelectList() {
      subapi._w.storeManage.getStoreSortSelectList({}).then((res) => {
        if (res.err === 0) {
          console.log('组织架构列表');
          console.log(res.data);

        }
      });
    },
    gerRowData(row) {
      this.currentRow = row;
    },
    //删除默认角色关联关系
    delUserDefaultStorerole(phone) {
      this.$confirm("此操作将永久删除该角色的默认角色关联关系, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.storeManage.delUserDefaultrole({ phone }).then((res) => {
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
    //变更默认角色
    changeUserDefaultStorerole(phone,id) {
      this.$confirm("此操作将永久删除该角色原默认关联关系, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          console.log(phone,id);
          // let phone = this.phone;
          let userroleId = id;
          let obj = {
            phone,
            userroleId
          }
          subapi._w.storeManage.upUserDefaultrole({ phone,userroleId }).then((res) => {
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
    repairOrgBind() {
      this.previewDialogVisible = true
      this.previewLoading = true
      this.previewList = []
      this.previewTotal = 0
      this.previewChanged = 0
      subapi._w.storeManage.previewRepairOrgBind({}).then((res) => {
        this.previewLoading = false
        if (res.err === 0) {
          this.previewTotal = res.data.total
          this.previewChanged = res.data.changed
          this.previewList = res.data.list || []
        } else {
          this.$message.error(res.msg || "预览失败")
          this.previewDialogVisible = false
        }
      }).catch(() => {
        this.previewLoading = false
        this.$message.error("预览请求失败")
        this.previewDialogVisible = false
      })
    },
    doRepairOrgBind() {
      this.repairLoading = true
      subapi._w.storeManage.repairOrgBind({}).then((res) => {
        this.repairLoading = false
        if (res.err === 0) {
          this.$message.success(`修复完成：共 ${res.data.total} 条，已修复 ${res.data.repaired} 条，跳过 ${res.data.skipped} 条`)
          this.previewDialogVisible = false
          this.getDatas()
        } else {
          this.$message.error(res.msg || "修复失败")
        }
      }).catch(() => {
        this.repairLoading = false
        this.$message.error("修复请求失败")
      })
    },
    doExport2(vars) {
      subapi._w.storeManage.exportUserStorerole(vars).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], { type: "application/vnd.ms-excel" });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `角色关联关系记录.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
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
