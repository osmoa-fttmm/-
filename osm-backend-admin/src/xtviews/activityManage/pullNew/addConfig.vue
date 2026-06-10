<template>
  <div>
    <el-dialog
      :visible.sync="leaderBoardDialog"
      width="700px"
      custom-class="dialog"
      :destroy-on-close="true"
      :close-on-click-modal="false"
      append-to-body
      show-close
      @close="clearForm"
      title="拉新奖励配置"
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
            <el-form-item label="商品类型" label-width="190px" prop="type">
              <el-radio-group v-model="form.type">
                <el-radio label="1"> 珍珠币 </el-radio>
                <el-radio label="2"> 实物 </el-radio>
                <el-radio label="3"> 珍珠币/实物 </el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="是否需要填写地址" label-width="190px">
              <el-radio-group v-model="form.isFillInAddress">
                <el-radio label="1"> 是 </el-radio>
                <el-radio label="2"> 否 </el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item
              label="奖励珍珠币数值"
              label-width="190px"
              :prop="form.type != 2 ? 'integral' : 'empty'"
            >
              <el-input
                v-model.number="form.integral"
                class="form_input"
                placeholder="请输入奖励珍珠币数值"
                size="small"
              ></el-input>
            </el-form-item>
            <el-form-item
              label="实物商品名称"
              label-width="190px"
              :prop="form.type != 1 ? 'prizeName' : 'empty'"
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
              :prop="form.type != 1 ? 'picture' : 'empty'"
            >
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'picture')"
                :value="form.picture"
              />
            </el-form-item>
            <el-form-item
              label="实物商品码"
              label-width="190px"
              :prop="form.type != 1 ? 'sku' : 'empty'"
            >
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
              :prop="form.type != 1 ? 'stockNum' : 'empty'"
            >
              <el-input
                v-model.number="form.stockNum"
                class="form_input"
                placeholder="请输入预设库存"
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
        type: "1",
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
        integral: [
          { required: true, message: "请输入奖励珍珠币数值", trigger: "blur" },
        ],
        stockNum: [
          { required: true, message: "请输入预设库存", trigger: "blur" },
        ],
        activityId: [{ required: true, message: "请选择活动" }],
        sku: [{ required: true, message: "请输入商品码", trigger: "blur" }],
        type: [{ required: true, message: "请选择商品类型" }],
        picture: [{ required: true, message: "请选择商品图片" }],
        prizeName: [
          { required: true, message: "请输入商品名称", trigger: "blur" },
        ],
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
          subapi._w.activityManage.addOrUpPullGoods(this.form).then((res) => {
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
        await subapi._w.activityManage.getPullNewGoodsDetails({ id });
      this.leaderBoardDialog = true;
      this.form = res;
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
