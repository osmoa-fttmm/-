<template>
  <div class="goods_main">
    <div class="title">省份角色与代理商关联配置</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消编辑，返回关联清单</el-button>
        <!-- <el-button type="primary" size="small" :loading="loading" @click="submitForm">{{ loading ? "提交中 ..." :
                      "保 存" }}</el-button> -->
      </div>
      <el-form ref="submitForm" :model="form" label-width="300px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
        <el-row>
          <el-col :span="24">
            <el-form-item label="请选择角色" required>
              <el-cascader @change="handleChange" class="form_input" filterable v-model="form.roleIdArray" :options="d5RoleList"></el-cascader>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="form.isAllow == 1">
            <el-form-item label="关联代理商" prop="sub_sort_id">
              <el-col :span="8">
                <el-select filterable size="small" class="w100" clearable v-model="form.sub_sort_id" required>
                  <el-option v-for="ele in sortList" :key="ele.id" :label="ele.sortName" :value="ele.id">
                  </el-option>
                </el-select>
              </el-col>
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item label="是否启用" prop="enable">
              <el-radio-group v-model="form.enable">
                <el-radio :label="1">启用</el-radio>
                <el-radio :label="2">不启用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="footer">
          <el-button type="success" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">{{
                        loading ? "提交中 ..." :
                        "确 认 保 存" }}</el-button>
        </div>
      </el-form>

    </div>
    <TemDialog ref="temDialogRef" />
    <CourseDialog ref="courseDialogRef" />
  </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import xEditor from "@/xtcomponents/xtComps/xEditor";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";
import CourseDialog from "@/xtcomponents/DrawDialog/courseDialog.vue";
export default {
  props: {
    actParams: {
      type: Object,
      default: {},
    },
  },
  data() {
    return {
      form: {
        id: "",
        roleIdArray: [],
        phone: "",
        roleId: "",
        name: "",
        sort_id: "",
        sub_sort_id: "",
        enable: 1,
        user_storerole_id: "",
      },
      loading: false,
      isFooter: false,
      boxLoading: false,
      d5RoleList: [],
      beforeD5RoleList: [],
      sortList: [],
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {
        enable: [
          { required: true, message: "请选择是否启用", trigger: "change" },
        ],
        sub_sort_id: [
          { required: true, message: "请选择关联代理商", trigger: "change" },
        ],
      };
    },
  },
  created() {
    this.init();
  },
  watch: {},
  methods: {
    init() {
      if (this.actParams.id !== "s") {
              this.form.id = this.actParams.id;
              this.getUserStoreroleAgentDetail();
          }
      this.getUerStoreroleDSelectList();
    },

    getUserStoreroleAgentDetail() {
      let odate = {
        id: this.form.id,
      };
      subapi._w.storeManage.getUserStoreroleAgentDetail(odate).then((res) => {
        if (res.err === 0) {
          this.form.name = res.data.name;
          this.form.phone = res.data.phone;
          this.form.roleId = res.data.roleId;
          this.form.sort_id = res.data.sortId;
          this.form.sub_sort_id = res.data.subSortId;
          this.form.enable = res.data.enable ? parseInt(res.data.enable) : 2;
          this.form.isAllow = 1;
          this.form.roleIdArray = [res.data.roleId, res.data.userStoreroleId];
          this.form.user_storerole_id = res.data.userStoreroleId;
          this.getSelectListEntity();

        }
        console.log(this.form);
      });
    },

    // 格式化角色名称
    formatRoleName(id) {
      if (id == "D1") {
        return "百货-区域培训经理";
      } else if (id == "D2") {
        return "百货-省区经理";
      } else if (id == "D3") {
        return "CS-区域培训经理";
      } else if (id == "D4") {
        return "CS-省区经理";
      } else if (id == "D5") {
        return "CS-代理商品牌经理";
      } else {
        return "";
      }
    },

    
  // 获取满足需求的角色清单
  getUerStoreroleDSelectList() {
    subapi._w.storeManage.getUerStoreroleDSelectList({}).then((res) => {
      if (res.err === 0) {
        let roleList = res.data.list;
        this.beforeD5RoleList = roleList;
        roleList.forEach((ele) => {
          let roleName = this.formatRoleName(ele.roleId);
          if (ele.enable == "1") {
            if (roleName) {
              // 检查this.d5RoleList中是否已经存在这个value
              // 存在的话,就在这个value的children中push这个ele
              if (this.d5RoleList.length > 0) {
                let flag = false;
                this.d5RoleList.forEach((item) => {
                  if (item.value == ele.roleId) {
                    flag = true;
                    item.children.push({
                      value: ele.id,
                      label: ele.name + " - " + ele.phone,
                    });
                  }
                });
                if (!flag) {
                  this.d5RoleList.push({
                    value: ele.roleId,
                    label: roleName,
                    children: [
                      {
                        value: ele.id,
                        label: ele.name + " - " + ele.phone,
                      },
                    ],
                  });
                }
              } else {
                this.d5RoleList.push({
                  value: ele.roleId,
                  label: roleName,
                  children: [
                    {
                      value: ele.id,
                      label: ele.name + " - " + ele.phone,
                    },
                  ],
                });
              }

              // 不存在的话,就push一个新的对象
            }
          }
        });
        this.d5RoleList = this.formatD5RoleList(this.d5RoleList);
      }
    });
  },

    formatD5RoleList(list) {
      // 每一个children的排序按照label的首字母排序
      list.forEach((ele) => {
        ele.children.sort((a, b) => {
          return a.label.localeCompare(b.label);
        });
      });
      // 整个list的排序按照label的首字母排序
      list.sort((a, b) => {
        return a.label.localeCompare(b.label);
      });
      return list;
    },

    //获取可选组织架构列表
    getSelectListEntity() {
      let odate = {
        parentId: this.form.sort_id,
      };
      subapi._w.storeManage.getSelectListEntity(odate).then((res) => {
        if (res.err === 0) {
          this.sortList = res.data.list;
          // 如果ele.delFlag != 0,就删除这个ele
          this.sortList.forEach((ele, index) => {
            if (ele.delFlag != 0) {
              this.sortList.splice(index, 1);
            }
          });
        }
      });
    },

    handleChange(value) {
      let id = value[value.length - 1];
      let roleId = value[0];
      // 从this.sortList中找到这个sort_id对应的name、phone、sortId
      this.beforeD5RoleList.forEach((ele) => {
        if (ele.id == id) {

          this.form.phone = ele.phone;
          this.form.sort_id = ele.sortId;
          this.form.roleId = roleId;
          this.form.name = ele.name;
          this.form.isAllow = 1;
          this.form.user_storerole_id = ele.id;
        }
      });
    },

        // 提交表单
        submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
            // 判断sort_id不能为空，提示必须选择一个角色
            if (this.form.sort_id == "") {
              this.$message.error("请选择一个角色");
              return;
            }
            // 判断sub_sort_id不能为空，提示必须选择一个代理商
            if (this.form.isAllow == 1 && this.form.sub_sort_id == "") {
              this.$message.error("请选择一个代理商");
              return;
            }
            let obj = {}
            obj.id = this.form.id;
            obj.enable = this.form.enable;
            obj.name = this.form.name;
            obj.phone = this.form.phone;
            obj.roleId = this.form.roleId;
            obj.sortId = this.form.sort_id;
            obj.subSortId = this.form.sub_sort_id;
            obj.userStoreroleId = this.form.user_storerole_id;
            this.loading = true;

            subapi._w.storeManage.addOrUpUserStoreroleAgent(obj).then((res) => {
              if (res.err === 0) {
                this.$message.success(res.msg);
                this.$emit("closeForm", true);
              } else {
                this.$message.error(res.msg);
              }
              this.loading = false;
            });
        } else {
          this.loading = false;
          this.$message.error("请填写必填项!");
        }
      });
    },

    closeForm() {
      this.$emit("closeForm", true);
    },
  },
  components: {
    xEditor,
    TemDialog,
    CourseDialog,
  },
};
</script>
  
<style scoped lang="scss">
.goods_main {
  padding: 0 28px;

  .title {
    padding: 10px 0;
  }

  .tab_header {
    padding-bottom: 15px;
    margin-bottom: 10px;
    border-bottom: 1px solid #dcdfe6;
  }

  .el-form-item {
    margin-bottom: 10px;
  }

  .container {
    padding: 20px 30px 0;
    background-color: #fff;
    height: calc(100vh - 130px);
    position: relative;

    .form_input {
      width: 60%;
    }

    .head {
      text-align: left;
      padding-right: 30px;
      margin-top: 20px;
      width: 100%;
      height: 80px;
      line-height: 64px;
      border-top: 1px solid #dcdfe6;
    }

    .footer {
      text-align: right;
      padding-right: 30px;
      margin-top: 20px;
      width: 100%;
      height: 80px;
      line-height: 64px;
      border-top: 1px solid #dcdfe6;
    }

    ::v-deep .imgDialog {
      .el-dialog__header {
        background-color: #fff !important;
      }
    }
  }
}
</style>
  