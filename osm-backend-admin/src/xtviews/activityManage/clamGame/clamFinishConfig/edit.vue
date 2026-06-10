<template>
  <div class="goods_main">
    <div class="title">完成奖励配置</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消新增，点此返回</el-button>
      </div>
      <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
        <el-row>
          <el-col :span="13">
            <el-form-item label="奖励类型" required>
              <el-radio-group v-model="form.type">
                <el-radio :label="1">珍珠币</el-radio>
                <el-radio :label="2">实物礼品</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="13" v-if="form.type == 2">
            <el-form-item label="礼品" prop="prizeId">
              <el-col :span="8">
                <el-select size="small" class="w100" clearable v-model="form.prizeId" placeholder="请选择礼品">
                  <el-option v-for="ele in prizeList" :key="ele.id" :label="ele.name" :value="ele.id">
                  </el-option>
                </el-select>
              </el-col>
            </el-form-item>
          </el-col>
          <el-col :span="13" v-if="form.type == 1">
            <el-form-item label="珍珠币数量" prop="quantity">
              <el-input type="number" size="small" v-model="form.quantity" class="form_input" placeholder="请输入珍珠币数量">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="备注" prop="remark">
              <el-input type="textarea" :rows="2" size="small" v-model="form.remark" class="form_input" placeholder="请输入备注">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="是否上架" required>
              <el-radio-group v-model="form.status">
                <el-radio :label="1">上架</el-radio>
                <el-radio :label="0">下架</el-radio>
              </el-radio-group>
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
        prizeId: "", // 礼品id
        quantity: 0, // 珍珠币数量
        status: 1, // 是否上架
        remark: "", // 备注
      },
      prizeList: [], // 奖品列表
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
                this.getCompletePrizeDetail();
            }
      this.getPrizeSelectList();
    },
    // 获取完成奖励详情
    getCompletePrizeDetail() {
      let id = this.form.id;
      subapi._w.clamGame.getCompletePrizeDetail({ id }).then((res) => {
        if (res.err === 0) {
          let rs = res.data;
          this.form.id = rs.id;
          this.form.type = parseInt(rs.type);
          this.form.prizeId = rs.prizeId;
          this.form.quantity = rs.quantity ? parseInt(rs.quantity) : 0;
          this.form.status = parseInt(rs.status);
          this.form.remark = rs.remark;
        }
      });
    },

    //获取奖品信息
    getPrizeSelectList() {
      let giftType = "1";
      subapi._w.clamGame.getGiftSelectList({ giftType }).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data;
          rs.forEach((ele) => {
            arr.push({
              name: ele.name,
              id: ele.id,
            });
          });
          this.prizeList = arr;
        }
      });
    },

    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          let obj = {};
          // 如果是珍珠币，传珍珠币数量，如果是实物礼品，传礼品id
          // 判断不能为空
          if (this.form.type == 1) {
            if (this.form.quantity == 0 || this.form.quantity == "") {
              this.$message.error("请填写珍珠币数量!");
              return;
            }
          } else {
            if (this.form.prizeId == "") {
              this.$message.error("请选择礼品!");
              return;
            }
          }
          obj.id = this.form.id;
          obj.type = this.form.type;
          obj.prizeId = this.form.prizeId;
          obj.quantity = this.form.quantity;
          obj.status = this.form.status;
          obj.remark = this.form.remark;
          this.loading = true;
          subapi._w.clamGame.addOrUpCompletePrize(obj).then((res) => {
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
  