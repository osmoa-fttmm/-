<template>
  <div class="goods_main">
    <div class="title">盲盒活动</div>
    <div
      class="container"
      v-loading="boxLoading"
      :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }"
    >
      <el-form
        ref="submitForm"
        :model="form"
        label-width="190px"
        :rules="formRules"
        label-position="top"
        :validate-on-rule-change="false"
      >
        <el-row>
          <el-col :span="24">
            <div class="tab_header">基本配置</div>
            <el-col :span="10">
              <el-form-item label="活动名称" prop="title">
                <el-input
                  class="form_input"
                  size="small"
                  v-model="form.title"
                  placeholder="请输入"
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="千人千面模板" prop="templateId">
                <el-col :span="8">
                  <el-select
                    size="small"
                    class="w100"
                    clearable
                    v-model="form.templateId"
                    placeholder="请选择指定标签"
                  >
                    <el-option
                      v-for="ele in templateList"
                      :key="ele.value"
                      :label="ele.label"
                      :value="ele.value"
                    >
                    </el-option>
                  </el-select>
                </el-col>
                <el-col :span="2" :offset="1">
                  <el-button type="primary" size="mini" @click="seeTemConfig"
                    >查看模板配置</el-button
                  >
                </el-col>
              </el-form-item>
            </el-col>
            <el-col :span="22">
              <el-form-item label="工作人员是否可参与" prop="guidePartake">
                <el-col :span="24">
                  <el-radio-group v-model="form.guidePartake">
                    <el-radio label="1"> 可参与 </el-radio>
                    <el-radio label="2"> 不可参与 </el-radio>
                  </el-radio-group>
                </el-col>
              </el-form-item>
            </el-col>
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
              <el-form-item
                label="企业微信客户群编组名称"
              >
                <el-col :span="8">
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
                <el-col :span="2" :offset="1">
                  <el-button type="primary" size="mini" @click="seeGroupConfig"
                    >编组预览</el-button
                  >
                </el-col>
              </el-form-item>
            </el-col>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <div class="tab_header">活动配置</div>
            <el-col :span="10">
              <el-form-item
                label="盲盒活动分享微信聊天标题"
                prop="hagglePlazaShareTitle"
              >
                <el-input
                  class="form_input"
                  size="small"
                  v-model="form.hagglePlazaShareTitle"
                  placeholder="请输入分享标题"
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item
                label="盲盒活动分享海报标题"
                prop="haggleShareTitle"
              >
                <el-input
                  class="form_input"
                  size="small"
                  v-model="form.haggleShareTitle"
                  placeholder="请输入分享标题"
                ></el-input>
              </el-form-item>
            </el-col>
          </el-col>
          <el-col :span="10">
            <el-form-item
              label="盲盒活动分享微信聊天图片(尺寸660*528)"
              prop="hagglePlazaSharePic"
            >
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'hagglePlazaSharePic')"
                :value="form.hagglePlazaSharePic"
              />
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item
              label="盲盒活动分享海报图片(尺寸:520*572,注:572为最高高度,可减小)"
              prop="haggleSharePic"
            >
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'haggleSharePic')"
                :value="form.haggleSharePic"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24" :offset="0">
            <el-col :span="10">
              <el-form-item label="盲盒活动主界面标题" prop="mainTitle">
                <el-input
                  class="form_input"
                  size="small"
                  v-model="form.mainTitle"
                  placeholder="请输入"
                ></el-input>
              </el-form-item>
            </el-col>
          </el-col>
          <el-col :span="24">
            <el-col :span="10">
              <el-form-item
                label="是否开启模拟抽(关闭会在盲盒活动界面隐藏'模拟抽'按钮)"
                prop="analogButton"
              >
                <el-radio-group v-model="form.analogButton">
                  <el-radio label="1"> 开启 </el-radio>
                  <el-radio label="2"> 关闭 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-col>
          <el-col :span="24">
            <el-col :span="10">
              <el-form-item label="是否开启分享领次数" prop="shareButton">
                <el-radio-group v-model="form.shareButton">
                  <el-radio label="1"> 开启 </el-radio>
                  <el-radio label="2"> 关闭 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-col>

          <el-col :span="24" :offset="30">
            <el-col class="bg_gary" :span="18" v-if="form.shareButton == 1">
              <el-col :span="24">
                <el-form-item label="用户助力模式" prop="boostMode">
                  <el-radio-group v-model="form.boostMode">
                    <el-radio label="1">
                      活动内仅可对某一好友助力一次
                    </el-radio>
                    <el-radio label="2">
                      活动内每日可对某一好友助力一次
                    </el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="11">
                <el-form-item
                  label="每日可被他人助力的次数"
                  prop="helpOthersEveryDay"
                >
                  <el-input
                    class="form_input"
                    size="small"
                    type="number"
                    v-model="form.helpOthersEveryDay"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="11">
                <el-form-item
                  label="活动内同一用户最多可助力好友次数"
                  prop="userActivityHelpTime"
                >
                  <el-input
                    class="form_input"
                    size="small"
                    type="number"
                    v-model="form.userActivityHelpTime"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="11">
                <el-form-item
                  label="活动内同一用户每天最多可助力好友次数"
                  prop="userDayHelpTime"
                >
                  <el-input
                    class="form_input"
                    size="small"
                    type="number"
                    v-model="form.userDayHelpTime"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="11">
                <el-form-item
                  label="用户购买一次抽盲盒机会所需要的的珍珠币数量"
                  prop="activityValue"
                >
                  <el-input
                    class="form_input"
                    disabled
                    size="small"
                    type="number"
                    v-model="form.activityValue"
                    placeholder="默认为0，不可更改"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="11">
                <el-form-item
                  label="用户首次进入可获得的活动参与次数"
                  prop="firstEntry"
                >
                  <el-input
                    class="form_input"
                    size="small"
                    type="number"
                    v-model="form.firstEntry"
                    placeholder="请输入用户首次进入可获得的活动参与次数"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="11">
                <el-form-item
                  label="活动内可被他人助力次数"
                  prop="activityOthersHelp"
                >
                  <el-input
                    class="form_input"
                    size="small"
                    type="number"
                    v-model="form.activityOthersHelp"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="11">
                <el-form-item label="助力人是否为新用户" required>
                  <el-radio-group v-model="form.helpNewUsers">
                    <el-radio label="1"> 是 </el-radio>
                    <el-radio label="2"> 否 </el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
            </el-col>
            <el-col class="bg_gary" :span="18" v-if="form.shareButton == 2">
              <el-col :span="11">
                <el-form-item
                  label="用户每日可抽&可买盲盒最多次数"
                  prop="maxDrawNumber"
                >
                  <el-input
                    class="form_input"
                    size="small"
                    type="number"
                    v-model="form.maxDrawNumber"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="11">
                <el-form-item
                  label="活动内可参与抽&买盲盒次数"
                  prop="participateInTimes"
                >
                  <el-input
                    class="form_input"
                    size="small"
                    type="number"
                    v-model="form.participateInTimes"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="11">
                <el-form-item
                  label="用户购买一次抽盲盒机会所需要的的珍珠币数量"
                  prop="activityValue"
                >
                  <el-input
                    class="form_input"
                    size="small"
                    type="number"
                    v-model="form.activityValue"
                    placeholder="默认大于0"
                  ></el-input>
                </el-form-item>
              </el-col>
            </el-col>
          </el-col>
          <el-col :span="24">
            <div class="tab_header">发布配置</div>
          </el-col>
          <el-col :span="10">
            <el-form-item label="活动时间" prop="activityTime">
              <div class="form_input">
                <el-date-picker
                  v-model="form.activityTime"
                  type="datetimerange"
                  size="small"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="yyyy-MM-dd HH:mm:ss"
                  @change="changeTime"
                >
                </el-date-picker>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="10">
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
          </el-col>
          <el-col :span="10">
            <el-form-item
              label="活动未开始拦截文案"
              prop="interceptTextNotStart"
            >
              <el-input
                class="form_input"
                size="small"
                v-model="form.interceptTextNotStart"
                placeholder="请输入"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="活动下线拦截文案" prop="interceptTextOffline">
              <el-input
                class="form_input"
                size="small"
                v-model="form.interceptTextOffline"
                placeholder="请输入"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="活动结束拦截文案" prop="interceptTextEnd">
              <el-input
                class="form_input"
                size="small"
                v-model="form.interceptTextEnd"
                placeholder="请输入"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="活动banner是否展示" prop="isShowBanner">
              <el-radio-group v-model="form.isShowBanner">
                <el-radio label="1"> 是 </el-radio>
                <el-radio label="2"> 否 </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="活动banner(尺寸712*214)" prop="coverImage">
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'coverImage')"
                :value="form.coverImage"
              />
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="盲盒活动上下线" prop="activityStatus">
              <el-radio-group v-model="form.activityStatus">
                <el-radio label="1"> 上线 </el-radio>
                <el-radio label="2"> 下线 </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="20">
            <el-form-item label="活动规则" prop="activityRule">
              <x-editor
                v-model="form.activityRule"
                :isClear="isClear"
                editorClass="noticeStr2"
              ></x-editor>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="footer">
          <el-button size="small" @click="closeForm">取 消</el-button>
          <el-button
            type="primary"
            size="small"
            :loading="loading"
            @click="submitForm"
            >{{ loading ? "提交中 ..." : "保 存" }}</el-button
          >
        </div>
      </el-form>
    </div>
    <TemDialog ref="temDialogRef" />
    <GroupDialog ref="groupDialogRef" :groupData="groupData" />
  </div>
</template>

<script>
import moment from "moment";
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import xEditor from "@/xtcomponents/xtComps/xEditor";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";
import GroupDialog from "@/xtcomponents/DrawDialog/wxGroupDialog.vue";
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
        hagglePlazaShareTitle: "",
        haggleShareTitle: "",
        interceptTextOffline: "活动下线了呢，请查看其他活动吧！",
        interceptTextNotStart: "活动还没正式开始呢，请等活动开始了再来查看吧！",
        interceptTextEnd: "活动结束了呢，请查看其他活动吧！",
        isShowBanner: "1",
        hagglePlazaSharePic: "",
        haggleSharePic: "",
        mainTitle: "",
        helpOthersEveryDay: "",
        startTime: "",
        endTime: "",
        activityTime: [],
        type: 8,
        goodsExpirationTime: "",
        shareButton: "1",
        analogButton: "1",
        participateInTimes: "",
        boostMode: "2",
        activityValue: "",
        firstEntry: 1,
        activityOthersHelp: "",
        helpNewUsers: "2",
        templateId: "",
        isJumpWechatQrCode: "",
        customerBaseId: "",
      },
      isClear: false,
      loading: false,
      isFooter: false,
      boxLoading: false,
      selectLoading: false,
      templateList: [],
      chatGroupList: [],
      groupData: {},
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {
        title: [{ required: true, message: "请输入活动名称" }],
        templateId: [{ required: true, message: "请选择千人千面模板" }],
        mainTitle: [{ required: true, message: "请输入砍价广场主标题" }],
        subTitle: [{ required: true, message: "请输入砍价广场副标题" }],
        hagglePlazaShareTitle: [
          { required: true, message: "请输入盲盒活动分享微信聊天标题" },
        ],
        isJumpWechatQrCode: [{ required: true, message: "请选择" }],
        haggleShareTitle: [
          { required: true, message: "请输入盲盒活动分享海报标题" },
        ],
        hagglePlazaSharePic: [
          { required: true, message: "请选择盲盒活动分享微信聊天图片" },
        ],
        haggleSharePic: [
          { required: true, message: "请选择盲盒活动分享海报图片" },
        ],
        userDayHelpTime: [
          { required: true, message: "请输入活动内同一用户每天最多可助力几次" },
        ],
        interceptTextNotStart: [
          { required: true, message: "请输入活动未开始拦截文案" },
        ],
        interceptTextOffline: [
          { required: true, message: "请输入活动下线拦截文案" },
        ],
        interceptTextEnd: [
          { required: true, message: "请输入活动结束拦截文案" },
        ],
        maxDrawNumber: [{ required: true, message: "请输入" }],
        userActivityHelpTime: [{ required: true, message: "请输入" }],
        participateInTimes: [
          { required: true, message: "请输入活动可参与抽盲盒次数" },
        ],
        guidePartake: [{ required: true, message: "请选择工作人员是否可参与" }],
        isShowBanner: [{ required: true, message: "请选择活动banner是否展示" }],
        coverImage: [{ required: true, message: "请选择活动banner" }],
        shareButton: [{ required: true, message: "请选择是否开启分享领次数" }],
        firstEntry: [
          { required: true, message: "请输入用户首次进入可获得的活动参与次数" },
        ],
        activityOthersHelp: [
          { required: true, message: "请输入活动内可被他人助力次数" },
        ],
        activityValue: [
          {
            required: true,
            validator: (rule, value, callback) => {
              if (this.form.shareButton == 2) {
                if (value <= 0) {
                  callback(new Error("数值必须大于0"));
                } else if (!/(^[1-9]\d*$)/.test(value)) {
                  callback(new Error("数值必须为正整数"));
                } else {
                  callback();
                }
              } else {
                callback();
              }
            },
            trigger: "blur",
          },
        ],
        goodsExpirationTime: [
          {
            required: true,
            validator: (rule, value, callback) => {
              let time = moment(this.form.endTime).valueOf();
              if (moment(value).valueOf() < time) {
                callback(
                  new Error("盲盒活动商品领取过期时间必须大于活动结束时间")
                );
              } else {
                callback();
              }
            },
            trigger: "change",
          },
        ],
        analogButton: [{ required: true, message: "请选择是否开启模拟抽" }],
        boostMode: [{ required: true, message: "请选择用户助力模式" }],
        activityStatus: [{ required: true, message: "请选择activityStatus" }],
        activityTime: [{ required: true, message: "请选择活动时间" }],
        activityRule: [{ required: true, message: "请输入活动规则" }],
        helpOthersEveryDay: [
          { required: true, message: "请输入每日可被他人助力的次数" },
        ],
        empty: [],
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
        this.getActivityDetails();
      }
      this.getListTemplate();
      this.getListCustomerBaseGroup();
    },
    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          delete this.form.activityTime;
          this.form.activityValue =
            this.form.shareButton == 2 ? this.form.activityValue : 0;
          subapi._w.activityManage.addOrUpActivity(this.form).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.$emit("closeForm", true);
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
    // 获取活动详情
    getActivityDetails() {
      this.boxLoading = true;
      subapi._w.activityManage
        .getActivityDetails({ id: this.form.id })
        .then((res) => {
          if (res.err === 0) {
            let rs = res.data;
            this.form = rs;
            this.$set(
              this.form,
              "activityTime",
              rs.startTime && rs.endTime ? [rs.startTime, rs.endTime] : []
            );
            this.boxLoading = false;
          }
        });
    },
    //获取千人千面模板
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
    changeTime(e) {
      if (e) {
        (this.form.startTime = e[0]), (this.form.endTime = e[1]);
      } else {
        (this.form.startTime = ""), (this.form.endTime = "");
      }
    },
    closeForm() {
      this.$emit("closeForm", true);
    },
    //单图片上传成功
    upAvatarSuccess(e, key) {
      this.$set(this.form, key, e);
    },
  },
  components: {
    xEditor,
    UpAvatar,
    TemDialog,
    GroupDialog
  },
};
</script>

<style scoped lang="scss">
.goods_main {
  padding: 0 28px;
  .title {
    padding: 10px 0;
  }
  .tab_header {
    color: rgb(24, 144, 255);
    font-weight: 600;
    padding-bottom: 15px;
    margin: 15px 0;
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
    .bg_gary {
      background-color: #eeeeee;
      padding-left: 10px;
      border-radius: 4px;
    }
    .footer {
      text-align: right;
      padding-right: 30px;
      margin-top: 15px;
      width: 100%;
      height: 80px;
      line-height: 64px;
      border-top: 1px solid #dcdfe6;
    }
  }
}
</style>
