<template>
  <div class="publishRecord_main">
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="人员列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
    </xt-table-page>
    <!-- 更新角色 -->
    <el-dialog :visible.sync="roleDialog" width="500px" title="更新角色">
      <el-form
        ref="roleFormRef"
        label-position="top"
        label-width="110px"
        :model="roleForm"
        :rules="roleRules"
      >
        <el-form-item label="选择角色" prop="shoppingGuide">
          <el-select
            size="small"
            style="width: 100%"
            v-model="roleForm.shoppingGuide"
            clearable
            placeholder="请选择一种角色"
          >
            <el-option
              v-for="ele in RoleRange"
              :key="ele.id"
              :label="ele.name"
              :value="ele.id"
            >
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="roleDialog = false">取 消</el-button>
        <el-button
          size="mini"
          type="primary"
          @click="submitRoleForm"
          :loading="btnLoading"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <!-- 绑定部门 -->
    <el-dialog :visible.sync="departmentDialog" width="500px" title="绑定部门" @close="closeDepartment">
      <el-form
        ref="departmentRef"
        label-position="top"
        label-width="110px"
        :model="departmentForm"
        :rules="departmentRules"
      >
        <el-form-item label="选择部门" prop="department">
          <template v-if="routeParams.dataValue == 9">
            <el-select
              size="small"
              v-model="departmentForm.department"
              class="w100"
              filterable
              clearable
              multiple
              remote
              reserve-keyword
              :remote-method="remoteMethod"
              :loading="selectLoading"
              placeholder="请输入门店关键字"
            >
              <el-option
                v-for="ele in storeList"
                :key="ele.id"
                :label="ele.name"
                :value="ele.id"
              >
              </el-option>
            </el-select>
          </template>
          <template v-else>
            <el-select
              size="small"
              style="width: 100%"
              v-model="departmentForm.department"
              clearable
              multiple
              filterable
              placeholder="请选择部门"
            >
              <el-option
                v-for="ele in departmentList"
                :key="ele.value"
                :label="ele.label"
                :value="ele.value"
              >
              </el-option>
            </el-select>
          </template>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="closeDepartment"
          >取 消</el-button
        >
        <el-button
          size="mini"
          type="primary"
          @click="submitDepartForm"
          :loading="btnLoading"
          >确 定</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import mrzzapi from "@/api/mrzzapi_z";
// import XtTable from "_c/XtTable/index";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";
import { UserRole, RoleRange } from "@/utils/formatterConfig";
export default {
  props: {},
  data() {
    return {
      total: 0,
      RoleRange,
      roleForm: {},
      routeParams: {},
      departmentForm: {
        department:[]
      },
      routeData: { name: "storeManage_roleManage_memberList" },
      btnLoading: false,
      roleDialog: false,
      departmentDialog: false,
      datas: [],
      roleRules: {
        shoppingGuide: [{ required: true, message: "请选择角色" }],
      },
      departmentRules: {
        department: [{ required: true, message: "请选择部门" }],
      },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      storeList: [], //门店列表
      departmentList: [],
      selectLoading: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "用户昵称",
          key: "nickName",
          minWidth: 180,
          align: "center",
        },
        {
          title: "openid",
          key: "openid",
          minWidth: 200,
          align: "center",
        },
        {
          title: "手机号",
          key: "phone",
          width: 130,
          searchable: true,
          align: "center",
        },
        {
          title: "绑定部门",
          key: "departmentName",
          minWidth: 180,
          align: "center",
        },
        {
          title: "用户身份",
          key: "shoppingGuide",
          width: 150,
          align: "center",
          formatter: function (row) {
            return row.shoppingGuide ? UserRole[row.shoppingGuide] : "暂无";
          },
        },
        {
          title: "门店会员数据",
          key: "handleBtn",
          width: 110,
          align: "center",
          render: (h, params) => {
            return (
              <el-switch
                v-model={params.row.storeAuthority}
                active-color="#45afdd"
                active-value="1"
                inactive-value="2"
                onChange={(e) => {
                  this.changeSwitch(params.row.id, "storeAuthority", e);
                }}
              />
            );
          },
        },
        {
          title: "中台活动数据",
          key: "handleBtn",
          width: 110,
          align: "center",
          render: (h, params) => {
            return (
              <el-switch
                v-model={params.row.middleGroundAuthority}
                active-color="#45afdd"
                active-value="1"
                inactive-value="2"
                onChange={(e) => {
                  this.changeSwitch(params.row.id, "middleGroundAuthority", e);
                }}
              />
            );
          },
        },
        {
          title: "日常销售数据",
          key: "handleBtn",
          width: 110,
          align: "center",
          render: (h, params) => {
            return (
              <el-switch
                v-model={params.row.dailySales}
                active-color="#45afdd"
                active-value="1"
                inactive-value="2"
                onChange={(e) => {
                  this.changeSwitch(params.row.id, "dailySales", e);
                }}
              />
            );
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 150,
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
                    this.$confirm(`确定移出该用户?`, "提示", {
                      confirmButtonText: "确定",
                      cancelButtonText: "取消",
                      type: "warning",
                    }).then(() => {
                      this.delRole({
                        id: params.row.id,
                        shoppingGuide: "2",
                      });
                    });
                  },
                },
              },
              "移除"
            );
            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.roleForm.id = params.row.id;
                    this.roleDialog = true;
                  },
                },
              },
              "更改"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.departmentForm.openid = params.row.openid;
                    this.departmentForm.phone = params.row.phone;
                    this.departmentForm.roleLevel = params.row.shoppingGuide;
                    this.departmentForm.departmentLevel = this.routeParams.dataAuthority;
                    this.departmentForm.departmentLevelValue = this.routeParams.dataValue;
                    this.departmentDialog = true;
                  },
                },
              },
              "绑定部门"
            );
            btns = [btn1, btn2, btn3];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {
    let type = this.$route.query.dataValue;
    this.routeParams = this.$route.query;
    if (type != 9) {
      this.getOtherList(type);
    }
  },
  mounted() {},
  watch: {},
  methods: {
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.shoppingGuide = this.routeParams.shoppingGuide;
        this.pageOpitons.virtualUser = '0';
        this.getDatas();
      }
    },
    //开关切换
    changeSwitch(id, field, val) {
      let obj = {
        id,
        [field]: val,
      };
      subapi._w.storeManage
        .setStoreOrMiddleGroundOrDailySales(obj)
        .then((res) => {
          if (res.err === 0) {
            this.$message.success("更新成功!");
            this.getDatas();
          } else {
            this.$message.error("更新失败!");
          }
        });
    },
    //分页获取角色人员列表（已迁移到 PHP 后端 fans_manage/getPageList）
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      // 构建 PHP 端 snake_case 参数
      const params = {
        currpage: this.pageOpitons.currpage,
        pagesize: this.pageOpitons.pagesize,
        virtual_user: 0, // 0为真实用户
      }
      // 搜索条件：phone 保持不变
      if (this.pageOpitons.phone) {
        params.phone = this.pageOpitons.phone
      }
      // 角色筛选
      if (this.pageOpitons.shoppingGuide) {
        params.shopping_guide = this.pageOpitons.shoppingGuide
      }
      mrzzapi._z.userManage.getUserPageList(params).then((res) => {
        if (res.err === 0) {
          this.total = res.data.total;
          this.datas = res.data.list;
        }
      }).catch(() => {
        this.$message.error('获取人员列表失败')
      }).finally(() => {
        this.$store.commit("user/SET_TABLELOADING", false);
      });
    },
    //移出角色
    delRole(obj) {
      subapi._w.userManage.setFansRole(obj).then((res) => {
        if (res.err === 0) {
          this.getDatas();
          this.$message.success(res.msg);
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    //获取门店范围列表
    getOtherList(e) {
      subapi._w.storeManage.getOtherList({ type: e }).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.sortName,
              value: ele.id,
            });
          });
          this.departmentList = arr;
        }
      });
    },
    remoteMethod(name) {
      if (name != "") {
        this.getStoreList(name);
      } else {
        this.storeList = [];
      }
    },
    // 获取所有门店
    getStoreList(name, storeIds = "") {
      this.selectLoading = true;
      subapi._w.activityManage
        .getStoreList({ currpage: 1, name, storeIds, pagesize: 500 })
        .then((res) => {
          if (res.err === 0) {
            this.storeList = res.data.list;
            this.selectLoading = false;
          }
        });
    },
    closeDepartment(){
      this.$refs.departmentRef.resetFields();
      this.departmentDialog = false;
    },
    submitDepartForm() {
      this.$refs.departmentRef.validate((valid) => {
        if (valid) {
          this.btnLoading = true;
          let obj = JSON.parse(JSON.stringify(this.departmentForm));
          obj.department = obj.department.join();
          subapi._w.storeManage.fansDataAuthority(obj).then((res) => {
            if (res.err === 0) {
              this.departmentDialog = false;
              this.$refs.departmentRef.resetFields();
              this.getDatas();
              this.$message.success(res.msg);
            } else {
              this.$message.error(res.msg);
            }
            this.btnLoading = false;
            this.departmentDialog = false;
          });
        } else {
          this.btnLoading = false;
          this.$message.error("请正确填写表单项");
        }
      });
    },
    //更新角色提交
    submitRoleForm() {
      this.$refs.roleFormRef.validate((valid) => {
        if (valid) {
          this.btnLoading = true;
          subapi._w.userManage.setFansRole(this.roleForm).then((res) => {
            if (res.err === 0) {
              this.roleDialog = false;
              this.$refs.roleFormRef.resetFields();
              this.getDatas();
              this.$message.success(res.msg);
            } else {
              this.$message.error(res.msg);
            }
            this.btnLoading = false;
          });
        } else {
          this.btnLoading = false;
          this.$message.error("请正确填写表单项");
        }
      });
    },
    formatDateTime,
  },
  components: {
    // XtTable,
    XtTablePage,
  },
};
</script>
<style lang="scss" scoped>
.publishRecord_main {
  padding: 14px 14px 0;
}
</style>