<template>
    <div class="goods_main">
      <div class="title">头衔配置</div>
      <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
        <div class="head">
          <el-button plain size="medium " @click="closeForm" icon="el-icon-back" type="primary">返回头衔列表</el-button>
        </div>
        <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
          <el-row>
            <el-col :span="13">
              <el-form-item label="名称" prop="title">
                <el-input disabled size="small" v-model="form.title" class="form_input" placeholder="请输入头衔名称">
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="请上传封面图" required>
                <UpAvatar :action="action" @input="upAvatarSuccess($event)" :value="form.titleImage" />
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="头衔类型" prop="titleType">
                <el-input disabled size="small" v-model="form.titleType" class="form_input" placeholder="请输入头衔名称">
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="是否关联课程分类" prop="source">
                <el-radio-group disabled v-model="form.source">
                  <el-radio :label="1">是</el-radio>
                  <el-radio :label="2">否</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if="form.source == 1">
              <el-form-item  label="课程分类" required>
                <el-col :span="8">
                  <el-select disabled size="small" class="w100" clearable v-model="form.dataId" placeholder="请选择指定课程分类">
                    <el-option v-for="ele in courseClassificationList" :key="ele.id" :label="ele.name" :value="ele.id">
                    </el-option>
                  </el-select>
                </el-col>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item  label="规则" prop="pointArray">
                <el-cascader disabled style="width: 600px" v-model="form.pointArray" :options="ruleList" @change="handleChangeRule($event)"></el-cascader>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="备注" prop="remark">
                <el-input disabled type="textarea" :rows="2" size="small" v-model="form.remark" class="form_input" placeholder="请输入备注">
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
  import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
  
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
          id: "", // 头衔id
          title: "", // 头衔名称
          remark: "", // 备注
          titleImage: "", // 头衔图片
          titleType: "", // 头衔类型
          rule: "", // 规则
          point: "", // 作用点
          pointArray: [], // 作用点数组
          source: 1, // 是否关联课程分类
          dataId: "", // 关联分类id
        },
        action: "",
        loading: false,
        boxLoading: false,
        ruleList: [], // 规则选择列表
        courseClassificationList: [], // 分类列表
      };
    },
    computed: {
      //表单校验规则
      formRules() {
        return {
          title: [{ required: true, message: "请输入头衔名称" }],
          titleImage: [{ required: true, message: "请上传头衔图片" }],
          titleType: [{ required: true, message: "请输入头衔类型" }],
          pointArray: [{ required: true, message: "请选择规则" }],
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
          // 获取头衔详情
          this.getDetail();
        }
        // 设置上传图片地址
        this.action = this.$baseUrl + "core/sys/upload";
        // 获取规则选择列表
        this.getRuleList();
        // 获取分类列表
        this.getCourseClassificationSelectList();
      },
  
      // 获取分类列表
      getCourseClassificationSelectList() {
        subapi._w.trainManage
          .getCourseClassificationSelectList({})
          .then((res) => {
            console.log(res);
            if (res.err === 0) {
              let arr = [];
              let rs = res.data;
              rs.forEach((ele) => {
                arr.push({
                  name: ele.title,
                  id: ele.id,
                });
              });
              this.courseClassificationList = arr;
            }
          });
      },
  
      // 获取头衔详情
      getDetail() {
        this.boxLoading = true;
        subapi._w.trainManage.getTitleDetail({ id: this.form.id }).then((res) => {
          if (res.err === 0) {
            let rs = res.data;
            this.form.title = rs.title;
            this.form.remark = rs.remark;
            this.form.titleImage = rs.titleImage;
            this.form.titleType = rs.titleType;
            this.form.rule = rs.rule;
            this.form.point = rs.point;
            this.form.pointArray = [rs.point, rs.rule];
            this.form.source = rs.source && rs.source == "1" ? 1 : 2;
            if (rs.source && rs.source == "1") {
              this.form.dataId = rs.dataId;
            }
            console.log(this.form.pointArray);
            this.boxLoading = false;
          }
        });
      },
  
      // 规则变更
      handleChangeRule(e) {
        console.log(e);
        this.point = this.ruleList.find((item) => item.value == e[0]).value;
        this.rule = this.ruleList
          .find((item) => item.value == e[0])
          .children.find((ele) => ele.value == e[1]).value;
      },
  
      // 上传头衔图片成功回调
      upAvatarSuccess(e) {
        this.form.titleImage = e;
      },
  
      // 提交表单
      submitForm() {
        this.$refs.submitForm.validate((valid) => {
          if (valid) {
            let obj = {};
            obj.id = this.form.id;
            obj.title = this.form.title;
            obj.remark = this.form.remark;
            obj.titleImage = this.form.titleImage;
            obj.titleType = this.form.titleType;
            obj.rule = this.rule;
            obj.point = this.point;
            if (this.form.source == 1) {
              obj.dataId = this.form.dataId;
              obj.source = "1";
            }else{
              obj.source = "2";
            }
            subapi._w.trainManage.addOrUpTitle(obj).then((res) => {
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
  
      // 获取规则选择列表
      getRuleList() {
        subapi._w.trainManage.getTitleRuleSelectList().then((res) => {
          if (res.err === 0) {
            let options = [];
            let rs = res.data;
            rs.forEach((item) => {
              options.push({
                value: item.code,
                label: item.name,
                children: [],
              });
              item.rule.forEach((ele) => {
                options[options.length - 1].children.push({
                  value: ele.code,
                  label: ele.name,
                });
              });
            });
            this.ruleList = options;
          }
        });
      },
  
      closeForm() {
        this.$emit("closeForm", true);
      },
    },
    components: {
      UpAvatar,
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
        text-align: left;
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
    