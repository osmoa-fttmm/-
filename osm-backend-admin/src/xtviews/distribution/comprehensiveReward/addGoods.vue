<template>
  <div class="addManuscript_main">
    <div v-if="manuscriptDialog">
      <el-dialog
        :visible.sync="manuscriptDialog"
        width="800px"
        custom-class="dialog"
        :destroy-on-close="true"
        :close-on-click-modal="false"
        append-to-body
        show-close
        @close="clearForm"
        :title="title"
      >
        <el-form
          label-position="top"
          :model="form"
          :rules="fieldRules"
          ref="submitForm"
          v-loading="formLoading"
          :validate-on-rule-change="false"
        >
          <el-row :gutter="20" style="padding-bottom: 20px">
            <el-col :span="24">
              <el-form-item
                label="商品类型"
                label-width="190px"
                prop="goodsType"
              >
                <el-radio-group v-model="form.goodsType">
                  <el-radio label="1"> 珍珠币 </el-radio>
                  <el-radio label="2"> 实物 </el-radio>
                  <el-radio label="3"> 珍珠币+实物 </el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="是否需要填写地址" label-width="190px">
                <el-radio-group v-model="form.isFillInAddress">
                  <el-radio label="1"> 是 </el-radio>
                  <el-radio label="2"> 否 </el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item
                label="开始结束时间"
                label-width="190px"
                prop="timeLimit"
              >
                <el-date-picker
                  v-model="form.timeLimit"
                  type="datetimerange"
                  size="small"
                  value-format="yyyy-MM-dd HH:mm:ss"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                >
                </el-date-picker>
              </el-form-item>
              <el-form-item
                label="月度裂变人数"
                label-width="190px"
                prop="fissionCount"
              >
                <el-input
                  v-model.number="form.fissionCount"
                  class="form_input"
                  placeholder="请输入裂变人数"
                  size="small"
                ></el-input>
              </el-form-item>
              <el-form-item
                label="奖励珍珠币数值"
                label-width="190px"
                prop="integral"
                v-if="form.goodsType != 2"
              >
                <el-input
                  v-model.number="form.integral"
                  class="form_input"
                  placeholder="请输入奖励珍珠币数值"
                  size="small"
                ></el-input>
              </el-form-item>
              <template v-if="form.goodsType != 1">
                <el-form-item
                  label="活动结束商品领取过期时间"
                  prop="goodsExpirationTime"
                >
                  <div class="form_input">
                    <el-date-picker
                      v-model="form.goodsExpirationTime"
                      type="datetime"
                      size="small"
                      placeholder="选择时间"
                      value-format="yyyy-MM-dd HH:mm:ss"
                    >
                    </el-date-picker>
                  </div>
                </el-form-item>
                <el-form-item
                  label="实物商品名称"
                  label-width="190px"
                  prop="prizeName"
                >
                  <el-input
                    v-model="form.prizeName"
                    class="form_input"
                    placeholder="请输入实物商品名称"
                    size="small"
                  ></el-input>
                </el-form-item>
                <el-form-item
                  label="实物商品图(尺寸640*640)"
                  label-width="190px"
                  prop="picture"
                >
                  <UpAvatar
                    :action="$baseUrl + 'core/sys/upload'"
                    @input="upAvatarSuccess($event, 'picture')"
                    :value="form.picture"
                  />
                </el-form-item>
                <el-form-item label="实物商品码" label-width="190px" prop="sku">
                  <el-input
                    v-model="form.sku"
                    class="form_input"
                    placeholder="请输入实物商品码"
                    size="small"
                  ></el-input>
                </el-form-item>
                <el-form-item
                  label="预设库存"
                  label-width="190px"
                  prop="stockNum"
                >
                  <el-input
                    v-model.number="form.stockNum"
                    class="form_input"
                    placeholder="请输入预设库存"
                    size="small"
                  ></el-input>
                </el-form-item>
              </template>
              <el-form-item
                label="裂变规则"
                label-width="190px"
                prop="fissionRule"
              >
                <x-editor
                  v-model="form.fissionRule"
                  :isClear="isClear"
                ></x-editor>
              </el-form-item>
              <el-form-item label="是否上线" label-width="190px" required>
                <el-radio-group v-model="form.status">
                  <el-radio label="1"> 上线 </el-radio>
                  <el-radio label="2"> 下线 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <div class="demo-drawer__footer">
          <el-button
            size="small"
            @click="clearForm(), (manuscriptDialog = false)"
            >取 消</el-button
          >
          <el-button
            size="small"
            type="primary"
            :loading="loading"
            @click="submitForm"
          >
            {{ loading ? "提交中 ..." : "确 定" }}
          </el-button>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import xEditor from "@/xtcomponents/xtComps/xEditor";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";

export default {
  props: {
    // 弹窗配置
    title: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      manuscriptDialog: false,
      loading: false,
      form: {
        distributionType: "3",
        goodsType: "1",
        integral: "",
        isFillInAddress: "2",
        timeLimit: [],
        status: "1",
      },
      formLoading: false,
      isClear: false,
    };
  },
  computed: {
    fieldRules() {
      return {
        goodsExpirationTime: [
          { required: true, message: "请选择活动结束商品领取过期时间" },
        ],
        distributionType: [{ required: true, message: "请选择分销类型" }],
        fissionRule: [{ required: true, message: "请输入裂变规则" }],
        timeLimit: [{ required: true, message: "请选择时间" }],
        integral: [
          { required: true, message: "请输入奖励珍珠币数值", trigger: "blur" },
        ],
        fissionCount: [
          { required: true, message: "请输入裂变人数", trigger: "blur" },
        ],
        stockNum: [
          { required: true, message: "请输入预设库存", trigger: "blur" },
        ],
        activityId: [{ required: true, message: "请选择活动" }],
        sku: [{ required: true, message: "请输入商品码", trigger: "blur" }],
        goodsType: [{ required: true, message: "请选择商品类型" }],
        picture: [{ required: true, message: "请选择商品图片" }],
        prizeName: [
          { required: true, message: "请输入商品名称", trigger: "blur" },
        ],
        empty: [],
      };
    },
  },
  created() {},
  methods: {
    // 开启弹窗
    openDialog(val) {
      if (val !== undefined) {
        this.form.id = val.id;
        this.getDetail(val.id);
      }
      this.manuscriptDialog = true;
    },
    //提交表单
    submitForm() {
      // 校验表单内容
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          let obj = JSON.parse(JSON.stringify(this.form));
          obj.startTime = obj.timeLimit[0];
          obj.endTime = obj.timeLimit[1];
          delete obj.timeLimit;
          this.loading = true;
          subapi._w.distributionManage
            .addOrUpDistributionGoods(obj)
            .then((res) => {
              if (res.err === 0) {
                this.$emit("on-success");
                this.loading = false;
                this.clearForm();
                this.manuscriptDialog = false;
                this.$message.success(res.msg);
              } else {
                this.loading = false;
                this.$message.error(res.msg);
              }
            });
        } else {
          this.$message.error("请校验表单内容");
        }
      });
    },
    getDetail(id) {
      this.formLoading = true;
      subapi._w.distributionManage
        .getDistributionGoodsDetail({ id })
        .then((res) => {
          this.formLoading = false;
          if (res.err === 0) {
            let rs = res.data;
            this.form = rs;
            if (rs.startTime) {
              this.$set(this.form, "timeLimit", [rs.startTime, rs.endTime]);
            }
          }
        });
    },
    upAvatarSuccess(e, key) {
      this.$set(this.form, key, e);
    },
    clearForm() {
      this.loading = false;
      this.form = this.$options.data().form;
      this.$refs.submitForm.resetFields();
    },
  },
  components: {
    UpAvatar,
    xEditor,
  },
};
</script>

<style scoped lang="scss">
.el-form-item {
  margin-bottom: 10px;
}
::v-deep .el-form--label-top .el-form-item__label {
  padding: 0;
}
.form_input {
  width: 100%;
}
</style>
