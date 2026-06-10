<template>
  <div class="goods_main">
    <div class="title">食物配置</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消新增，点此返回</el-button>
      </div>
      <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
        <el-row>
          <el-col :span="13">
            <el-form-item label="食物名称" prop="title">
              <el-input size="small" v-model="form.title" class="form_input" placeholder="请输入食物名称">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="喂养一次提供的经验值" prop="experienceProvide">
              <el-input type="number" size="small" v-model="form.experienceProvide" class="form_input" placeholder="请输入喂养一次提供的经验值">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="类型" required>
              <el-radio-group disabled v-model="form.type">
                <el-radio :label="1">阳光</el-radio>
                <el-radio :label="2">藻类</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="备注" prop="remark">
              <el-input type="textarea" :rows="2" size="small" v-model="form.remark" class="form_input" placeholder="请输入备注">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="footer">
          <el-button type="success" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">
            {{ loading ? "提交中 ..." : "确 认 新 增" }}
          </el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import { formatDateTime } from "@/utils/utils.js";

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
        title: "", // 食物标题
        experienceProvide: 0, //喂养一次提供的经验值
        type: 1, // 类型
      },
      loading: false,
      boxLoading: false,
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {
        title: [{ required: true, message: "请输入食物名称" }],
        experienceProvide: [{ required: true, message: "请输入喂养一次提供的经验值" }],
      };
    },
  },
  created() {
    this.init();
  },
  watch: {},
  methods: {
    init() {
      this.form.type = parseInt(this.actParams.type);
    },
    changeTimeRange(e) {
      this.form.startTime = formatDateTime(e[0]);
      this.form.endTime = formatDateTime(e[1]);
    },
    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {

          let obj = {};
          obj.title = this.form.title;
          obj.experienceProvide = this.form.experienceProvide;
          obj.type = this.form.type;

          this.loading = true;

          subapi._w.clamGame.addOrUpFood(obj).then((res) => {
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
      width: 80%;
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
  }
}
</style>
  