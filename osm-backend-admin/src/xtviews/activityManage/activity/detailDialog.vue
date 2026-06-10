<template>
  <div class="addManuscript_main">
    <!-- draw弹窗 -->
    <el-drawer
      :visible.sync="drawerDialog"
      :direction="drawDialogOptions.direction"
      :width="drawDialogOptions.width"
      :title="drawDialogOptions.title"
      :wrapperClosable="false"
      :destroy-on-close="true"
      @close="clearForm"
      custom-class="draw_dialog"
      :modal="drawDialogOptions.modal ? drawDialogOptions.modal : true"
    > 
      <el-form
        :label-position="drawDialogOptions.labelPosition"
        :model="form"
        :rules="drawDialogOptions.fieldRules"
        :validate-on-rule-change="false"
        ref="submitForm"
        class="submitForm"
        v-loading="formLoading"
      > 
        <el-row :gutter="20">
          <el-col
            :span="item.span ? item.span : 24"
            v-for="item in drawDialogOptions.fieldList"
            :key="item.key"
            style="margin-bottom: 10px"
          >
            <el-form-item
              :label="item.title + ' :'"
              label-width="190px"
              :prop="item.key"
              v-show="item.fieldType != 'hidden'"
            >
              <!-- 输入框 -->
              <template v-if="item.fieldType === 'input'">
                <el-input
                  v-if="!isShowFooter"
                  v-model="form[item.key]"
                  :placeholder="'请输入' + item.title"
                  size="small"
                ></el-input>
                <div class="disableInput" v-else>{{ form[item.key] }}</div>
              </template>
              <!-- 输入框 -->
              <template v-if="item.fieldType === 'inputNum'">
                <el-input-number
                  v-if="!isShowFooter"
                  v-model="form[item.key]"
                  :min="0"
                  :placeholder="'请输入' + item.title"
                  size="small"
                ></el-input-number>
                <div class="disableInput" v-else>{{ form[item.key] }}</div>
              </template>
              <!-- 文本域 -->
              <template v-if="item.fieldType === 'textarea'">
                <el-input
                  type="textarea"
                  :rows="3"
                  :placeholder="'请输入' + item.title"
                  v-model="form[item.key]"
                  size="small"
                ></el-input>
              </template>
              <!-- 下拉选择 -->
              <template v-if="item.fieldType === 'select'">
                <el-select
                  v-model="form[item.key]"
                  :placeholder="'请选择' + item.title"
                  size="small"
                  clearable
                  filterable
                  :disabled="isShowFooter"
                  :multiple="item.selectOptions.multiple"
                  style="width: 100%"
                >
                  <el-option
                    v-for="ele in item.selectOptions.list"
                    :key="ele.value"
                    :label="ele.label"
                    :value="ele.value"
                  ></el-option>
                </el-select>
              </template>
              <!-- 单选 -->
              <template v-if="item.fieldType === 'radio'">
                <el-radio-group
                  v-model="form[item.key]"
                  :disabled="isShowFooter"
                >
                  <el-radio
                    v-for="ele in item.radioOptions"
                    :key="ele.label"
                    :label="ele.label"
                    >{{ ele.name }}</el-radio
                  >
                </el-radio-group>
              </template>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div class="demo_drawer__footer" v-if="!isShowFooter">
        <el-button size="small" @click="drawerDialog = false">取 消</el-button>
        <el-button
          size="small"
          type="primary"
          :loading="loading"
          @click="submitForm"
        >
          {{ loading ? "提交中 ..." : "提 交" }}
        </el-button>
      </div>
      <div class="demo_drawer__footer" v-else>
        <el-button size="small" @click="drawerDialog = false">关闭</el-button>
      </div>
    </el-drawer>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import { isJsonObj } from "@/utils/utils";

export default {
  name: "DetailDialog",
  props: {
    // 弹窗配置
    drawDialogOptions: {
      type: Object,
      default: () => {},
    },
    // 是否展示底部提交栏(编辑/查看)
    isShowFooter: {
      type: Boolean,
      default: () => false,
    },
  },
  data() {
    return {
      drawerDialog: false,
      loading: false,
      form: {},
      formLoading:false,
    };
  },
  computed: {},
  created() {
  },
  methods: {
    openDialog(val) {
      if (val && val.id) {
        this.form.id = val.id;
        this.getDetail(val.id);
      }else if(val && val.userId){
        this.form.userId = val.userId;
        this.form.userType = val.userType;
        this.drawerDialog = true;
      }
    },
    submitForm() {
      let obj = JSON.parse(JSON.stringify(this.form));
      // 校验表单内容
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          let fun = "";
          this.loading = true;
          if (this.form.id && this.drawDialogOptions.updateFun) {
            // 更新
            fun = this.drawDialogOptions.updateFun;
          } else {
            // 新增/编辑
            fun = this.drawDialogOptions.submitFun;
          }
          subapi._w[this.drawDialogOptions.menuApi][fun](obj).then((res) => {
            if (res.err === 0) {
              this.$emit("on-success");
              this.loading = false;
              this.drawerDialog = false;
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
    getDetail(id) {
      this.drawerDialog = true;
      this.formLoading = true;
      subapi._w[this.drawDialogOptions.menuApi]
        [this.drawDialogOptions.detailFun]({ id })
        .then((res) => {
          if (res.err === 0) {
            this.formLoading = false;
            this.form = res.data;
          }else{
            this.$message.error(res.msg)
            this.formLoading = false;
          }
        });
    },
    clearForm() {
      for (let item of this.drawDialogOptions.fieldList) {
        this.form[item.key] = ""
      }
      this.$refs.submitForm.resetFields();
    },
    isJsonObj,
  },
  components: {
  },
};
</script>

