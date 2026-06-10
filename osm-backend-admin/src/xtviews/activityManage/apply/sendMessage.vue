<template>
  <div class="addlive_main">
    <el-drawer
      :visible.sync="drawerDialog"
      direction="rtl"
      width="30"
      title="发送消息通知"
      :wrapperClosable="false"
      :destroy-on-close="true"
      :modal="true"
      custom-class="draw_dialog"
      @close="clearForm"
    >
      <el-form
        label-position="top"
        :model="form"
        :rules="fieldRules"
        ref="submitForm"
        class="submitForm"
        v-loading="formLoading"
      >
        <el-form-item label="通知标题" prop="infoName">
          <el-input
            v-model="form.infoName"
            placeholder="请输入通知标题"
            size="small"
          ></el-input>
        </el-form-item>
        <el-form-item label="通知内容" prop="infoContent">
          <el-input
            v-model="form.infoContent"
            type="textarea"
            :rows="6"
            placeholder="请输入通知内容"
            size="small"
          ></el-input>
        </el-form-item>
      </el-form>
      <div class="demo_drawer__footer">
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
    </el-drawer>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
export default {
  name: "DrawDialog",
  props: {
    title: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      drawerDialog: false,
      loading: false,
      form: {
        infoName: "",
        infoContent:'',
        infoSource: "",
        userId:"",
        userType:'10',
      },
      formLoading: false,
      selectLoading: false,
      //校验字段
      fieldRules: {
        infoName: [{ required: true, message: "请输入通知标题" }],
        infoContent: [{ required: true, message: "请输入通知内容" }],
      },
    };
  },
  computed: {},
  created() {
  },
  methods: {
    // 开启弹窗
    openDialog(val) {
      Object.assign(this.form,val);
      this.drawerDialog = true;
    },
    //提交表单
    submitForm() {
      // 校验表单内容
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          subapi._w.activityManage.addInfoActivityApply(this.form).then((res) => {
            this.loading = false;
            if (res.err === 0) {
              this.drawerDialog = false;
              this.$message.success(res.msg);
              this.$emit("on-success");
            } else {
              this.$message.error(res.msg);
            }
          });
        } else {
          this.$message.error("请校验表单内容");
        }
      });
    },
    clearForm() {
      this.form = this.$options.data().form;
      this.$refs.submitForm.resetFields();
    },
  },
  components: {
  },
};
</script>
<style scoped lang="scss">
.addlive_main {
  .submitForm {
    padding-bottom: 70px;
    .disableInput{
      background-color: #eee;
    }
  }
}
</style>
