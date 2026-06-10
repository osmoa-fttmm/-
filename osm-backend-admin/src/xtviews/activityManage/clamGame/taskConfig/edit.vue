<template>
  <div class="goods_main">
    <div class="title">公告配置</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消编辑，点此返回</el-button>
      </div>
      <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
        <el-row>
          <el-col :span="13">
            <el-form-item label="标题" prop="title">
              <el-input size="small" v-model="form.title" class="form_input" placeholder="请输入标题">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="是否跳转小程序内页面" required>
              <el-radio-group v-model="form.linkFlag">
                <el-radio :label="1">是</el-radio>
                <el-radio :label="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="13" v-if="form.linkFlag == 1">
            <el-form-item label="小程序内页面路径" prop="linkUrl">
              <el-input size="small" v-model="form.linkUrl" class="form_input" placeholder="请输入小程序内页面路径">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="请上传公告封面图（尺寸290px*150px及同比例大小）" required>
              <UpAvatar :action="action" @input="upAvatarSuccess($event)" :value="form.content" />
            </el-form-item>
            <span> <el-button type="primary" size="mini" plain round icon="el-icon-search" @click="showExampleContent()">界面位置示例图</el-button></span>


          </el-col>
          <el-col :span="13">
            <el-form-item label="开始及结束时间" required>
              <el-date-picker v-model="form.onlineTimeRange" @change="changeTimeRange($event)" type="datetimerange" range-separator="至" start-placeholder="开始时间" end-placeholder="结束日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="是否上线" required>
              <el-radio-group v-model="form.status">
                <el-radio :label="1">上线</el-radio>
                <el-radio :label="0">不上线</el-radio>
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
            {{ loading ? "提交中 ..." : "确 认 保 存" }}
          </el-button>
        </div>
      </el-form>
    </div>
    <el-dialog
        :visible.sync="imgDialog"
        custom-class="imgDialog"
        width="450px"
      
      >
        <div style="width: 360px; height: 600px; margin: 0 auto">
          <img
            style="object-fit: contain; height: 100%; margin: 0 auto"
            :src="imgExample"
            alt=""
          />
        </div>
      </el-dialog>
  </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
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
        id: "", // 公告id
        title: "", // 公告标题
        content: "", // 公告封面图
        remark: "", // 备注
        onlineTimeRange: [], // 开始及结束时间
        startTime: "", // 开始时间
        endTime: "", // 结束时间
        status: 1, // 是否上线
        linkFlag: 0, // 是否跳转小程序内页面
        linkUrl: "", // 小程序内页面路径
      },
      action: "",
      loading: false,
      boxLoading: false,
      imgExample:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/e3cf9c03-6aa7-40aa-88ad-3cb85d6e84fc.png',
      imgDialog: false,
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {
        title: [{ required: true, message: "请输入标题" }],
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
                this.getNoticeDetail();
            }
      this.action = this.$baseUrl + "core/sys/upload";
    },
    changeTimeRange(e) {
      this.form.startTime = formatDateTime(e[0]);
      this.form.endTime = formatDateTime(e[1]);
    },
    // 获取公告详情
    getNoticeDetail() {
      this.boxLoading = true;
      subapi._w.clamGame
        .getNoticeDetail({ id: this.form.id })
        .then((res) => {
          if (res.err === 0) {
            let rs = res.data;
            this.form.title = rs.title;
            this.form.content = rs.content;
            this.form.remark = rs.remark;
            this.form.status = parseInt(rs.status);
            this.form.startTime = rs.startTime;
            this.form.endTime = rs.endTime;
            this.form.onlineTimeRange = [rs.startTime, rs.endTime];
            this.form.linkFlag = parseInt(rs.linkFlag);
            this.form.linkUrl = rs.linkUrl;
          } else {
            this.$message.error(res.msg);
          }
          this.boxLoading = false;
        })
    },
    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          // 检查图片是否上传
          if (!this.form.content) {
            this.$message.error("请上传公告封面图");
            return;
          }
          // 检查时间是否选择
          if (!this.form.startTime || !this.form.endTime) {
            this.$message.error("请选择开始及结束时间");
            return;
          }
          let obj = {};
          obj.id = this.form.id;
          obj.title = this.form.title;
          obj.startTime = this.form.startTime;
          obj.endTime = this.form.endTime;
          obj.status = this.form.status;
          obj.content = this.form.content;
          obj.remark = this.form.remark;
          obj.linkFlag = this.form.linkFlag;
          obj.linkUrl = this.form.linkUrl;
          console.log(obj);
          this.loading = true;

          subapi._w.clamGame.addOrUpNotice(obj).then((res) => {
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
    //单图片上传成功
    upAvatarSuccess(e) {
      this.form.content = e;
    },
        // 展示封面图示例图
        showExampleContent() {
      this.imgDialog = true;
      this.imgExample = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/e3cf9c03-6aa7-40aa-88ad-3cb85d6e84fc.png'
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
    .example {
      padding: 5px;
      background-color: #169bd5;
      width: 200px;
      height: 60px;
      color: white;
      font-size: 16px;
      // border: 1px solid white;
      border-radius: 5px;
      cursor: pointer;
    }
    .footer {
      text-align: right;
      padding-right: 30px;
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
  