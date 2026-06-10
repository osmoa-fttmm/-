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
          class="submitForm"
          v-loading="formLoading"
          :validate-on-rule-change="false"
        >
          <el-row :gutter="20" style="padding-bottom: 20px">
            <el-col :span="24">
              <el-form-item label="新品名" prop="prizeName">
                <el-input
                  v-model="form.prizeName"
                  class="form_input"
                  placeholder="请输入新品名"
                  size="small"
                ></el-input>
              </el-form-item>
              <el-form-item label="商品码" prop="sku">
                <el-input
                  v-model="form.sku"
                  class="form_input"
                  placeholder="请输入商品码"
                  size="small"
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item
                label="千人千面模板名称"
                label-width="190px"
                prop="templateId"
              >
                <el-select
                  v-model="form.templateId"
                  placeholder="请选择千人千面模板"
                  size="small"
                  clearable
                  filterable
                  style="width: 100%"
                >
                  <el-option
                    v-for="ele in templateList"
                    :key="ele.value"
                    :label="ele.label"
                    :value="ele.value"
                  ></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="14">
              <el-form-item label="千人千面模板ID" label-width="190px">
                <div class="disableInput empty gray">
                  {{ form.templateId }}
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="8" style="margin-top: 37px">
              <el-button type="primary" size="mini" @click="seeTemConfig"
                >查看模板配置</el-button
              >
            </el-col>
            <el-col :span="24">
              <el-form-item label="新品图(尺寸655*366)" label-width="190px" prop="picture">
                <UpAvatar
                  :action="$baseUrl + 'core/sys/upload'"
                  @input="upAvatarSuccess($event, 'picture')"
                  :value="form.picture"
                />
              </el-form-item>
              <el-form-item
                label="库存(开奖份数)"
                label-width="190px"
                prop="stockNum"
              >
                <el-input
                  v-model.number="form.stockNum"
                  class="form_input"
                  placeholder="请输入库存"
                  size="small"
                ></el-input>
              </el-form-item>
              <el-form-item
                label="虚拟申请人数"
                label-width="190px"
                prop="virtualNumber"
              >
                <el-input
                  v-model.number="form.virtualNumber"
                  class="form_input"
                  placeholder="请输入"
                  size="small"
                ></el-input>
              </el-form-item>
              <el-form-item
                label="排序值(数值越大越靠前)"
                label-width="190px"
                prop="sort"
              >
                <el-input
                  v-model.number="form.sort"
                  class="form_input"
                  placeholder="请输入"
                  size="small"
                ></el-input>
              </el-form-item>
              <el-form-item
                label="申请需要消耗的珍珠币"
                label-width="190px"
                prop="consumeIntegral"
              >
                <el-input
                  v-model.number="form.consumeIntegral"
                  class="form_input"
                  placeholder="请输入"
                  size="small"
                ></el-input>
              </el-form-item>
              <el-form-item
                label="是否需要填写地址"
                label-width="190px"
                prop="isFillInAddress"
              >
                <el-radio-group v-model="form.isFillInAddress">
                  <el-radio label="1"> 是 </el-radio>
                  <el-radio label="2"> 否 </el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item
                label="工作人员是否能参加"
                label-width="190px"
                prop="guidePartake"
              >
                <el-radio-group v-model="form.guidePartake">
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
              <el-form-item label="开奖时间" prop="lotteryTime">
                <el-date-picker
                  v-model="form.lotteryTime"
                  type="datetime"
                  size="small"
                  placeholder="选择时间"
                  value-format="yyyy-MM-dd HH:mm:ss"
                >
                </el-date-picker>
              </el-form-item>
              <el-form-item
                label="是否设置过期时间"
                label-width="190px"
                prop="isHaveExpire"
              >
                <el-radio-group v-model="form.isHaveExpire">
                  <el-radio label="1"> 否 </el-radio>
                  <el-radio label="2"> 是 </el-radio>
                </el-radio-group>
              </el-form-item>
              <template v-if="form.isHaveExpire == 2">
                <el-form-item label="过期时间" prop="goodsExpirationTime">
                  <el-date-picker
                    v-model="form.goodsExpirationTime"
                    type="datetime"
                    size="small"
                    placeholder="选择时间"
                    value-format="yyyy-MM-dd HH:mm:ss"
                  >
                  </el-date-picker>
                </el-form-item>
              </template>
              <el-form-item label="新品规则" label-width="190px">
                <x-editor v-model="form.orderRule"></x-editor>
                <!-- <el-input
                  type="textarea"
                  :rows="4"
                  placeholder="请输入"
                  v-model="form.orderRule"
                  size="small"
                ></el-input> -->
              </el-form-item>
              <!-- <el-form-item label="新品简介">
                <x-editor v-model="form.newDescribe"></x-editor>
              </el-form-item> -->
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
    <!-- 模板弹窗 -->
    <TemDialog ref="temDialogRef" />
  </div>
</template>

<script>
import moment from "moment";
import subapi from "@/api/subapi";
import xEditor from "@/xtcomponents/xtComps/xEditor";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";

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
      templateList: [],
      form: {
        prizeName: "",
        sku: "",
        picture: "",
        stockNum: "",
        lotteryTime: "",
        guidePartake: "1",
        isFillInAddress: "2",
        isHaveExpire: "1",
        timeLimit: [],
        templateId: "",
        sort:0,
        consumeIntegral:0
      },
      formLoading: false,
      isClear: false,
    };
  },
  computed: {
    fieldRules() {
      return {
        goodsExpirationTime: [
          {
            required: true,
            validator: (rule, value, callback) => {
              let time = moment(this.form.lotteryTime).valueOf();
              if (moment(value).valueOf() < time) {
                callback(new Error("过期时间必须大于开奖时间"));
              } else {
                callback();
              }
            },
            trigger: "change",
          },
        ],
        virtualNumber: [{ required: true, message: "请输入" }],
        sort: [{ required: true, message: "请输入" }],
        consumeIntegral: [{ required: true, message: "请输入" }],
        prizeName: [{ required: true, message: "请输入新品名" }],
        sku: [{ required: true, message: "请输入商品码" }],
        picture: [{ required: true, message: "请选择新品图片" }],
        timeLimit: [{ required: true, message: "请选择开始结束时间" }],
        lotteryTime: [
          {
            required: true,
            validator: (rule, value, callback) => {
              let time = moment(this.form.timeLimit[1]).valueOf();
              if (moment(value).valueOf() < time) {
                callback(new Error("开奖时间必须大于结束时间"));
              } else {
                callback();
              }
            },
            trigger: "change",
          },
        ],
        stockNum: [{ required: true, message: "请输入库存" }],
        isHaveExpire: [{ required: true, message: "请选择是否设置过期时间" }],
        isFillInAddress: [{ required: true, message: "请选择" }],
        empty: [],
      };
    },
  },
  created() {
    this.getListTemplate();
  },
  methods: {
    openDialog(val) {
      if (val !== undefined) {
        this.form.id = val.id;
        this.getDetail(val.id);
      }
      this.manuscriptDialog = true;
    },
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          let obj = JSON.parse(JSON.stringify(this.form));
          obj.startTime = obj.timeLimit[0];
          obj.endTime = obj.timeLimit[1];
          delete obj.timeLimit;
          this.loading = true;
          subapi._w.bookingManage.addOrUpNewOrderGoods(obj).then((res) => {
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
      subapi._w.bookingManage.getDetailsNewOrderGoods({ id }).then((res) => {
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
    getListTemplate() {
      subapi._w.templateManage.getListTemplate({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.templateName,
              value: ele.id,
            });
          });
          this.templateList = arr;
        }
      });
    },
    seeTemConfig() {
      if (this.form.templateId) {
        this.$refs.temDialogRef.openDialog(this.form.templateId);
      } else {
        this.$message.error("请先选择模板");
      }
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
    TemDialog,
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
