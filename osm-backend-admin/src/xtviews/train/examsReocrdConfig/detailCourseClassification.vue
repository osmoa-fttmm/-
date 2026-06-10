<template>
  <div class="goods_main">
    <div class="title">课程分类详情</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button plain size="medium " @click="closeForm" icon="el-icon-back" type="primary">返回考试记录列表</el-button>
      </div>
      <el-descriptions class="margin-top" title="基本情况" :column="3" :size="size" border>
        <el-descriptions-item>
          <template slot="label">
            试卷名称
          </template>
          {{detailInfo.title}}
        </el-descriptions-item>
        <el-descriptions-item>
          <template slot="label">
            试卷得分
          </template>
          {{detailInfo.userScore}}/{{detailInfo.totalScore}}（通过要求：{{detailInfo.qualifyScore}}）
        </el-descriptions-item>
        <el-descriptions-item>
          <template slot="label">
            通过情况
          </template>
          <el-tag size="small" :type="detailInfo.state == '0' ? 'info' : detailInfo.state == '1' ? 'success' : detailInfo.state == '2' ? 'danger' : 'warning'">
            {{
                detailInfo.state == '0' ? "未开始" :
                detailInfo.state == '1' ? "进行中" :
                detailInfo.state == '2' ? "未通过" :
                "已通过"
            }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item>
          <template slot="label">
            开始考试时间
          </template>
          {{ detailInfo.joinExamTime ? formatDateTime(detailInfo.joinExamTime) : "-" }}
        </el-descriptions-item>
        <el-descriptions-item>
          <template slot="label">
            结束考试时间
          </template>
          {{ detailInfo.endExamTime ? formatDateTime(detailInfo.endExamTime) : "-" }}
        </el-descriptions-item>
        <el-descriptions-item>
          <template slot="label">
            耗时（分钟）
          </template>
          {{ detailInfo.userTime == 0 ? "不足1分钟" : detailInfo.userTime}}
        </el-descriptions-item>
        <el-descriptions-item>
          <template slot="label">
            手机号
          </template>
          {{ detailInfo.phone ? detailInfo.phone : "-" }}
        </el-descriptions-item>
        <el-descriptions-item>
          <template slot="label">
            openid
          </template>
          {{ detailInfo.openId ? detailInfo.openId : "-" }}
        </el-descriptions-item>
      </el-descriptions>
      <div class="placeholder"></div>
      <el-descriptions class="margin-top" title="考试要求" :column="3" :size="size" border>
        <el-descriptions-item>
          <template slot="label">
            试卷总分
          </template>
          {{detailInfo.totalScore}}
        </el-descriptions-item>
        <el-descriptions-item>
          <template slot="label">
            通过分数
          </template>
          {{detailInfo.qualifyScore}}
        </el-descriptions-item>
        <el-descriptions-item>
          <template slot="label">
            限时（分钟）
          </template>
          {{detailInfo.totalTime}}
        </el-descriptions-item>
      </el-descriptions>
      <div v-for="ele in detailInfo.questions" :key="ele.id">
      <div class="placeholder"></div>

      <el-descriptions  class="margin-top" title="答题明细" :column="3" :size="size" border>

          <el-descriptions-item>
            <template slot="label">
              题目
            </template>
            {{ele.title}}
            <el-tag size="small" :type="ele.isAnserRight ? 'success' : 'danger'">
                {{
                ele.isAnserRigh ? "本题答对" : "本题答错"

            }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item>
            <template slot="label">
              类型
            </template>
            <el-tag size="small" :type="ele.type == '1' ? 'info' : ele.type == '2' ? 'success' : ele.type == '3' ? 'danger' : 'warning'">
              {{
                ele.type == '1' ? "单选题" :
                ele.type == '2' ? "多选题" :
                ele.type == '3' ? "判断题" :
                "填空题"
            }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item>
            <template slot="label">
              解析
            </template>
            {{ele.analysis ? ele.analysis : "无解析"}}
          </el-descriptions-item>
          
          <el-descriptions-item v-for="subele in ele.answers" :key="subele.id">
            <template slot="label">
              选项名称
            </template>
            {{subele.title}}（{{subele.isRight == '0' ? '错误' : '正确'}}）【用户是否选择：{{subele.isCheck == '0' ? '否' : '是'}}】
            <el-tag v-if="subele.isRight == '1' || subele.isCheck == '1'" size="small" :type="subele.isRight == '1' &&  subele.isCheck == '1' ? 'success' : subele.isRight == '0' &&  subele.isCheck == '1' ? 'danger' : ''">
                {{
                subele.isRight == '1' &&  subele.isCheck == '1' ? "选择正确" : "未选"

            }}
            </el-tag>
            （解析：{{subele.analysis ? subele.analysis : "无解析"}}）
          </el-descriptions-item>
      </el-descriptions>
    </div>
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
      id: "",
      detailInfo: {},
      loading: false,
      boxLoading: false,
      id: "",
      size: "mini",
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
        this.id = this.actParams.id;
        this.getExamRecordDetail();
      }
    },

    // 获取课程详情
    getExamRecordDetail() {
      this.boxLoading = true;
      subapi._w.trainManage.getExamRecordDetail({ id: this.id }).then((res) => {
        if (res.err === 0) {
          let rs = res.data;
          console.log(rs);
          this.detailInfo = rs;
            // 计算每一题是否答对，即每一个题目的isRight和isCheck是否一致
            this.detailInfo.questions.forEach((ele) => {
              let isAnserRight = true;
              ele.answers.forEach((subele) => {
                if (subele.isRight !== subele.isCheck) {
                    isAnserRight = false;
                }
                // answers数组按照title排序 A.C.B.D => A.B.C.D
                ele.answers.sort((a, b) => {
                    return a.title.charCodeAt() - b.title.charCodeAt();
                });
              });
              ele.isAnserRight = isAnserRight;
            });
          this.boxLoading = false;
        }
      });
    },

    closeForm() {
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
    .placeholder {
      height: 20px;
    }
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
  