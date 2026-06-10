<template>
  <div class="goods_main">
    <div class="title">砍价活动</div>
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
                    placeholder="请选择模板"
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
            <div class="tab_header">界面配置</div>
            <el-col :span="10">
              <el-form-item label="砍价广场主标题" prop="mainTitle">
                <el-input
                  class="form_input"
                  size="small"
                  v-model="form.mainTitle"
                  placeholder="请输入"
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="砍价广场副标题" prop="subTitle">
                <el-input
                  class="form_input"
                  size="small"
                  v-model="form.subTitle"
                  placeholder="请输入"
                ></el-input>
              </el-form-item>
            </el-col>
          </el-col>
          <el-col :span="10">
            <el-form-item label="砍价广场分享标题" prop="hagglePlazaShareTitle">
              <el-input
                class="form_input"
                size="small"
                v-model="form.hagglePlazaShareTitle"
                placeholder="请输入"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="砍价分享标题" prop="haggleShareTitle">
              <el-input
                class="form_input"
                size="small"
                v-model="form.haggleShareTitle"
                placeholder="请输入"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="已砍次数展示" prop="showGetNum">
              <el-radio-group v-model="form.showGetNum">
                <el-radio :label="0"> 不展示 </el-radio>
                <el-radio :label="1"> 展示 </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="7">
            <el-form-item label="商品展示橱窗 (尺寸335*750)" prop="insideChart">
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'insideChart')"
                :value="form.insideChart"
              />
            </el-form-item>
          </el-col>
          <el-col :span="7">
            <el-form-item
              label="砍价广场分享图 (尺寸660*528)"
              prop="hagglePlazaSharePic"
            >
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'hagglePlazaSharePic')"
                :value="form.hagglePlazaSharePic"
              />
            </el-form-item>
          </el-col>
          <el-col :span="7">
            <el-form-item
              label="砍价分享图 (尺寸660*528)"
              prop="haggleSharePic"
            >
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'haggleSharePic')"
                :value="form.haggleSharePic"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <div class="tab_header">助力配置</div>
          </el-col>
          <el-col :span="10">
            <el-form-item label="每天砍价可助力次数" prop="userDayHelpTime">
              <el-input
                class="form_input"
                size="small"
                type="number"
                v-model="form.userDayHelpTime"
                placeholder="请输入"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item
              label="活动内砍价可助力次数"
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
            <el-form-item label="砍价活动上下线" prop="activityStatus">
              <el-radio-group v-model="form.activityStatus">
                <el-radio label="1"> 上线 </el-radio>
                <el-radio label="2"> 下线 </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="20">
            <el-form-item label="注意事项" prop="noticeStr">
              <x-editor
                v-model="form.noticeStr"
                :isClear="isClear"
                editorClass="noticeStr1"
              ></x-editor>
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
        mainTitle: "好友助力特价领取",
        subTitle: "全场特价：快来挑选你喜欢的商品吧",
        showGetNum: 0,
        hagglePlazaShareTitle: "特价好礼等你来拿！",
        haggleShareTitle: "小伙伴们帮我砍砍砍！",
        interceptTextOffline: "活动下线了呢，请查看其他活动吧！",
        interceptTextNotStart: "活动还没正式开始呢，请等活动开始了再来查看吧！",
        interceptTextEnd: "活动结束了呢，请查看其他活动吧！",
        isShowBanner: "1",
        startTime: "",
        endTime: "",
        activityTime: [],
        type: 6,
        isJumpWechatQrCode: "",
        customerBaseId: "",
        templateId: "",
      },
      chatGroupList: [],
      groupData: {},
      isClear: false,
      loading: false,
      isFooter: false,
      boxLoading: false,
      selectLoading: false,
      templateList: [],
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {
        title: [{ required: true, message: "请输入活动名称" }],
        mainTitle: [{ required: true, message: "请输入砍价广场主标题" }],
        subTitle: [{ required: true, message: "请输入砍价广场副标题" }],
        hagglePlazaShareTitle: [
          { required: true, message: "请输入砍价广场分享标题" },
        ],
        isJumpWechatQrCode: [{ required: true, message: "请选择" }],
        haggleShareTitle: [{ required: true, message: "请输入砍价分享标题" }],
        showGetNum: [{ required: true, message: "请选择已砍次数是否展示" }],
        insideChart: [{ required: true, message: "请选择商品展示橱窗" }],
        hagglePlazaSharePic: [
          { required: true, message: "请选择砍价广场分享图" },
        ],
        haggleSharePic: [{ required: true, message: "请选择砍价分享图" }],
        userDayHelpTime: [
          { required: true, message: "请输入每天砍价可助力次数" },
        ],
        userActivityHelpTime: [
          {
            required: true,
            validator: (rule, value, callback) => {
              if (value < this.form.userDayHelpTime) {
                callback(
                  new Error("活动内砍价可助力次数不能小于每天砍价可助力次数")
                );
              } else {
                callback();
              }
            },
            trigger: "change",
          },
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
        isShowBanner: [{ required: true, message: "请选择活动banner是否展示" }],
        coverImage: [{ required: true, message: "请选择活动banner" }],
        activityStatus: [{ required: true, message: "请选择activityStatus" }],
        activityTime: [{ required: true, message: "请选择活动时间" }],
        noticeStr: [{ required: true, message: "请输入注意事项" }],
        activityRule: [{ required: true, message: "请输入活动规则" }],
        templateId: [{ required: true, message: "请选择千人千面模板" }],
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
    addHelp() {
      let obj = { price: "", id: new Date().getTime() };
      this.form.nums.push(obj);
    },
    changeTime(e) {
      if (e) {
        (this.form.startTime = e[0]), (this.form.endTime = e[1]);
      } else {
        (this.form.startTime = ""), (this.form.endTime = "");
      }
    },
    seeTemConfig() {
      if (this.form.templateId) {
        this.$refs.temDialogRef.openDialog(this.form.templateId);
      } else {
        this.$message.error("请先选择模板");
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
    GroupDialog,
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
