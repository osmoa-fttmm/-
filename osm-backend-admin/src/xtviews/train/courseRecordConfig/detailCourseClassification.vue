<template>
  <div class="goods_main">
    <div class="title">学习记录详情</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button plain size="medium " @click="closeForm" icon="el-icon-back" type="primary">返回学习记录</el-button>
      </div>
      <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
        <el-row>
          <el-col :span="24">
            课程信息
          </el-col>
          <div style="margin-bottom: 10px;display: inline-block;margin-top: 20px;
                  box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px;
                  padding: 10px;
                  width:60%;">
            <el-col :span="13">
              <el-form-item label="课程名称">
                <el-input disabled size="small" v-model="form.trainCourse.title" class="form_input" placeholder="">
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="课程介绍">
                <el-input disabled type="textarea" :rows="4" size="small" v-model="form.trainCourse.info" class="form_input" placeholder="">
                </el-input>
              </el-form-item>
            </el-col>
          </div>
          <el-col :span="24">
            学习记录
          </el-col>
          <div style="margin-bottom: 10px;display: inline-block;margin-top: 20px;
                  box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px;
                  padding: 10px;
                  width:60%;">
            <el-col :span="13">
              <el-form-item label="学习状态">
                <el-radio-group disabled v-model="form.studyStatus">
                  <el-radio :label="0">未学习</el-radio>
                  <el-radio :label="2">学习中</el-radio>
                  <el-radio :label="2">已学习</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="考试状态">
                <el-radio-group disabled v-model="form.examStatus">
                  <el-radio :label="0">未考试</el-radio>
                  <el-radio :label="1">考试中/中途放弃</el-radio>
                  <el-radio :label="2">已通过考试</el-radio>
                  <el-radio :label="3">未通过考试</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="开始学习时间">
                <el-input disabled size="small" v-model="form.createAt" class="form_input" placeholder="">
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="完课时间">
                <el-input disabled size="small" v-model="form.completionTime" class="form_input" placeholder="">
                </el-input>
              </el-form-item>
            </el-col>
          </div>
          <el-col :span="24">
            用户信息
          </el-col>
          <div style="margin-bottom: 10px;display: inline-block;margin-top: 20px;
                  box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px;
                  padding: 10px;
                  width:60%;">
            <el-col :span="13">
              <el-form-item label="姓名" >
                <el-input disabled size="small" v-model="form.name" class="form_input" placeholder="">
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="手机号" >
                <el-input disabled size="small" v-model="form.phone" class="form_input" placeholder="">
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="openid" >
                <el-input disabled size="small" v-model="form.openid" class="form_input" placeholder="">
                </el-input>
              </el-form-item>
            </el-col>
          </div>

        </el-row>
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
        trainCourse:{},
        isHaveCourse: false, 
        studyStatus: '',
        createAt: '',
        examStatus: '',
        completionTime: '',
        name: '',
        phone: '',
        openid: '',
      },
      loading: false,
      boxLoading: false,
      id: "",
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {
        title: [{ required: true, message: "请输入课程分类名称" }],
        empty: [],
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
        this.getStudyHistoryDetail();
      }

    },

    // 获取学习详情
    getStudyHistoryDetail() {
      this.boxLoading = true;
      subapi._w.trainManage
        .getStudyHistoryDetail({ id: this.form.id })
        .then((res) => {
          if (res.err === 0) {
            let rs = res.data;
            if(rs.trainCourse != null){
              this.form.trainCourse = rs.trainCourse;
              this.form.isHaveCourse = true;
            }
            this.form.studyStatus = rs.studyStatus ? parseInt(rs.studyStatus) : '';
            this.form.examStatus = rs.examStatus ? parseInt(rs.examStatus) : '';
            this.form.createAt = this.formatDateTime(rs.createAt);
            this.form.completionTime = this.formatDateTime(rs.completionTime);
            this.form.name = rs.name;
            this.form.phone = rs.phone;
            this.form.openid = rs.openid;
            this.boxLoading = false;
          }
        });
    },

    closeForm() {
      this.form.title = "";
      this.$emit("closeForm", true);
    },
    formatDateTime,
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
  