<template>
  <div class="goods_main">
    <div class="title">课程分类详情</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button plain size="medium " @click="closeForm" icon="el-icon-back" type="primary">返回头衔发放清单</el-button>
      </div>
      <el-row>
        <el-col :span="24">
          <el-descriptions class="margin-top" title="发放概率" :column="2" border>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-s-order"></i>
                发放人姓名：
              </template>
              {{ form.name}}
            </el-descriptions-item>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-postcard"></i>
                发放人手机号：
              </template>
              {{ form.phone}}
            </el-descriptions-item>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-user"></i>
                发放头衔名称：
              </template>
              {{ form.trainTitle.title}}
            </el-descriptions-item>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-user"></i>
                发放时间：
              </template>
              {{  formatDateTime(form.createAt) }}
            </el-descriptions-item>
          </el-descriptions>

        </el-col>
        <el-col :span="24">
          <div style="margin-bottom: 40px;"></div>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-descriptions class="margin-top" title="用户角色信息" :column="2" border>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-s-order"></i>
                姓名：
              </template>
              {{ form.userStorerole.name}}
            </el-descriptions-item>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-postcard"></i>
                手机号：
              </template>
              {{ form.userStorerole.name}}
            </el-descriptions-item>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-user"></i>
                角色名称：
              </template>
              {{ form.userStorerole.roleId}}
            </el-descriptions-item>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-user"></i>
                关联组织架构
              </template>
              {{form.userStorerole.sortId}}
            </el-descriptions-item>
          </el-descriptions>

        </el-col>
        <el-col :span="24">
          <div style="margin-bottom: 40px;"></div>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-descriptions class="margin-top" title="头衔详情" :column="2" border>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-s-order"></i>
                头衔名称：
              </template>
              {{ form.trainTitle.title}}
            </el-descriptions-item>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-postcard"></i>
                头衔类别：
              </template>
              {{ form.trainTitle.source == '1' ? '分类课程完课头衔' : '考试通过头衔'}}
            </el-descriptions-item>
          </el-descriptions>

        </el-col>
        <el-col :span="24">
          <div style="margin-bottom: 40px;"></div>
        </el-col>
      </el-row>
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
      form: {},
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
        this.getTrainFansTitleDetail();
      }
      this.form.title = "";
    },
    formatDateTime,
    // 获取课程详情
    getTrainFansTitleDetail() {
      this.boxLoading = true;
      subapi._w.trainManage
        .getTrainFansTitleDetail({ id: this.form.id })
        .then((res) => {
          if (res.err === 0) {
            let rs = res.data;
            this.form = rs;

            this.boxLoading = false;
          }
        });
    },

    closeForm() {
      this.form.title = "";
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
  