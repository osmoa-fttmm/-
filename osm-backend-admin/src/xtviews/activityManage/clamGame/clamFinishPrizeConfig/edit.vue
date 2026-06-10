<template>
  <div class="goods_main">
    <div class="title">礼品配置</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消编辑，点此返回</el-button>
      </div>
      <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
        <el-row>
          <el-col :span="13">
            <el-form-item label="礼品名称" prop="name">
              <el-input size="small" v-model="form.name" class="form_input" placeholder="请输入礼品名称">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="请上传封面图（尺寸335px*329px及同比例大小）" required>
              <UpAvatar :action="action" @input="upCoverImageSuccess($event)" :value="form.coverImage" />
            </el-form-item>
            <span> <el-button type="primary" size="mini" plain round icon="el-icon-search" @click="showExampleCoverImage()">封面图位置示例图</el-button></span>
          </el-col>
          <el-col :span="13">
            <el-form-item label="请上传展示图（尺寸350px*750px及同比例大小）" required>
              <UpAvatar :action="action" @input="upPictureSuccess($event)" :value="form.picture" />
            </el-form-item>
            <span> <el-button type="primary" size="mini" plain round icon="el-icon-search" @click="showExamplePicture()">展示图位置示例图</el-button></span>
          </el-col>
          <el-col :span="13">
            <el-form-item label="礼品说明" required prop="content">
              <template>
                <x-editor editorClass="multimediaRichText" v-model="form.content" :isClear="isClear" ></x-editor>
              </template>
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
    <el-dialog :visible.sync="imgDialog" custom-class="imgDialog" width="450px">
      <div style="width: 360px; height: 600px; margin: 0 auto">
        <img loading="lazy" style="object-fit: contain; height: 100%; margin: 0 auto" :src="imgExample" alt="" />
      </div>
    </el-dialog>
  </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import xEditor from "@/xtcomponents/xtComps/xEditor";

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
        id: "", // 礼品id
        name: "", // 礼品名称
        coverImage: "", // 封面图
        picture: "", // 展示图
        content: "", // 礼品说明
        remark:"", // 备注
      },
      isClear: false,
      action: "",
      loading: false,
      boxLoading: false,
      imgDialog: false,
      imgExample:
        "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/e3cf9c03-6aa7-40aa-88ad-3cb85d6e84fc.png",
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {
        name: [{ required: true, message: "请输入礼品名称" }],
        content: [{ required: true, message: "请输入礼品说明" }],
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
                this.getGiftDetail();
            }
      this.action = this.$baseUrl + "core/sys/upload";
    },

    getGiftDetail() {
      this.boxLoading = true;
      subapi._w.clamGame.getGiftDetail({ id: this.form.id }).then((res) => {
        if (res.err === 0) {
          this.form.id = res.data.id;
          this.form.name = res.data.name;
          this.form.coverImage = res.data.coverImage;
          this.form.picture = res.data.picture;
          this.form.content = res.data.content;
          this.form.remark = res.data.remark;
        } else {
          this.$message.error(res.msg);
        }
        this.boxLoading = false;
      });
    },
    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          // 检查封面图
          if (!this.form.coverImage) {
            this.$message.error("请上传封面图");
            return;
          }
          // 检查展示图
          if (!this.form.picture) {
            this.$message.error("请上传展示图");
            return;
          }
          let obj = {};
          obj.id = this.form.id;
          obj.name = this.form.name;
          obj.coverImage = this.form.coverImage;
          obj.picture = this.form.picture;
          obj.content = this.form.content;
          obj.remark = this.form.remark;
          this.loading = true;

          subapi._w.clamGame.addOrUpGift(obj).then((res) => {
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
    //封面图上传成功
    upCoverImageSuccess(e) {
      this.form.coverImage = e;
    },
    // 展示图上传成功
    upPictureSuccess(e) {
      this.form.picture = e;
    },
    closeForm() {
      this.$emit("closeForm", true);
    },
    // 展示封面图示例图
    showExampleCoverImage() {
      // 提示暂无示例图
      this.$message.warning("暂无示例图");
      // this.imgDialog = true;
      // this.imgExample = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/e3cf9c03-6aa7-40aa-88ad-3cb85d6e84fc.png'
    },
    // 展示展示图示例图
    showExamplePicture() {
      // 提示暂无示例图
      this.$message.warning("暂无示例图");
      // this.imgDialog = true;
      // this.imgExample = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/1f3e3f0a-9b7a-4b9e-9b9a-9b9a9b9a9b9a.png'
    },
  },
  components: {
    UpAvatar,
    xEditor,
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
  