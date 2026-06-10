<template>
  <div class="addlive_main">
    <el-drawer
      :visible.sync="drawerDialog"
      direction="rtl"
      width="30"
      :title="title"
      :wrapperClosable="false"
      :destroy-on-close="true"
      :modal="true"
      custom-class="draw_dialog"
      @close="clearForm"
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
        <el-form-item label="标题" prop="title">
          <el-input
            v-if="!isShowFooter"
            v-model="form.title"
            placeholder="请输入标题"
            size="small"
          ></el-input>
          <div class="disableInput" v-else>{{ form.title }}</div>
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-radio-group
            v-model="form.type"
            :disabled="isShowFooter"
            @change="changeRadio"
          >
            <el-radio label="1"> 直播 </el-radio>
            <el-radio label="2"> 回放 </el-radio>
            <el-radio label="3"> 预约直播 </el-radio>
            <el-radio label="4"> 视频号 </el-radio>
          </el-radio-group>
        </el-form-item>
        <div style="margin-bottom: 10px">
          <el-form-item
            label="千人千面模板名称"
            label-width="190px"
            prop="templateId"
          >
            <el-select
              v-model="form.templateId"
              placeholder="请选择千人千面模板"
              size="small"
              filterable
              clearable
              :disabled="isShowFooter"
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
        </div>
        <el-row>
          <el-col :span="16" style="padding-left: 0">
            <el-form-item label="千人千面模板ID" label-width="190px" required>
              <div class="disableInput empty gray">
                {{ form.templateId }}
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="7" :offset="1" style="margin-top: 47px">
            <el-button type="primary" size="mini" @click="seeTemConfig"
              >查看模板配置</el-button
            >
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item
              label="不满足参与条件进入是否跳转到企业微信二维码落地页"
              prop="isJumpWechatQrCode"
            >
              <el-col :span="24">
                <el-radio-group v-model="form.isJumpWechatQrCode">
                  <el-radio label="1"> 是 </el-radio>
                  <el-radio label="2"> 否 </el-radio>
                </el-radio-group>
              </el-col>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="企业微信客户群编组名称">
              <el-col :span="16">
                <el-select
                  size="small"
                  class="w100"
                  clearable
                  v-model="form.customerBaseId"
                  placeholder="请选择企业微信客户群编组名称"
                >
                  <el-option
                    v-for="ele in chatGroupList"
                    :key="ele.value"
                    :label="ele.label"
                    :value="ele.value"
                  >
                  </el-option>
                </el-select>
              </el-col>
              <el-col :span="4" :offset="1">
                <el-button type="primary" size="mini" @click="seeGroupConfig"
                  >编组预览</el-button
                >
              </el-col>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- <el-form-item label="请选择活动门店" prop="storeType">
          <el-col :span="24">
            <el-radio-group :disabled="isShowFooter" v-model="form.storeType">
              <el-radio label="1"> 全部门店 </el-radio>
              <el-radio label="2"> 指定门店 </el-radio>
            </el-radio-group>
          </el-col>
          <el-col :span="24" v-if="form.storeType == 2">
            <div>
              <el-form-item label="指定门店" prop="storeIds">
                <el-select
                  size="small"
                  style="width: 100%"
                  :disabled="isShowFooter"
                  v-model="form.storeIds"
                  class="form_input"
                  filterable
                  clearable
                  multiple
                  remote
                  reserve-keyword
                  :remote-method="remoteMethod"
                  :loading="selectLoading"
                  placeholder="请输入门店关键字"
                >
                  <el-option
                    v-for="ele in storeList"
                    :key="ele.id"
                    :label="ele.name"
                    :value="ele.id"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </div>
          </el-col>
        </el-form-item>
        <el-form-item label="请选择RFM人群分类" prop="rfmType">
          <el-col :span="24">
            <el-radio-group :disabled="isShowFooter" v-model="form.rfmType">
              <el-radio label="1"> 全部标签 </el-radio>
              <el-radio label="2"> 指定标签 </el-radio>
            </el-radio-group>
          </el-col>
          <el-col :span="24" v-if="form.rfmType == 2">
            <div>
              <el-form-item label="指定标签" prop="rfmTagIds">
                <el-select
                  size="small"
                  style="width: 100%"
                  :disabled="isShowFooter"
                  v-model="form.rfmTagIds"
                  class="form_input"
                  multiple
                  placeholder="请选择指定标签"
                >
                  <el-option
                    v-for="ele in rfmTagList"
                    :key="ele.id"
                    :label="ele.name"
                    :value="ele.id"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </div>
          </el-col>
        </el-form-item> -->

        <el-form-item label="预约时间" prop="orderTime" v-if="form.type == 3">
          <el-date-picker
            v-if="!isShowFooter"
            v-model="form.orderTime"
            :picker-options="pickerOptions"
            value-format="yyyy-MM-dd HH:mm:ss"
            size="small"
            type="datetime"
            placeholder="选择预约时间"
          >
          </el-date-picker>
          <p class="disableInput" v-else>{{ form.orderTime }}</p>
        </el-form-item>
        <el-form-item
          label="直播链接"
          :prop="form.type == 1 ? 'liveLink' : 'empty'"
          v-if="form.type == 1 || form.type == 3"
        >
          <el-input
            v-if="!isShowFooter"
            v-model="form.liveLink"
            type="textarea"
            :rows="6"
            placeholder="请输入直播链接"
            size="small"
          ></el-input>
          <div
            :class="form.liveLink ? 'disableInput' : 'disableInput empty'"
            v-else
          >
            {{ form.liveLink }}
          </div>
        </el-form-item>
        <el-form-item label="回放链接" prop="playback" v-if="form.type == 2">
          <el-input
            v-if="!isShowFooter"
            v-model="form.playback"
            type="textarea"
            :rows="6"
            placeholder="请输入回放链接"
            size="small"
          ></el-input>
          <div class="disableInput" v-else>{{ form.playback }}</div>
        </el-form-item>
        <el-form-item label="视频号ID" prop="liveLink" v-if="form.type == 4">
          <el-input
            v-if="!isShowFooter"
            v-model="form.liveLink"
            placeholder="请输入视频号ID"
            size="small"
          ></el-input>
          <div class="disableInput" v-else>{{ form.liveLink }}</div>
        </el-form-item>
        <el-form-item label="是否上线" prop="status">
          <el-radio-group v-model="form.status" :disabled="isShowFooter">
            <el-radio label="1"> 上线 </el-radio>
            <el-radio label="2"> 下线 </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="封面图(尺寸640*616)" prop="coverImage">
          <UpAvatar
            v-if="!isShowFooter"
            :action="$baseUrl + 'core/sys/upload'"
            @input="upAvatarSuccess($event, 'coverImage')"
            :value="form.coverImage"
          />
          <el-image lazy
            v-else
            :src="form.coverImage"
            style="width: 260px; height: auto"
            :z-index="9999"
            :preview-src-list="[form.coverImage]"
          >
          </el-image>
        </el-form-item>
        <el-form-item
          :label="form.type == 3 ? '描述(不能超过20个字符)' : '描述'"
          :prop="form.type == 3 ? 'content' : 'empty'"
        >
          <el-input
            v-if="!isShowFooter"
            type="textarea"
            :rows="5"
            placeholder="请输入描述"
            v-model="form.content"
            size="small"
          ></el-input>
          <div
            :class="form.content ? 'disableInput' : 'disableInput empty'"
            v-else
          >
            {{ form.content }}
          </div>
        </el-form-item>
      </el-form>
      <div class="demo_drawer__footer" v-if="!isShowFooter">
        <el-button size="small" @click="drawerDialog = false">取 消</el-button>
        <el-button
          size="small"
          type="primary"
          :loading="loading"
          @click="submitForm"
        >
          {{ loading ? "提交中 ..." : "提 交" }}
        </el-button>
      </div>
      <div class="demo_drawer__footer" v-else>
        <el-button size="small" @click="drawerDialog = false">关闭</el-button>
      </div>
    </el-drawer>
    <TemDialog ref="temDialogRef" />
    <GroupDialog ref="groupDialogRef" :groupData="groupData" />
  </div>
</template>

<script>
var moment = require("moment");
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";
import GroupDialog from "@/xtcomponents/DrawDialog/wxGroupDialog.vue";
export default {
  name: "DrawDialog",
  props: {
    // 是否展示底部提交栏(编辑/查看)
    isShowFooter: {
      type: Boolean,
      default: () => false,
    },
    title: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      drawerDialog: false,
      loading: false,
      form: {
        type: "1",
        title: "",
        liveLink: "",
        playback: "",
        coverImage: "",
        content: "",
        orderTime: "",
        templateId: "",
        isJumpWechatQrCode: "",
        customerBaseId: "",
      },
      chatGroupList: [],
      groupData: {},
      storeOptions: [], //门店总数据
      storeList: [], //门店展示数据
      tagList: [], //自定义标签列表
      rfmTagList: [],
      initialRmgTagList: [], //初始rfm标签值
      templateList: [],
      // 时间选择配置
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() < Date.now() - 8.64e7; //当天可选的话-8.64e7
        },
      },
      imgVal: [],
      videoVal: [],
      isClear: false,
      formLoading: false,
      selectLoading: false,
    };
  },
  computed: {
    fieldRules() {
      var checkTime = (rule, value, callback) => {
        if (!value) {
          callback(new Error("请输入预约时间"));
        } else if (moment(value).valueOf() < Date.now()) {
          callback(new Error("预约时间应大于当前时间!"));
        } else {
          callback();
        }
      };
      return {
        coverImage: [{ required: true, message: "请上传封面图" }],
        title: [{ required: true, message: "请输入标题" }],
        type: [{ required: true, message: "请选择类型" }],
        isJumpWechatQrCode: [{ required: true, message: "请选择" }],
        // userTagType: [{ required: true, message: "请选择自定义用户标签" }],
        // status: [{ required: true, message: "请选择是否上线" }],
        // rfmTagIds: [{ required: true, message: "请选择指定标签" }],
        // userTagIds: [{ required: true, message: "请选择指定标签" }],
        storeIds: [{ required: true, message: "请选择活动门店" }],
        templateId: [{ required: true, message: "请选择千人千面模板" }],
        liveLink: [
          {
            required: true,
            // message: this.form.type == 4 ? "请输入视频号ID" : "请输入直播链接",
            message: "请输入",
          },
        ],
        playback: [{ required: true, message: "请输入回放链接" }],
        content: [
          { required: true, message: "请输入描述内容" },
          { max: 20, message: "不能超过 20 个字符" },
        ],
        orderTime: [{ validator: checkTime, required: true, trigger: "blur" }],
        empty: [],
      };
    },
  },
  created() {
    this.init();
  },
  methods: {
    init() {
      this.getListTemplate();
      this.getListCustomerBaseGroup();
    },
    // 开启弹窗
    openDialog(val) {
      if (val && val.id) {
        this.form.id = val.id;
        this.getDetail(val.id);
      } else {
        delete this.form.id;
      }
      this.drawerDialog = true;
    },
    //提交表单
    submitForm() {
      // 校验表单内容
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          subapi._w.activityManage.addOrUpLive(this.form).then((res) => {
            this.loading = false;
            if (res.err === 0) {
              this.drawerDialog = false;
              this.$message.success(res.msg);
              this.$emit("on-success");
            } else {
              this.$message.error(res.msg);
            }
          });
        } else {
          this.$message.error("请校验表单内容");
        }
      });
    },
    // 获取详情
    getDetail(id) {
      this.formLoading = true;
      subapi._w.activityManage.getLiveDetails({ id }).then((res) => {
        if (res.err === 0) {
          let rs = res.data;
          this.form = rs;
          this.$set(this.form, "orderTime", rs.orderTime);
          this.formLoading = false;
        }
      });
    },
    getListCustomerBaseGroup() {
      subapi._w.thirdManage.getListCustomerBaseGroup({}).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          let arr = [];
          rs.forEach((ele) => {
            arr.push({
              label: ele.groupName,
              value: ele.id,
              baseList: ele.baseList,
            });
          });
          this.chatGroupList = arr;
        }
      });
    },
    seeGroupConfig() {
      if (this.form.customerBaseId) {
        let item = this.chatGroupList.find(
          (ele) => ele.value === this.form.customerBaseId
        );
        this.groupData = item;
        this.$refs.groupDialogRef.openDialog();
      } else {
        this.$message.error("请先选择群组");
      }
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
    changeRadio() {
      this.form.liveLink = "";
      this.form.playback = "";
      this.$refs.submitForm.clearValidate(["liveLink", "playback"]);
    },
    upAvatarSuccess(e, key) {
      this.form[key] = e;
    },
    clearForm() {
      this.form = this.$options.data().form;
      this.$refs.submitForm.resetFields();
    },
  },
  components: {
    UpAvatar,
    TemDialog,
    GroupDialog
  },
};
</script>
<style scoped lang="scss">
.addlive_main {
  .submitForm {
    padding-bottom: 70px;
  }
  .gray {
    background-color: #f5f7fa;
  }
}
</style>
