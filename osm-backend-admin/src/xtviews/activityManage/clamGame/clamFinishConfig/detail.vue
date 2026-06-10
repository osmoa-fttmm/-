<template>
  <div class="goods_main">
    <div class="title">完成奖励配置详情</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">点此返回</el-button>
      </div>
      <div style="min-width: max-content;max-width: 600px;">
        <el-descriptions direction="vertical" class="margin-top" title="完成奖励配置详情" :column="1" border>
          <el-descriptions-item>
            <template slot="label">
              奖励类型
            </template>
            {{form.typeText}}
          </el-descriptions-item>
          <el-descriptions-item v-if="form.type == 1">
            <template slot="label">
              珍珠币数量
            </template>
            {{form.quantity}}
          </el-descriptions-item>
          <el-descriptions-item v-if="form.type == 2">
            <template slot="label">
              礼品名称
            </template>
            {{form.clamGiftConfig.name}}
          </el-descriptions-item>
          <el-descriptions-item v-if="form.type == 2">
            <template slot="label">
              <span> <el-button type="primary" size="mini" plain round icon="el-icon-search" @click="showExampleCoverImage()">封面图位置示例图</el-button></span>
              封面图
            </template>
            <el-image lazy :preview-src-list="form.coverImageList" style="width: 100px;" :src="form.clamGiftConfig.coverImage" fit="fill"></el-image>
          </el-descriptions-item>
          <el-descriptions-item v-if="form.type == 2">
            <template slot="label">
              <span> <el-button type="primary" size="mini" plain round icon="el-icon-search" @click="showExamplePicture()">展示图位置示例图</el-button></span>
              展示图
            </template>
            <el-image lazy :preview-src-list="form.pictureList" style="width: 100px;" :src="form.clamGiftConfig.picture" fit="fill"></el-image>
          </el-descriptions-item>
          <el-descriptions-item>
            <template slot="label">
              是否上架
            </template>
            {{form.statusText}}
          </el-descriptions-item>
          <el-descriptions-item>
            <template slot="label">
              备注
            </template>
            {{form.remark}}
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <div class="footer"></div>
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
        id: "", // 完成奖励id
        type: 1, // 礼品名称
        typeText: "珍珠币", // 礼品名称
        prizeId: "", // 礼品id
        clamGiftConfig: {}, // 礼品详情
        quantity: 0, // 珍珠币数量
        status: 1, // 是否上架
        statusText: "上架", // 是否上架
        remark: "", // 备注
        coverImageList: [], // 封面图
        pictureList: [], // 展示图
      },
      loading: false,
      boxLoading: false,
      imgExample: "",
      imgDialog: false,
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {};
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
        this.getCompletePrizeDetail();
      }
      this.action = this.$baseUrl + "core/sys/upload";
    },
    // 获取完成奖励详情
    getCompletePrizeDetail() {
      let id = this.form.id;
      subapi._w.clamGame.getCompletePrizeDetail({ id }).then((res) => {
        if (res.err === 0) {
          let rs = res.data;
          this.form.id = rs.id;
          this.form.type = parseInt(rs.type);
          this.form.typeText = this.form.type == 1 ? "珍珠币" : "礼品";
          this.form.prizeId = rs.prizeId;
          this.form.quantity = rs.quantity ? parseInt(rs.quantity) : 0;
          this.form.status = parseInt(rs.status);
          this.form.statusText = this.form.status == 1 ? "上架" : "下架";
          this.form.clamGiftConfig = rs.clamGiftConfig;
          if (rs.clamGiftConfig != null) {
            this.form.coverImageList = [rs.clamGiftConfig.coverImage];
            this.form.pictureList = [rs.clamGiftConfig.picture];
          }
          this.form.remark = rs.remark;
        }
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

    .content-detail-box {
      padding: 10px;
      border: 1px solid #dcdfe6;
      border-radius: 5px;
      background-color: #f5f7fa;
      .el-card__body {
        padding: 0;
      }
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
  