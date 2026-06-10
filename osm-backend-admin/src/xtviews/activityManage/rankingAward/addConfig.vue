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
      title="排行榜奖励配置"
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
            <el-form-item
              label="选择活动"
              label-width="190px"
              prop="activityId"
            >
              <el-select
                size="small"
                v-model="form.activityId"
                class="form_input"
                clearable
                placeholder="请选择活动"
                @change="getNewsAwarded"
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
            <el-form-item
              label="奖项类型"
              label-width="190px"
              prop="rankingType"
            >
              <el-radio-group
                v-model="form.rankingType"
                @change="changeRankingType"
              >
                <el-radio label="1"> 参与奖 </el-radio>
                <el-radio label="2"> 排名奖 </el-radio>
              </el-radio-group>
            </el-form-item>
            <div v-if="form.rankingType == 2">
              <el-form-item label="奖品类型" label-width="190px" prop="type">
                <el-radio-group v-model="form.type">
                  <el-radio label="1"> 实物 </el-radio>
                  <el-radio label="2"> 非实物 </el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item
                v-if="form.type == 1"
                label="是否需要填写地址"
                label-width="190px"
              >
                <el-radio-group v-model="form.isFillInAddress">
                  <el-radio label="1"> 是 </el-radio>
                  <el-radio label="2"> 否 </el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item
                label="开始值"
                label-width="190px"
                prop="startNumber"
              >
                <el-input
                  v-model.number="form.startNumber"
                  class="form_input"
                  disabled
                  size="small"
                ></el-input>
              </el-form-item>
              <el-form-item label="结束值" label-width="190px" prop="endNumber">
                <el-input
                  v-model.number="form.endNumber"
                  class="form_input"
                  :disabled="isEdit"
                  placeholder="请输入名次结束值"
                  size="small"
                ></el-input>
              </el-form-item>
            </div>
            <el-form-item
              label="保底奖励积分值"
              label-width="190px"
              prop="integral"
              v-if="form.type == 2"
            >
              <el-input
                v-model.number="form.integral"
                class="form_input"
                placeholder="请输入保底奖励积分值"
                size="small"
              ></el-input>
            </el-form-item>
            <el-form-item
              label="商品码"
              label-width="190px"
              :prop="form.type == 1 ? 'sku' : 'empty'"
            >
              <el-input
                v-model="form.sku"
                class="form_input"
                placeholder="请输入商品码"
                size="small"
              ></el-input>
            </el-form-item>
            <el-form-item
              label="商品图(尺寸640*640)"
              label-width="190px"
              :prop="form.type == 1 ? 'picture' : 'empty'"
            >
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'picture')"
                :value="form.picture"
              />
            </el-form-item>
            <el-form-item
              label="奖品名称"
              label-width="190px"
              :prop="form.type == 1 ? 'prizeName' : 'empty'"
            >
              <el-input
                v-model="form.prizeName"
                class="form_input"
                placeholder="请输入奖品名称"
                size="small"
              ></el-input>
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
        type: "2",
        rankingType: "1",
        startNumber: "",
        endNumber: "",
        integral: "",
        sku: "",
        picture: "",
        prizeName: "",
        isFillInAddress:'2'
      },
    };
  },
  computed: {
    isEdit() {
      return this.form.id ? true : false;
    },
    fieldRules() {
      return {
        integral: [{ required: true, message: "请输入保底奖励积分值" }],
        activityId: [{ required: true, message: "请选择排行榜活动" }],
        startNumber: [{ required: true, message: "请输入开始值" }],
        endNumber: [
          { required: true, message: "请输入结束值" },
          {
            min: this.form.startNumber,
            max: 30,
            type: "number",
            message: `结束值必须在${this.form.startNumber}到30之间`,
            trigger: "blur",
          },
        ],
        sku: [{ required: true, message: "请输入商品码" }],
        type: [{ required: true, message: "请选择奖品类型" }],
        rankingType: [{ required: true, message: "请选择奖项类型" }],
        picture: [{ required: true, message: "请选择奖品图片" }],
        prizeName: [{ required: true, message: "请输入奖品名称" }],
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
          subapi._w.activityManage
            .addOrUpRankingAward(this.form)
            .then((res) => {
              if (res.err === 0) {
                this.loading = false;
                this.leaderBoardDialog = false;
                this.$emit("getDatas");
                this.$message.success(res.msg);
              } else {
                this.loading = false;
                this.$message.error(res.msg);
              }
            });
        } else {
          this.$message.error("请填写必填项!");
        }
      });
    },
    async getDetail(id) {
      const { data: res } =
        await subapi._w.activityManage.getDetailRankingAward({ id });
      this.leaderBoardDialog = true;
      this.form = res;
    },
    async getNewsAwarded(val) {
      if (!val) return;
      const res = await subapi._w.activityManage.getNewsAwarded({
        activityId: this.form.activityId,
      });
      if (res.err === 0) {
        const startNumber =
          res.data.list.length > 0 ? res.data.list[0].endNumber + 1 : 1;
        if (startNumber == 31)
          return this.$message.warning("该活动已配置完30项,请重新选择活动!");
        this.form.startNumber = startNumber;
      } else {
        this.$message.error("开始值获取失败,请重新选择活动获取!");
      }
    },
    changeRankingType(e) {
      if (e == "2") {
        this.form.type = "";
      } else if (e == "1") {
        this.form.type = "2";
      }
    },
    upAvatarSuccess(e, key) {
      this.$set(this.form, key, e);
    },
    clearForm() {
      this.form = this.$options.data().form;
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
