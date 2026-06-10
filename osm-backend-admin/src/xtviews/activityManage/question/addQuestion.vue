<template>
  <div class="sign_main">
    <div class="title">活动配置</div>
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
        <el-row style="display: flex; flex-wrap: wrap">
          <el-col :span="10">
            <el-form-item :label="actTitle[form.type]" prop="title">
              <el-input
                class="form_input"
                size="small"
                v-model="form.title"
                :placeholder="`请输入${actTitle[form.type]}`"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10" v-if="form.type == 5">
            <el-form-item label="问卷时间" prop="timeType">
              <el-radio-group v-model="form.timeType">
                <el-radio label="1"> 不限时间 </el-radio>
                <el-radio label="2"> 限定开始结束时间 </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="10" v-if="form.timeType == 2">
            <el-form-item :label="timeTitle[form.type]" prop="activityTime">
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
          <el-col
            :span="10"
            v-if="form.type != 4 && form.type != 5 && form.newChoice != 2"
          >
            <el-form-item :label="activityValueTitle" prop="activityValue">
              <el-input
                class="form_input"
                size="small"
                v-model.number="form.activityValue"
                placeholder="请输入具体数量"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col
            :span="10"
            v-if="form.type != 1 && form.type != 4 && form.newChoice != 2"
          >
            <el-form-item :label="integralTitle" prop="integralValue">
              <el-input
                class="form_input"
                size="small"
                v-model.number="form.integralValue"
                placeholder="请输入珍珠币数量"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10" v-if="form.type == 5">
            <el-form-item prop="link">
              <span slot="label"
                >问卷星链接
                <!-- <span class="example" @click="showExample(1)"
                  >操作示例</span
                > -->
              </span>
              <el-input
                class="form_input"
                size="small"
                v-model="form.link"
                placeholder="请输入问卷星问卷链接"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10" v-if="form.type != 2">
            <el-form-item
              label="是否将该问卷展示在 '活动-最热活动区域'"
              prop="isShowBanner"
            >
              <el-radio-group v-model="form.isShowBanner">
                <el-radio label="1"> 是 </el-radio>
                <el-radio label="2"> 否 </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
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
          <el-col :span="24">
            <el-form-item label="企业微信客户群编组名称">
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
        </el-row>
        <el-row>
          <el-col :span="6" v-if="form.isShowBanner == 1">
            <el-form-item label="活动banner图(尺寸712*214)" prop="coverImage">
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'coverImage')"
                :value="form.coverImage"
              />
            </el-form-item>
          </el-col>
          <el-col :span="7">
            <el-form-item prop="insideChart">
              <span slot="label"
                >问卷活动界面背景图(尺寸750*242)
                <!-- <span class="example" @click="showExample">示例图片</span> -->
              </span>
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'insideChart')"
                :value="form.insideChart"
              />
            </el-form-item>
          </el-col>
          <el-col :span="9">
            <el-form-item prop="shareImage">
              <span slot="label"
                >问卷活动分享微信聊天所需分享图片(尺寸660*528)
                <!-- <span class="example">示例图片</span> -->
              </span>
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'shareImage')"
                :value="form.shareImage"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="20">
            <el-form-item :label="ruleTitle[form.type]" prop="activityRule">
              <x-editor
                v-model="form.activityRule"
                :isClear="isClear"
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
      <el-dialog
        :visible.sync="imgDialog"
        custom-class="imgDialog"
        width="450px"
      >
        <div style="width: 360px; height: 600px; margin: 0 auto">
          <img
            style="object-fit: contain; height: 100%; margin: 0 auto"
            :src="mapImgUrl[imgType]"
            alt=""
          />
        </div>
      </el-dialog>
    </div>
    <TemDialog ref="temDialogRef" />
    <GroupDialog ref="groupDialogRef" :groupData="groupData"/>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import xEditor from "@/xtcomponents/xtComps/xEditor";
import { ActivityType } from "@/utils/formatterConfig";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";
import GroupDialog from "@/xtcomponents/DrawDialog/wxGroupDialog.vue"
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
        activityTime: "1",
        startTime: "",
        endTime: "",
        activityTime: [],
        type: 1,
        timeType:"2",
        isShowBanner:'1',
        isJumpWechatQrCode: "",
        customerBaseId: "",
        newChoice: "",
        templateId:""
      },
      rfmTagList: [],
      tagList: [],
      templateList: [],
      chatGroupList: [],
      groupData:{},
      mapImgUrl: {
        1: "https://zfs.osmyxy.com/uat-dev/osmum-xcx/xcximg/register_bg.png",
      },
      imgType: "",
      ActivityType,
      loading: false,
      isFooter: false,
      imgDialog: false,
      isClear: false,
      boxLoading: false,
      selectLoading: false,
      storeOptions: [], //门店总数据
      storeList: [], //门店展示数据
      ruleTitle: {
        1: "抽奖规则描述",
        2: "集赞规则描述",
        3: "拉新规则描述",
        4: "排行榜规则描述",
        5: "该问卷的活动规则",
      },
      timeTitle: {
        1: "抽奖活动时间",
        2: "集赞活动时间",
        3: "拉新活动时间",
        4: "排行榜活动时间",
        5: "问卷开始结束时间",
      },
      //表单校验规则
      formRules: {
        activityTime: [{ required: true, message: "请选择活动时间" }],
        templateId: [{ required: true, message: "请选择千人千面模板" }],
        title: [{ required: true, message: "请输入活动标题" }],
        isJumpWechatQrCode: [{ required: true, message: "请选择" }],
        startTime: [{ required: true, message: "请选择开始时间" }],
        timeType: [{ required: true, message: "请选择问卷时间" }],
        endTime: [{ required: true, message: "请选择结束时间" }],
        coverImage: [{ required: true, message: "请选择活动banner图" }],
        insideChart: [{ required: true, message: "请选择内部图" }],
        shareImage: [{ required: true, message: "请选择集赞分享图" }],
        isShowBanner: [
          { required: true, message: "请选择banner是否展示在最热活动列表中" },
        ],
        activityRule: [{ required: true, message: "请输入活动规则" }],
        link: [{ required: true, message: "请输入问卷调查外链" }],
        empty: [],
      },
    };
  },
  computed: {
    integralTitle() {
      let str;
      if (this.form.type == 2) {
        str = "完成集赞活动奖励的珍珠币数量";
      } else if (this.form.type == 3) {
        str = "完成拉新活动后奖励的珍珠币";
      } else if (this.form.type == 5) {
        str = "完成问卷可获得的珍珠币数量";
      }
      return str;
    },
    actTitle() {
      return {
        1: "抽奖活动标题",
        2: "集赞活动标题",
        3:
          this.actParams.newChoice == 1
            ? "限时活动拉新标题"
            : "日常拉新活动标题",
        4: "排行榜标题",
        5: "问卷标题",
      };
    },
    activityValueTitle() {
      let str;
      if (this.form.type == 1) {
        str = "每次抽奖需要消耗的珍珠币";
      } else if (this.form.type == 2) {
        str = "完成集赞活动需要的点赞量";
      } else if (this.form.type == 3) {
        str = "完成拉新活动所需要的的拉新人数";
      }
      return str;
    },
    fontTitle() {
      let str;
      if (this.form.type == 1) {
        str = "我的珍珠币字体颜色";
      } else if (this.form.type == 2) {
        str = "当前集赞量文字颜色";
      }
      return str;
    },
  },
  created() {
    this.init();
  },
  watch: {},
  methods: {
    init() {
      this.form.type = this.actParams.type;
      if (this.actParams.type == 3) {
        this.form.newChoice = this.actParams.newChoice;
      }
      if (this.actParams.id !== "s") {
        this.form.id = this.actParams.id;
        this.getActivityDetails();
      }
      this.getListTemplate();
      this.getListCustomerBaseGroup();
      // this.getTagList();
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
    seeGroupConfig(){
      if(this.form.customerBaseId){
        let item = this.chatGroupList.find(ele=>ele.value === this.form.customerBaseId);
        this.groupData = item;
        this.$refs.groupDialogRef.openDialog();
      }else{
        this.$message.error("请先选择群组");
      }
    },
    showExample(type) {
      this.imgType = type;
      this.imgDialog = true;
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
    UpAvatar,
    xEditor,
    TemDialog,
    GroupDialog
  },
};
</script>

<style scoped lang="scss">
.sign_main {
  padding: 0 28px;
  .title {
    padding: 10px 0;
  }
  .tab_header {
    padding-bottom: 15px;
    margin-bottom: 10px;
    border-bottom: 1px solid #dcdfe6;
  }
  .container {
    padding: 20px 30px 0;
    background-color: #fff;
    height: calc(100vh - 130px);
    position: relative;
    .form_input {
      width: 80%;
    }
    .example {
      color: #169bd5;
      cursor: pointer;
    }
    .footer {
      text-align: right;
      padding-right: 30px;
      width: 100%;
      height: 80px;
      line-height: 64px;
      border-top: 1px solid #dcdfe6;
    }
    ::v-deep .imgDialog {
      .el-dialog__header {
        background-color: #fff !important;
      }
    }
  }
}
</style>
