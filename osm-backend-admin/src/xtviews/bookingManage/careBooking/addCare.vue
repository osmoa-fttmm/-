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
              <el-form-item label="护理预约名称" prop="nursingName">
                <el-input
                  v-model="form.nursingName"
                  class="form_input"
                  placeholder="请输入护理预约名称"
                  size="small"
                ></el-input>
              </el-form-item>
              <el-form-item
                label="护理开始结束时间"
                label-width="190px"
                prop="timeLimit"
              >
                <el-date-picker
                  v-model="form.timeLimit"
                  type="daterange"
                  size="small"
                  value-format="yyyy-MM-dd"
                  range-separator="至"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                >
                </el-date-picker>
              </el-form-item>
              <el-form-item
                label="申请开始结束时间"
                label-width="190px"
                prop="timeLimit1"
              >
                <el-date-picker
                  v-model="form.timeLimit1"
                  type="datetimerange"
                  size="small"
                  value-format="yyyy-MM-dd HH:mm:ss"
                  range-separator="至"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                >
                </el-date-picker>
              </el-form-item>
              <el-form-item
                label="门店营业时间"
                label-width="190px"
                :prop="
                  form.businessStartTime
                    ? 'businessStartTime'
                    : 'businessEndTime'
                "
              >
                <el-time-select
                  placeholder="开始时间"
                  size="small"
                  v-model="form.businessStartTime"
                  :picker-options="{
                    start: '00:00',
                    step: '01:00',
                    end: '24:00',
                  }"
                >
                </el-time-select>
                <el-time-select
                  placeholder="结束时间"
                  size="small"
                  v-model="form.businessEndTime"
                  :picker-options="{
                    start: '00:00',
                    step: '01:00',
                    end: '24:00',
                    minTime: form.businessStartTime,
                  }"
                >
                </el-time-select>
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
              <el-form-item
                label="预约需要消耗珍珠币"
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
                label="小时内最多可预约人数"
                label-width="190px"
                prop="withinHoursNumber"
              >
                <el-input
                  v-model.number="form.withinHoursNumber"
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
              <el-form-item label="护理预约规则" label-width="190px">
                <x-editor v-model="form.nursingRule"></x-editor>
                <!-- <el-input
                  type="textarea"
                  :rows="3"
                  placeholder="请输入"
                  v-model="form.nursingRule"
                  size="small"
                ></el-input> -->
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
              <!-- <el-form-item
                label="是否需要填写地址"
                label-width="190px"
                prop="isFillInAddress"
              >
                <el-radio-group v-model="form.isFillInAddress">
                  <el-radio label="1"> 是 </el-radio>
                  <el-radio label="2"> 否 </el-radio>
                </el-radio-group>
              </el-form-item> -->
              <el-form-item
                label="是否设置过期时间"
                label-width="190px"
                prop="isHaveExpire"
              >
                <el-radio-group v-model="form.isHaveExpire">
                  <el-radio label="2"> 是 </el-radio>
                  <el-radio label="1"> 否 </el-radio>
                </el-radio-group>
              </el-form-item>
              <template v-if="form.isHaveExpire == 2">
                <el-form-item label="过期时间" prop="goodsExpirationTime">
                  <div class="form_input">
                    <el-date-picker
                      v-model="form.goodsExpirationTime"
                      type="date"
                      size="small"
                      placeholder="选择时间"
                      value-format="yyyy-MM-dd"
                    >
                    </el-date-picker>
                  </div>
                </el-form-item>
              </template>
              <el-form-item
                label="护理预约图(尺寸655*366)"
                label-width="190px"
                prop="picture"
              >
                <UpAvatar
                  :action="$baseUrl + 'core/sys/upload'"
                  @input="upAvatarSuccess($event, 'picture')"
                  :value="form.picture"
                />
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
        nursingName: "",
        businessStartTime: "",
        businessEndTime: "",
        picture: "",
        stockNum: "",
        consumeIntegral: "",
        guidePartake: "1",
        isFillInAddress: "2",
        isHaveExpire: "1",
        timeLimit: [],
        timeLimit1: [],
        picture: "",
        sort: 0,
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
              let time = moment(this.form.timeLimit[1]).valueOf();
              if (moment(value).valueOf() < time) {
                callback(new Error("过期时间必须大于结束时间"));
              } else {
                callback();
              }
            },
            trigger: "change",
          },
        ],
        picture: [{ required: true, message: "请选择新品图片" }],
        nursingName: [{ required: true, message: "请输入" }],
        businessStartTime: [{ required: true, message: "请选择" }],
        businessEndTime: [{ required: true, message: "请选择" }],
        timeLimit: [{ required: true, message: "请选择" }],
        timeLimit1: [
          {
            required: true,
            validator: (rule, value, callback) => {
              let time = moment(this.form.timeLimit[1]).valueOf();
              if (moment(value[1]).valueOf() > time) {
                callback(new Error("申请结束时间必须小于护理结束时间"));
              } else {
                callback();
              }
            },
            trigger: "change",
          },
        ],
        consumeIntegral: [{ required: true, message: "请输入" }],
        sort: [{ required: true, message: "请输入" }],
        withinHoursNumber: [{ required: true, message: "请输入" }],
        guidePartake: [{ required: true, message: "请选择" }],
        isHaveExpire: [{ required: true, message: "请选择" }],
        isFillInAddress: [{ required: true, message: "请选择" }],
        empty: [],
      };
    },
  },
  created() {
    this.getListTemplate();
  },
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
          obj.applyStartTime = obj.timeLimit1[0];
          obj.applyEndTime = obj.timeLimit1[1];
          obj.businessStartTime = this.formatTime(obj.businessStartTime);
          obj.businessEndTime = this.formatTime(obj.businessEndTime);
          delete obj.timeLimit;
          delete obj.timeLimit1;
          this.loading = true;
          subapi._w.bookingManage.addOrUpNursingOrderDeploy(obj).then((res) => {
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
      subapi._w.bookingManage
        .getDetailsNursingOrderDeploy({ id })
        .then((res) => {
          this.formLoading = false;
          if (res.err === 0) {
            let rs = res.data;
            rs.businessStartTime = this.parsingTime(rs.businessStartTime);
            rs.businessEndTime = this.parsingTime(rs.businessEndTime);
            this.form = rs;
            if (rs.startTime) {
              this.$set(this.form, "timeLimit", [rs.startTime, rs.endTime]);
            }
            if (rs.applyStartTime) {
              this.$set(this.form, "timeLimit1", [
                rs.applyStartTime,
                rs.applyEndTime,
              ]);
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
    formatTime(time) {
      let arr = time.split("");
      return arr[0] == "0" ? Number(arr[1]) : Number(arr[0] + arr[1]);
    },
    parsingTime(time) {
      return Number(time) >= 10 ? `${time}:00` : `0${time}:00`;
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
