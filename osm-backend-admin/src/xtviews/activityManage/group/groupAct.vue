<template>
  <div class="goods_main">
    <div class="title">拼团活动</div>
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
            <el-col :span="8">
              <el-form-item
                label="拼团广场分享标题"
                prop="hagglePlazaShareTitle"
              >
                <el-input
                  class="form_input"
                  size="small"
                  v-model="form.hagglePlazaShareTitle"
                  placeholder="请输入"
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="拼团分享标题" prop="haggleShareTitle">
                <el-input
                  class="form_input"
                  size="small"
                  v-model="form.haggleShareTitle"
                  placeholder="请输入"
                ></el-input>
              </el-form-item>
            </el-col>
          </el-col>
          <el-col :span="8">
            <el-form-item
              label="拼团广场分享图 (尺寸660*528)"
              prop="hagglePlazaSharePic"
            >
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'hagglePlazaSharePic')"
                :value="form.hagglePlazaSharePic"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item
              label="拼团分享图 (尺寸660*528)"
              prop="haggleSharePic"
            >
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'haggleSharePic')"
                :value="form.haggleSharePic"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item
              label="拼团商品分享页面商品背景图(尺寸686*631)"
              prop="productSharePic"
            >
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'productSharePic')"
                :value="form.productSharePic"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <div class="tab_header">拼团助力配置</div>
          </el-col>
          <el-col :span="10">
            <el-form-item
              label="活动内拼团可参与团数"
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
          <el-col :span="24">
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
          <!-- 内部banner对象 -->
          <el-col :span="24">
            <el-form-item label="最热banner专区(可多个,尺寸686*320)">
              <el-row :gutter="20" class="bannerbox">
                <el-col
                  :span="5"
                  v-for="(item, index) in form.activityCarouselList"
                  :key="index"
                >
                  <el-col :span="24">
                    <el-form-item :label="'banner图' + (index + 1)">
                      <UpAvatar
                        :action="$baseUrl + 'core/sys/upload'"
                        @input="upAvatarSuccess1($event, index)"
                        :value="item.url"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="24">
                    <el-form-item label="跳转链接">
                      <el-input
                        size="small"
                        v-model="item.link"
                        placeholder="请输入跳转链接"
                      ></el-input>
                    </el-form-item>
                  </el-col>
                </el-col>
                <el-col :span="24" class="addbanner">
                  <span @click="addbanner"
                    >新增Banner <i class="el-icon-circle-plus-outline"></i
                  ></span>
                </el-col>
              </el-row>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="拼团活动上下线" prop="activityStatus">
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
        productShareTitle: "拼！xxxxxxxx商品名",
        hagglePlazaShareTitle: "挑选想拼的东西吧！",
        haggleShareTitle: "小伙伴们帮我拼拼拼！",
        interceptTextOffline: "活动下线了呢，请查看其他活动吧！",
        interceptTextNotStart: "活动还没正式开始呢，请等活动开始了再来查看吧！",
        interceptTextEnd: "活动结束了呢，请查看其他活动吧！",
        isShowBanner: "1",
        startTime: "",
        endTime: "",
        productSharePic: "",
        activityTime: [],
        type: 7,
        templateId:"",
        goodsExpirationTime: "",
        isJumpWechatQrCode: "",
        customerBaseId: "",
        activityCarouselList: [
          {
            link: "", //外链
            type: 1,
            url: "", //图片地址
          },
        ],
      },
      isClear: false,
      loading: false,
      isFooter: false,
      chatGroupList: [],
      groupData: {},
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
        hagglePlazaShareTitle: [
          { required: true, message: "请输入拼团广场分享标题" },
        ],
        haggleShareTitle: [{ required: true, message: "请输入拼团分享标题" }],
        insideChart: [{ required: true, message: "请选择商品展示橱窗" }],
        hagglePlazaSharePic: [
          { required: true, message: "请选择拼团广场分享图" },
        ],
        isJumpWechatQrCode: [{ required: true, message: "请选择" }],
        productSharePic: [
          { required: true, message: "请选择拼团商品分享页面商品背景图" },
        ],
        haggleSharePic: [{ required: true, message: "请选择拼团分享图" }],
        userDayHelpTime: [
          { required: true, message: "请输入每天拼团可助力次数" },
        ],
        userActivityHelpTime: [
          {
            required: true,
            message: "请输入活动内拼团可参与团数",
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
        goodsExpirationTime: [
          {
            required: true,
            validator: (rule, value, callback) => {
              let time = moment(this.form.endTime).valueOf();
              if (moment(value).valueOf() < time) {
                callback(
                  new Error("拼团活动商品领取过期时间必须大于活动结束时间")
                );
              } else {
                callback();
              }
            },
            trigger: "change",
          },
        ],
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
          this.$message.error("请校验表单项!");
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
    //新增banner
    addbanner() {
      let isEmpty = this.form.activityCarouselList.every((ele) => ele.url);
      if (isEmpty) {
        let obj = {
          link: "",
          type: 1,
          url: "",
        };
        this.form.activityCarouselList.push(obj);
      } else {
        this.$message.error("请先上传上一张banner再新增!");
      }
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
    upAvatarSuccess1(e, key) {
      this.form.activityCarouselList[key].url = e;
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
  .bannerbox {
    border: 1px solid #dcdfe6;
    border-radius: 5px;
    padding: 0 15px 10px;
    box-sizing: border-box;
  }
  .addbanner {
    text-align: center;
    span {
      color: #606266;
      cursor: pointer;
      font-weight: 600;
      i {
        color: rgb(24, 144, 255);
      }
    }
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
