<template>
  <div class="goods_main">
    <div class="title">卡片配置</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">点此返回</el-button>
      </div>
      <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
        <el-row>
          <el-col :span="13">
            <el-form-item label="卡片名称" prop="name">
              <el-input disabled size="small" v-model="form.name" class="form_input" placeholder="请输入卡片名称">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="卡片编码" prop="cardNumber">
              <el-input disabled type="number" size="small" v-model="form.cardNumber" class="form_input" placeholder="请输入卡片编号（1、2、3类推）">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="主图" required>
              <el-image lazy :preview-src-list="form.pictureList" style="max-width: 100px;max-height:100px;" :src="form.picture" fit="fill"></el-image>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="缩略图" required>
              <el-image lazy :preview-src-list="form.reducedPictureList" style="max-width: 100px;max-height:100px;" :src="form.reducedPicture" fit="fill"></el-image>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="静态图" required>
              <el-image lazy :preview-src-list="form.staticPictureList" style="max-width: 100px;max-height:100px;" :src="form.staticPicture" fit="fill"></el-image>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="分享图" required>
              <el-image lazy :preview-src-list="form.sharePictureList" style="max-width: 100px;max-height:100px;" :src="form.sharePicture" fit="fill"></el-image>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="备注" prop="remark">
              <el-input disabled type="textarea" :rows="2" size="small" v-model="form.remark" class="form_input" placeholder="请输入备注">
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
      action:'',
      form: {
        name: "", // 卡片名称
        cardNumber: 0, //卡片编码
        picture: "", // 卡片图片
        reducedPicture: "", // 缩略图
        pictureList: [], // 卡片图片
        reducedPictureList: [], // 缩略图
        remark: "", // 备注
        staticPicture: "", // 静态图
        staticPictureList: [], // 静态图
        sharePicture: "", // 分享图
        sharePictureList: [], // 分享图
      },
      loading: false,
      boxLoading: false,
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {
        name: [{ required: true, message: "请输入卡片名称" }],
        cardNumber: [{ required: true, message: "请输入卡片编码" }],
        picture: [{ required: true, message: "请上传卡片图片" }],
        reducedPicture: [{ required: true, message: "请上传缩略图" }],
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
        this.getCardDetail();
      }
      this.action = this.$baseUrl + "core/sys/upload";
    },

    getCardDetail() {
      this.boxLoading = true;
      subapi._w.clockInGame.getCardDetail({ id: this.form.id }).then((res) => {
        if (res.err === 0) {
          this.form.name = res.data.name;
          this.form.cardNumber = res.data.cardNumber;
          this.form.picture = res.data.picture;
          this.form.remark = res.data.remark;
          this.form.reducedPicture = res.data.reducedPicture;
          this.form.pictureList = [res.data.picture];
          this.form.reducedPictureList = [res.data.reducedPicture];
          this.form.staticPicture = res.data.staticPicture;
          this.form.staticPictureList = [res.data.staticPicture];
          this.form.sharePicture = res.data.sharePicture;
          this.form.sharePictureList = [res.data.sharePicture];
        } else {
          this.$message.error(res.msg);
        }
        this.boxLoading = false;
      });
    },
    upAvatarSuccess(e) {
      this.form.picture = e;
    },

    upAvatarSuccess2(e) {
      this.form.reducedPicture = e;
    },

    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {

          let obj = {};
          obj.id = this.form.id;
          obj.name = this.form.name;
          obj.cardNumber = this.form.cardNumber;
          obj.picture = this.form.picture;
          obj.remark = this.form.remark;
          obj.reducedPicture = this.form.reducedPicture;

          this.loading = true;

          subapi._w.clockInGame.addOrUpCard(obj).then((res) => {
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
    UpAvatar
  },
};
</script>
  
<style scoped lang="scss">
.goods_main {
  padding: 0 28px;

  .title {
    padding-top: 10px;
    padding-bottom: 10px;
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
  