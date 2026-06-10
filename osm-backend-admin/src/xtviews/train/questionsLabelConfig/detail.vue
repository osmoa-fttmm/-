<template>
    <div class="goods_main">
      <div class="title">问题标签配置</div>
      <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
        <div class="head">
          <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">返回问题标签列表</el-button>
        </div>
        <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
          <el-row>
            <el-col :span="13">
              <el-form-item label="问题标签内容" prop="name">
                <el-input disabled size="small" v-model="form.name" class="form_input" placeholder="请输入问题标签名称">
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="备注" prop="remark">
                <el-input disabled type="textarea" :rows="2" size="small" v-model="form.remark" class="form_input" placeholder="">
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </div>
  </template>
  
  <script>
  import subapi from "@/api/subapi";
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
          name: "",
          remark: "",
        },
        loading: false,
        boxLoading: false,
      };
    },
    computed: {
      //表单校验规则
      formRules() {
        return {
          name: [{ required: true, message: "请输入问题标签名称" }],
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
          this.getQuestionLabelDetail();
        }
      },
      /** 获得标签详情 */
      getQuestionLabelDetail() {
        this.boxLoading = true;
        subapi._w.trainManage
          .getQuestionLabelDetail({ id: this.form.id })
          .then((res) => {
              console.log("公告详情");
              console.log(res);
            if (res.err === 0) {
              let rs = res.data;
              this.form.name = rs.name;
              this.form.remark = rs.remark;
              this.boxLoading = false;
            }
          });
      },
      // 提交表单
      submitForm() {
        this.$refs.submitForm.validate((valid) => {
          if (valid) {
            // 当type为2时，需要判断是否选择了课程
            if (this.form.type == 2 && !this.form.courseId) {
              this.$message.error("请选择关联课程");
              return;
            }
  
            let obj = {};
            obj.id = this.form.id;
            obj.name = this.form.name;
            obj.remark = this.form.remark;
            this.loading = true;
  
            subapi._w.trainManage.updateQuestionLabel(obj).then((res) => {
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
    components: {},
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
  
      ::v-deep .imgDialog {
        .el-dialog__header {
          background-color: #fff !important;
        }
      }
    }
  }
  </style>
  