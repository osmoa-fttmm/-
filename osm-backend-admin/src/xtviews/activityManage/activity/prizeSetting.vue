<template>
  <div>
    <el-dialog
      :visible.sync="leaderBoardDialog"
      width="800px"
      custom-class="dialog"
      :destroy-on-close="true"
      :close-on-click-modal="false"
      append-to-body
      show-close
      @close="clearForm"
      title="奖品配置"
    >
      <el-form
        label-position="top"
        :model="form"
        :rules="fieldRules"
        :validate-on-rule-change="false"
        ref="submitForm"
      >
        <el-row>
          <el-col :span="20">
            <el-form-item label="选择活动" label-width="190px">
              <el-select
                size="small"
                v-model="form.activityId"
                class="form_input"
                clearable
                placeholder="请选择活动"
              >
                <el-option
                  v-for="ele in rankList"
                  :key="ele.value"
                  :label="ele.label"
                  :value="ele.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="奖品类型" label-width="190px" prop="giftType">
              <el-radio-group v-model="form.giftType">
                <el-radio label="1"> 线下 </el-radio>
                <el-radio label="2"> 线上 </el-radio>
                <el-radio label="3"> 谢谢参与 </el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="封面图" label-width="190px">
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'coverImage')"
                :value="form.coverImage"
              />
            </el-form-item>
            <el-form-item label="展示图" label-width="190px">
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'picture')"
                :value="form.picture"
              />
            </el-form-item>
            <el-form-item label="奖品名称" label-width="190px" prop="prizeName">
              <el-input
                v-model="form.prizeName"
                class="form_input"
                placeholder="请输入奖品名称"
                size="small"
              ></el-input>
            </el-form-item>
            <el-form-item
              label="商品码"
              label-width="190px"
              :prop="form.giftType == 1 ? 'sku' : 'empty'"
            >
              <el-input
                v-model="form.sku"
                class="form_input"
                placeholder="请输入商品码"
                size="small"
              ></el-input>
            </el-form-item>
            <el-form-item
              label="珍珠币奖励数量"
              label-width="190px"
              :prop="form.giftType == 2 ? 'prizeValue' : 'empty'"
            >
              <el-input
                v-model.number="form.prizeValue"
                class="form_input"
                placeholder="请输入珍珠币奖励数量"
                size="small"
              ></el-input>
            </el-form-item>
            <el-form-item
              label="某用户中该奖励最多次数"
              label-width="190px"
              prop="maxCount"
            >
              <el-input
                v-model.number="form.maxCount"
                class="form_input"
                placeholder="请输入某用户中该奖励最多次数"
                size="small"
              ></el-input>
            </el-form-item>
            <el-form-item
              label="该奖品每日最多中奖次数"
              label-width="190px"
              prop="everydayCount"
            >
              <el-input
                v-model.number="form.everydayCount"
                class="form_input"
                placeholder="请输入该奖品每日最多中奖次数"
                size="small"
              ></el-input>
            </el-form-item>
            <el-form-item label="预设总库存" label-width="190px" prop="total">
              <el-input
                v-model.number="form.total"
                class="form_input"
                placeholder="请输入预设总库存"
                size="small"
              ></el-input>
            </el-form-item>
            <el-form-item
              label="中奖几率(分母为百万)"
              label-width="190px"
              prop="percent"
            >
              <el-input
                v-model.number="form.percent"
                class="form_input"
                placeholder="请输入中奖几率"
                size="small"
              ></el-input>
            </el-form-item>
            <el-form-item
              label="转盘奖品摆放顺序(逆时针)"
              label-width="190px"
              prop="sort"
            >
              <el-input
                v-model.number="form.sort"
                class="form_input"
                placeholder="请输入转盘奖品摆放顺序"
                size="small"
              ></el-input>
            </el-form-item>
            <el-form-item label="是否限量 ( 每个抽奖活动必须都含有一个不限量的奖品 )" label-width="190px" prop="limited">
              <el-radio-group v-model="form.limited">
                <el-radio label="1"> 限量 </el-radio>
                <el-radio label="2"> 不限量 </el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="是否需要填写地址" label-width="190px">
              <el-radio-group v-model="form.isFillInAddress">
                <el-radio label="1"> 是 </el-radio>
                <el-radio label="2"> 否 </el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item
              label="奖品过期时间"
              label-width="190px"
              prop="goodsExpirationTime"
            >
              <el-date-picker
                v-model="form.goodsExpirationTime"
                class="form_input"
                type="datetime"
                size="small"
                format="yyyy-MM-dd HH:mm:ss"
                value-format="yyyy-MM-dd HH:mm:ss"
                placeholder="选择奖品过期时间（不填=永久有效）"
              >
              </el-date-picker>
              <div style="color:#909399;font-size:12px;line-height:1.4;margin-top:4px;">
                奖品兑换后的有效期截止时间。无配置 = 永久有效（不会进入"已过期"分组）
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div class="demo-drawer__footer">
        <el-button size="small" @click="leaderBoardDialog = false"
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
</template>

<script>
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
export default {
  name: "leaderBoardConfig",
  props: {
    rankList: {
      type: Array,
      default: [],
    },
  },
  data() {
    return {
      leaderBoardDialog: false,
      loading: false,
      form: {
        activityId: "",
        type: "",
        startNumber: "",
        endNumber: "",
        integral: "",
        sku: "",
        picture: "",
        prizeName: "",
        isFillInAddress:'2',
        goodsExpirationTime: "",
      },
    };
  },
  computed: {
    fieldRules() {
      return {
        // activityId: [{ required: true, message: "请选择活动" }],
        giftType: [{ required: true, message: "请选择奖品类型" }],
        prizeName: [{ required: true, message: "请输入奖品名称" }],
        sku: [{ required: true, message: "请输入商品码" }],
        prizeValue: [
          { required: true, message: "请输入奖品值(积分值)" },
          { type: "number", message: "必须为数字值" },
        ],
        maxCount: [
          { required: true, message: "请输入用户最大中奖次数" },
          { type: "number", message: "必须为数字值" },
        ],
        everydayCount: [
          { required: true, message: "请输入每日最大次数" },
          { type: "number", message: "必须为数字值" },
        ],
        total: [
          { required: true, message: "请输入奖品总数" },
          { type: "number", message: "必须为数字值" },
        ],
        percent: [
          { required: true, message: "请输入百分比" },
          { type: "number", message: "必须为数字值" },
        ],
        sort: [
          { required: true, message: "请输入优先级" },
          { type: "number", message: "必须为数字值" },
        ],
        limited: [{ required: true, message: "请选择是否限量" }],
        empty: [],
      };
    },
  },
  created() {},
  mounted() {},
  watch: {},
  methods: {
    // 开启弹窗
    openDialog(val) {
      if (val !== undefined) {
        this.form.id = val.id;
        this.getDetail(val.id);
      } else {
        this.leaderBoardDialog = true;
      }
    },
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          subapi._w.activityManage.addOrUpPrize(this.form).then((res) => {
            if (res.err === 0) {
              this.leaderBoardDialog = false;
              this.$emit("getDatas");
              this.$message.success(res.msg);
            } else {
              this.$message.error(res.msg);
            }
            this.loading = false;
          });
        } else {
          this.$message.error("请填写必填项!");
        }
      });
    },
    async getDetail(id) {
      const { data: res } = await subapi._w.activityManage.getDetailsPrize({
        id,
      });
      this.leaderBoardDialog = true;
      this.form = res;
    },
    upAvatarSuccess(e, key) {
      this.$set(this.form, key, e);
    },
    clearForm() {
      this.form = {};
      this.$refs.submitForm.resetFields();
    },
  },
  components: {
    UpAvatar,
  },
};
</script>

<style scoped lang="scss">
.form_input {
  width: 80%;
}
</style>
