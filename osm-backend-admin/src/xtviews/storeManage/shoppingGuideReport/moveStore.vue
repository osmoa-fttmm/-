<template>
  <div class="addManuscript_main">
    <!-- 迁移门店 -->
    <div v-if="manuscriptDialog">
      <el-dialog
        :visible.sync="manuscriptDialog"
        width="700px"
        custom-class="dialog moveStoreDialog"
        :destroy-on-close="true"
        :close-on-click-modal="false"
        append-to-body
        show-close
        @close="clearForm"
        title="迁移门店"
      >
        <el-form
          label-position="top"
          :model="form"
          :rules="fieldRules"
          ref="submitForm"
          :validate-on-rule-change="false"
        >
          <el-row :gutter="20" style="padding-bottom: 20px">
            <el-col :span="22">
              <el-form-item label="当前门店名称">
                <div class="disableInput">
                  {{ dialogData.storeName }}
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="22">
              <el-form-item label="当前门店ID">
                <div class="disableInput">
                  {{ dialogData.shopId }}
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="22">
              <el-form-item label="迁移的门店名称" prop="shopId">
                <el-select
                  size="small"
                  v-model="form.shopId"
                  class="form_input"
                  filterable
                  clearable
                  remote
                  reserve-keyword
                  :remote-method="remoteMethod"
                  :loading="selectLoading"
                  placeholder="请输入门店关键字"
                >
                  <el-option
                    v-for="ele in storeList"
                    :key="ele.relationId"
                    :label="ele.name"
                    :value="ele.relationId"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="22">
              <el-form-item label="迁移门店ID">
                <div class="disableInput">
                  {{ form.shopId }}
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <div class="demo-drawer__footer">
          <el-button
            size="small"
            @click="clearForm(), (manuscriptDialog = false)"
            >取 消</el-button
          >
          <el-button
            size="small"
            type="primary"
            :loading="loading"
            @click="submitForm"
          >
            {{ loading ? "提交中 ..." : "确 定" }}
          </el-button>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import subapi from "@/api/subapi";

export default {
  props: {
    dialogData: {
      type: Object,
      default: {},
    },
  },
  data() {
    return {
      type: 6,
      manuscriptDialog: false,
      loading: false,
      form: {
        shopId: "",
      },
      goodsList: [],
      storeOptions: [], //门店总数据
      storeList: [], //门店展示数据
      isClear: false,
      selectLoading:false
    };
  },
  computed: {
    fieldRules() {
      return {
        shopId: [{ required: true, message: "请选择门店", trigger: "change" }],
      };
    },
  },
  created() {},
  methods: {
    // 开启弹窗
    openDialog(val) {
      if (val !== undefined) {
        this.form.id = val;
      }
      this.manuscriptDialog = true;
    },
    //提交表单
    submitForm() {
      let obj = JSON.parse(JSON.stringify(this.form));
      // 校验表单内容
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          subapi._w.storeManage.moveClerkStore(obj).then((res) => {
            if (res.err === 0) {
              this.$emit("on-success");
              this.loading = false;
              this.clearForm();
              this.manuscriptDialog = false;
              this.$message.success(res.msg);
            } else {
              this.loading = false;
              this.$message.error(res.msg);
            }
          });
        } else {
          this.$message.error("请校验表单内容");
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

    clearForm() {
      this.loading = false;
      this.form = this.$options.data().form;
      this.$refs.submitForm.resetFields();
    },
  },
};
</script>

<style scoped lang="scss">
::v-deep .moveStoreDialog{
  height: 470px;
}
.el-form-item {
  margin-bottom: 10px;
  .disableInput {
      width: 100%;
      height: 32px;
      line-height: 32px;
      border: 1px solid #dcdfe6;
      border-radius: 3px;
      padding:0 16px;
      font-size: 12px;
      color: #606266;
      word-wrap: break-word;
    }
}
::v-deep .el-form--label-top .el-form-item__label {
  padding: 0;
}
.form_input {
  width: 100%;
}
</style>
