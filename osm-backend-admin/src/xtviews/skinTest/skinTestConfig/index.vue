/**
 * 肌肤测试完成奖励配置
 */
<template>
  <div class="userTag_main">
    <div class="title">完成奖励配置（肌肤测试链接：/skinTest/pages/skinTest/index）</div>
    <div>
      <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
        <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
          <el-row>
            <el-col :span="13">
              <el-form-item label="是否开启首次完成奖励配置" required>
                <el-radio-group v-model="form.status">
                  <el-radio :label="1">开启</el-radio>
                  <el-radio :label="2">关闭</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <div style="margin-bottom: 10px;display: inline-block;margin-top: 20px;
                  box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px;
                  padding: 10px;
                  width:60%;"
                  v-if="form.status == 1">

              <el-col :span="13">
                <el-form-item label="是否奖励珍珠币" required>
                  <el-radio-group v-model="form.isIntegral">
                    <el-radio :label="1">开启</el-radio>
                    <el-radio :label="2">关闭</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="13" v-if="form.isIntegral == 1" required>
                <el-form-item label="奖励珍珠币数量" prop="quantity">
                  <el-input type="number" size="small" v-model="form.quantity" class="form_input" placeholder="请输入奖励珍珠币数量">
                  </el-input>
                </el-form-item>
              </el-col>
            </div>
            <div style="margin-bottom: 10px;display: inline-block;margin-top: 20px;
                  box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px;
                  padding: 10px;
                  width:60%;"
                  v-if="form.status == 1">
              <el-col :span="13">
                <el-form-item label="是否奖励礼品" required>
                  <el-radio-group v-model="form.isGift">
                    <el-radio :label="1">开启</el-radio>
                    <el-radio :label="2">关闭</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="13" v-if="form.isGift == 1">
                <el-form-item label="礼品清单" prop="giftRange">
                  <el-col :span="8">
                    <el-select  filterable multiple size="small" class="w100" clearable v-model="form.giftRange" placeholder="请选择礼品清单">
                      <el-option v-for="ele in prizeList" :key="ele.id" :label="ele.name" :value="ele.id">
                      </el-option>
                    </el-select>
                  </el-col>
                </el-form-item>
              </el-col>
            </div>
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
    </div>
  </div>

</template>

<script>
import subapi from "@/api/subapi";
import { formatDateTime } from "@/utils/utils.js";

export default {
  components: {},
  data() {
    return {
      routeData: { name: "skinTest_skinTestConfig_index" },
      loading: false,
      boxLoading: false,
      loading: false,
      form: {
        id: "",
        status: 2,
        isIntegral: 2,
        quantity: 0,
        isGift: 2,
        giftRange: [],
        remark: "",
      },
      prizeList: [],
    };
  },
  computed: {
    formRules() {
      return {};
    },
  },
  created() {
    this.getDatas();
    this.getPrizeSelectList();
  },
  methods: {
    //获取奖品信息
    getPrizeSelectList() {
      let giftType = "1";
      subapi._w.giftManage.getmyGiftSelectList({ giftType }).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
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

    //获取奖励配置详情
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.skinTestManage
        .getSkinTestConfigDetail(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_TABLELOADING", false);
            let rs = res;
            if (rs.data == null) {
              // 初始化 全部设置为
              this.form.status = 2;
              this.form.isIntegral = 2;
              this.form.quantity = 0;
              this.form.isGift = 2;
              this.form.giftRange = "";
              this.form.remark = "";
            } else {
              this.form.id = rs.data.id;
              this.form.status = rs.data.status ? parseInt(rs.data.status) : 2;
              this.form.isIntegral = rs.data.isIntegral ? parseInt(rs.data.isIntegral) : 2;
              this.form.quantity = rs.data.quantity ? parseInt(rs.data.quantity) : 0;
              this.form.isGift = rs.data.isGift ? parseInt(rs.data.isGift) : 2;
              let giftRange = rs.data.giftRange;
              if (giftRange) {
                let giftRangeArr = giftRange.split(",");
                this.form.giftRange = giftRangeArr;
              }
            }
          }
        });
    },
    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          // 如果开启礼品奖励，必须选择礼品清单
          if (this.form.isGift == 1 && this.form.giftRange.length == 0) {
            this.$message.error("请选择礼品清单");
            return;
          }

          let obj = {};
          if (this.form.id) {
            obj.id = this.form.id;
          }
          obj.status = this.form.status;
          obj.isIntegral = this.form.isIntegral;
          obj.quantity = this.form.quantity;
          obj.isGift = this.form.isGift;
          obj.giftRange = this.form.giftRange.join(",");
          this.loading = true;
          subapi._w.skinTestManage.addOrUpSkinTestConfig(obj).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.getDatas();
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
    closeForm(ref) {
      this.$refs[ref].resetFields();
    },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
  .add-button {
    width: 30%;
    margin: 0 10px;
    height: 100%;
    background: #fff;
    border: 1px solid #ebeef5;
    border-radius: 4px;
    color: #409eff;
    font-size: 20px;
    padding: 10px 0;
    text-align: center;
    cursor: pointer;
  }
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
  }
}
</style>
