<template>
  <div class="material_page xt_pages">
    <el-card v-loading="cardLoading">
      <div class="form_box_center">
        <el-form
          ref="ruleForm"
          :model="ruleForm"
          :rules="rules"
          label-width="130px"
          class="demo-ruleForm"
          label-position="top"
        >
          <div class="title">权限配置</div>
          <div class="auth_list">
            <el-row>
              <el-col :span="6" class="authTitle">一级权限</el-col>
              <el-col :span="18" class="authTitle">二级权限</el-col>
            </el-row>
            <el-row v-for="item in treeData" :key="item.index">
              <el-col class="font_16" :span="6">
                <el-checkbox
                  :indeterminate="item.isIndeterminate"
                  @change="handleCheckAllChange(item)"
                  v-model="item.checked"
                  >{{ item.name }}</el-checkbox
                >
              </el-col>
              <el-col :span="18">
                <!-- <div class="auth_list_title">功能权限</div> -->
                <div style="display: flex;flex-wrap: wrap;">
                  <div
                    v-for="itemLi in item.children"
                    :key="itemLi.index"
                    class="auth_li_list"
                  >
                    <el-checkbox
                      :indeterminate="itemLi.isIndeterminate"
                      @change="handleCheckAllChange(itemLi)"
                      v-model="itemLi.checked"
                      >{{ itemLi.name }}</el-checkbox
                    >
                  </div>
                </div>
              </el-col>
              <!-- <el-col :span="10">
                <div class="auth_list_title">操作权限</div>
                <div
                  v-for="itemLi in item.children"
                  :key="itemLi.index"
                  class="auth_li_list"
                >
                  <el-checkbox
                    :indeterminate="itemLiLi.isIndeterminate"
                    @change="handleCheckAllChange(itemLiLi)"
                    v-for="itemLiLi in itemLi.children"
                    :key="itemLiLi.index"
                    v-model="itemLiLi.checked"
                    >{{ itemLiLi.name }}</el-checkbox
                  >
                </div>
              </el-col> -->
            </el-row>
          </div>
          <el-form-item label="角色" prop="name">
            <el-input
              v-model="ruleForm.name"
              placeholder="请输入角色名称"
              size="small"
            ></el-input>
          </el-form-item>
          <el-form-item label="启用状态" prop="enabled">
            <el-radio-group v-model="ruleForm.enabled">
              <el-radio :label="1"> 是 </el-radio>
              <el-radio :label="2"> 否 </el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
        <div style="text-align: right">
          <el-button size="small" @click="cancel">取消</el-button>
          <el-button
            size="small"
            type="primary"
            :loading="loading"
            @click="submitForm('ruleForm')"
          >
            {{ loading ? "提交中 ..." : "提 交" }}
          </el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import { openPage } from "@/utils/utils.js";
export default {
  components: {},
  data() {
    return {
      id: "",
      ruleForm: {
        name: "",
        enabled: undefined,
      },
      rules: {
        name: [{ required: true, message: "请输入角色名", trigger: "blur" }],
        enabled: [
          { required: true, message: "请选择启用状态", trigger: "change" },
        ],
      },
      objectList: [],
      authList: [],
      roleList: [],
      checkedList: [],
      treeData: [],
      cardLoading: false,
      loading: false,
    };
  },
  computed: {},
  mounted() {
    const vm = this;
    vm.id = vm.$route.params.id;
    vm.init();
  },
  methods: {
    init() {
      const vm = this;
      vm.getauthList();
    },
    cancel() {
      this.$router.go(-1); //返回上一层
    },
    submitForm(formName) {
      let vm = this;
      vm.$refs[formName].validate((valid) => {
        if (valid) {
          let vars = {};
          for (let s in vm.ruleForm) {
            vars[s] = vm.ruleForm[s];
          }
          vars.id = vm.id != "s" ? vm.id : "";
          var treedata = { id: "0", children: this.treeData };
          var menuIdList = [];
          if (treedata.children.length > 0) {
            for (let i in treedata.children) {
              if (
                treedata.children[i].checked == true ||
                treedata.children[i].isIndeterminate == true
              ) {
                menuIdList.push(treedata.children[i].id);
              }
              if (treedata.children[i].children.length > 0) {
                for (let j in treedata.children[i].children) {
                  if (
                    treedata.children[i].children[j].checked == true ||
                    treedata.children[i].children[j].isIndeterminate == true
                  ) {
                    menuIdList.push(treedata.children[i].children[j].id);
                  }
                  if (treedata.children[i].children[j].children.length > 0) {
                    for (let k in treedata.children[i].children[j].children) {
                      if (
                        treedata.children[i].children[j].children[k].checked ==
                          true ||
                        treedata.children[i].children[j].children[k]
                          .isIndeterminate == true
                      ) {
                        menuIdList.push(
                          treedata.children[i].children[j].children[k].id
                        );
                      }
                    }
                  }
                }
              }
            }
          }
          if (menuIdList.length >= 1) {
            vars.menuIdList = menuIdList;
          } else {
            vars.menuIdList = [];
          }
          if (vars.menuIdList.length < 1) {
            vm.$message.error("请勾选权限");
            return false;
          }
          vm.loading = true;
          subapi._w.settings.addOrUpRole(vars).then((res) => {
            vm.loading = false;
            if (res.err == 0) {
              vm.$message.success(res.msg);
              setTimeout(function () {
                openPage(vm, "settings_roleManagement_index");
              }, 1000);
            } else {
              vm.$message.error(res.msg);
            }
          });
        } else {
          return this.$message.error("请输入必填项!");
        }
      });
    },
    getauthList() {
      let vm = this;
      vm.cardLoading = true;
      subapi._w.settings.getMenuTree().then((res) => {
        vm.cardLoading = false;
        if (res.err == 0) {
          vm.treeData = res.data[0].children;
          if (vm.id != "s") {
            vm.getRoleTreeChecked();
          }
        } else {
          vm.$message.error(res.msg);
        }
      });
    },
    handleCheckAllChange(val) {
      this.checkAll(val);
      this.checkHalf(val);
    },
    checkHalfParents(id, val) {
      this.checkHalf(id);
    },
    // 全选
    checkAll(val) {
      if (val.checked) {
        this.$set(val, "isIndeterminate", false);
        if (val.children && val.children.length > 0) {
          for (let i in val.children) {
            this.$set(val.children[i], "isIndeterminate", false);
            this.$set(val.children[i], "checked", true);
            if (val.children && val.children.length > 0) {
              for (let j in val.children[i].children) {
                this.$set(
                  val.children[i].children[j],
                  "isIndeterminate",
                  false
                );
                this.$set(val.children[i].children[j], "checked", true);
                if (val.children[i].children.length > 0) {
                  for (let k in val.children[i].children[j].children) {
                    this.$set(
                      val.children[i].children[j].children[k],
                      "isIndeterminate",
                      false
                    );
                    this.$set(
                      val.children[i].children[j].children[k],
                      "checked",
                      true
                    );
                    if (val.children[i].children[j].children.length > 0) {
                      for (let l in val.children[i].children[j].children[k]
                        .children) {
                        this.$set(
                          val.children[i].children[j].children[k].children[l],
                          "isIndeterminate",
                          false
                        );
                        this.$set(
                          val.children[i].children[j].children[k].children[l],
                          "checked",
                          true
                        );
                      }
                    }
                  }
                }
              }
            }
          }
        }
      } else {
        this.$set(val, "isIndeterminate", false);
        if (val.children && val.children.length > 0) {
          for (let i in val.children) {
            this.$set(val.children[i], "isIndeterminate", false);
            this.$set(val.children[i], "checked", false);
            if (val.children && val.children.length > 0) {
              for (let j in val.children[i].children) {
                this.$set(
                  val.children[i].children[j],
                  "isIndeterminate",
                  false
                );
                this.$set(val.children[i].children[j], "checked", false);
                if (val.children[i].children.length > 0) {
                  for (let k in val.children[i].children[j].children) {
                    this.$set(
                      val.children[i].children[j].children[k],
                      "isIndeterminate",
                      false
                    );
                    this.$set(
                      val.children[i].children[j].children[k],
                      "checked",
                      false
                    );
                    if (val.children[i].children[j].children.length > 0) {
                      for (let l in val.children[i].children[j].children[k]
                        .children) {
                        this.$set(
                          val.children[i].children[j].children[k].children[l],
                          "isIndeterminate",
                          false
                        );
                        this.$set(
                          val.children[i].children[j].children[k].children[l],
                          "checked",
                          false
                        );
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    // 半选
    checkHalf(val) {
      var treedata = this.treeData;
      if (val.parentId != "0") {
        for (let i in treedata) {
          if (treedata[i].id == val.parentId) {
            var valParent = treedata[i];
            var selectedNum = 0;
            var childNum = 0;
            if (valParent.children.length > 0) {
              for (let i in valParent.children) {
                childNum = childNum + 1;
                if (
                  valParent.children[i].checked == true ||
                  valParent.children[i].isIndeterminate == true
                ) {
                  selectedNum = selectedNum + 1;
                }
                if (valParent.children.length > 0) {
                  for (let j in valParent.children[i].children) {
                    childNum = childNum + 1;
                    if (
                      valParent.children[i].checked == true ||
                      valParent.children[i].checked == true
                    ) {
                      selectedNum = selectedNum + 1;
                    }
                  }
                }
              }
            }
            if (selectedNum == 0) {
              this.$set(valParent, "isIndeterminate", false);
              this.$set(valParent, "checked", false);
            } else if (selectedNum == childNum) {
              this.$set(valParent, "isIndeterminate", false);
              this.$set(valParent, "checked", true);
            } else {
              this.$set(valParent, "checked", false);
              this.$set(valParent, "isIndeterminate", true);
            }
          } else {
            for (let j in treedata[i].children) {
              if (treedata[i].children[j].id == val.parentId) {
                var valParent = treedata[i].children[j];
                var selectedNum = 0;
                var childNum = 0;
                if (valParent.children.length > 0) {
                  for (let i in valParent.children) {
                    childNum = childNum + 1;
                    if (
                      valParent.children[i].checked == true ||
                      valParent.children[i].isIndeterminate == true
                    ) {
                      selectedNum = selectedNum + 1;
                    }
                    if (valParent.children.length > 0) {
                      for (let j in valParent.children[i].children) {
                        childNum = childNum + 1;
                        if (
                          valParent.children[i].checked == true ||
                          valParent.children[i].isIndeterminate == true
                        ) {
                          selectedNum = selectedNum + 1;
                        }
                      }
                    }
                  }
                }
                if (selectedNum == 0) {
                  this.$set(valParent, "isIndeterminate", false);
                  this.$set(valParent, "checked", false);
                } else if (selectedNum == childNum) {
                  this.$set(valParent, "isIndeterminate", false);
                  this.$set(valParent, "checked", true);
                } else {
                  this.$set(valParent, "checked", false);
                  this.$set(valParent, "isIndeterminate", true);
                }
                this.checkHalf(valParent);
              }
            }
          }
        }
      }
    },
    getRoleTreeChecked() {
      let vm = this;
      var vars = { roleId: vm.id };
      subapi._w.settings.getMenuTreeSelectedByRole(vars).then((res) => {
        if (res.err == 0) {
          if (res.data) {
            var arr = res.data.menuIds ? res.data.menuIds.split(",") : [];
            vm.ruleForm.name = res.data.role.name;
            vm.ruleForm.enabled = res.data.role.enabled;
            vm.setCheckedKeys(arr);
          }
        } else {
          vm.$message.error(res.msg);
        }
      });
    },
    setCheckedKeys(arr) {
      var treedata = this.treeData;
      for (let j in arr) {
        for (let i in treedata) {
          if (treedata[i].id == arr[j]) {
            this.$set(treedata[i], "checked", true);
            this.checkHalf(treedata[i]);
          }
          if (treedata[i].children.length > 0) {
            for (let k in treedata[i].children) {
              if (treedata[i].children[k].id == arr[j]) {
                this.$set(treedata[i].children[k], "checked", true);
                this.checkHalf(treedata[i].children[k]);
              }
              if (
                treedata[i].children[k].children &&
                treedata[i].children[k].children.length > 0
              ) {
                for (let l in treedata[i].children[k].children) {
                  if (treedata[i].children[k].children[l].id == arr[j]) {
                    this.$set(
                      treedata[i].children[k].children[l],
                      "checked",
                      true
                    );
                    this.checkHalf(treedata[i].children[k].children[l]);
                  }
                }
              }
            }
          }
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.form_box_center {
  width: 100%;
}
::v-deep .el-form-item {
  width: 500px;
}
.material_page {
  padding: 16px;
  .tabs {
    margin-bottom: 10px;
  }
}
.time_date {
  margin-left: 15px;
}
.authTitle {
  opacity: 0.85;
  font-size: 20px;
  margin-bottom: 10px;
}
.check_box {
  position: relative;
  float: left;
  width: 163px;
  height: 79px;
  border-width: 1px;
  border-style: solid;
  font-size: 14px;
  color: #555555;
  margin-right: 15px;
  margin-bottom: 20px;
  border-color: rgba(215, 215, 215, 1);
}
.check_box_title {
  margin-top: 10px;
  line-height: normal;
  margin-left: 25px;
  text-align: center;
  max-width: 100px;
  overflow: hidden; /*超出部分隐藏*/
  white-space: nowrap; /*不换行*/
  text-overflow: ellipsis; /*超出部分文字以...显示*/
}
.check_box_img {
  margin-left: 25px;
  text-align: center;
  margin-top: 10px;
}
.check_box_img img {
  width: 24px;
  height: 24px;
  border-radius: 50%;
}
::v-deep .el-col {
  min-height: 1px;
}
::v-deep .el-row {
  padding: 20px;
  padding-bottom: 0;
  border-bottom: 1px solid #ddd;
}
.auth_li_list {
  width: 140px;
  margin-bottom: 20px;
}
.auth_list {
  margin-bottom: 30px;
}
.auth_list_title {
  margin-bottom: 10px;
  color: #aaaaaa;
}
::v-deep .el-checkbox {
  margin-bottom: 5px;
}
::v-deep .el-checkbox__label {
  font-size: 13px;
}
::v-deep .font_16 .el-checkbox__label {
  font-size: 16px;
}
</style>
