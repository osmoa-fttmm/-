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
          <!-- <el-col :span="10" v-if="form.type != 1 || form.storeType != 1"> -->
          <el-col :span="10" v-if="form.newChoice != 2">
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
            v-if="form.type != 4 && form.type != 5 && form.newChoice != 2 && form.type != 9"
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
          <el-col :span="10" v-if="form.type == 3">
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
          <el-col :span="10" v-if="[2, 5].includes(form.type)">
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
            <el-form-item label="问卷星链接" prop="link">
              <el-input
                class="form_input"
                size="small"
                v-model="form.link"
                placeholder="请输入问卷星问卷链接"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item
              label="banner是否展示在最热活动列表中"
              prop="isShowBanner"
            >
              <el-radio-group v-model="form.isShowBanner">
                <el-radio label="1"> 是 </el-radio>
                <el-radio label="2"> 否 </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="10" v-if="form.type === 1">
            <el-form-item
              label="标题是否展示到小程序中"
              prop="isShowTitle"
            >
              <el-radio-group v-model="form.isShowTitle">
                <el-radio label="1"> 是 </el-radio>
                <el-radio label="2"> 否 </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="form.type === 1">
            <el-col :span="10">
              <el-form-item label="活动内可参与次数" prop="participateInTimes">
                <el-input
                  class="form_input"
                  size="small"
                  v-model.number="form.participateInTimes"
                  placeholder="请输入活动内可参与次数"
                ></el-input>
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
          </el-col>
          <el-col :span="24" v-if="form.type == 9">
            <el-form-item label="参与计算活跃项">
              <el-col :span="8">
                <el-select
                  size="small"
                  class="w100"
                  clearable
                  multiple
                  v-model="form.integralTypeArray"
                  placeholder="请选择活跃项名称"
                >
                  <el-option
                    v-for="ele in IntegralTypeSelect"
                    :key="ele.value"
                    :label="ele.label"
                    :value="ele.value"
                  >
                  </el-option>
                </el-select>
              </el-col>
            </el-form-item>
          </el-col>
          <el-col :span="10" v-if="form.type == 9">
              <el-form-item
                label="统计开始时间"
                prop="integralTopStart"
              >
                <div class="form_input">
                  <el-date-picker
                    v-model="form.integralTopStart"
                    type="datetime"
                    size="small"
                    placeholder="选择时间"
                    value-format="yyyy-MM-dd HH:mm:ss"
                  >
                  </el-date-picker>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="10" v-if="form.type == 9">
              <el-form-item
                label="统计结束时间"
                prop="integralTopEnd"
              >
                <div class="form_input">
                  <el-date-picker
                    v-model="form.integralTopEnd"
                    type="datetime"
                    size="small"
                    placeholder="选择时间"
                    value-format="yyyy-MM-dd HH:mm:ss"
                  >
                  </el-date-picker>
                </div>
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
          <!-- <el-col :span="22">
            <el-form-item label="请选择活动门店" prop="storeType">
              <el-col :span="24">
                <el-radio-group v-model="form.storeType">
                  <el-radio label="1"> 全部门店 </el-radio>
                  <el-radio label="2"> 指定门店 </el-radio>
                </el-radio-group>
              </el-col>
              <el-col :span="24" v-if="form.storeType == 2">
                <div>
                  <el-form-item label="指定门店" prop="storeIds">
                    <el-select
                      size="small"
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
          </el-col> -->
          <el-col :span="24" v-if="form.type === 1">
            <el-form-item label="每天一个用户最多抽奖次数:" prop="luckyDraw">
              <el-col :span="24">
                <el-radio-group v-model="form.luckyDraw">
                  <el-radio label="1"> 不限 </el-radio>
                  <el-radio label="2"> 限制次数 </el-radio>
                </el-radio-group>
              </el-col>
              <el-col :span="10" v-if="form.luckyDraw == 2">
                <!-- <p>抽奖次数值</p> -->
                <div>
                  <el-form-item label="抽奖次数值" prop="luckyDrawCount">
                    <el-input
                      class="form_input"
                      size="small"
                      v-model.number="form.luckyDrawCount"
                      placeholder="请输入抽奖次数"
                    ></el-input>
                  </el-form-item>
                </div>
              </el-col>
            </el-form-item>
            <!-- <el-form-item label="工作人员是否可参与" prop="guidePartake">
              <el-col :span="24">
                <el-radio-group v-model="form.guidePartake">
                  <el-radio label="1"> 可参与 </el-radio>
                  <el-radio label="2"> 不可参与 </el-radio>
                </el-radio-group>
              </el-col>
            </el-form-item> -->
          </el-col>
          <el-col :span="24" v-if="[1, 3].includes(form.type)">
            <el-form-item label="工作人员是否可参与" prop="guidePartake">
              <el-radio-group v-model="form.guidePartake">
                <el-radio label="1"> 可参与 </el-radio>
                <el-radio label="2"> 不可参与 </el-radio>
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
          <el-col :span="24" v-if="form.type === 1">
            <el-form-item label="抽奖文字颜色" prop="luckyDrawFont">
              <el-color-picker v-model="form.luckyDrawFont"></el-color-picker>
            </el-form-item>
          </el-col>
          <el-col
            :span="24"
            v-if="form.type != 5 && form.type != 3 && form.type != 4 && form.type !=9"
          >
            <el-form-item :label="fontTitle" prop="myFont">
              <el-color-picker v-model="form.myFont"></el-color-picker>
            </el-form-item>
          </el-col>
          <el-col :span="10" v-if="form.type == 1">
            <el-form-item label="抽奖活动分享海报标题" prop="haggleShareTitle">
              <el-input
                class="form_input"
                size="small"
                v-model="form.haggleShareTitle"
                placeholder="请输入抽奖活动分享海报标题"
              ></el-input>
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
          <el-col :span="6" v-if="form.type === 1">
            <el-form-item label="圆盘图(尺寸600*600)" prop="diskImage">
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'diskImage')"
                :value="form.diskImage"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6" v-if="form.type === 1">
            <el-form-item label="抽奖指针图(尺寸154*204)" prop="goImage">
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'goImage')"
                :value="form.goImage"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              :label="
                form.type == 5
                  ? '活动背景图(尺寸750*242)'
                  : form.type == 9
                  ? '活动背景图(尺寸750*640)'
                  : '活动背景图(尺寸750*1624)'
              "
              prop="insideChart"
            >
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'insideChart')"
                :value="form.insideChart"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6" v-if="form.type == 2 || form.type == 3 || form.type ==9">
            <el-form-item
              :label="
                form.type == 2
                  ? '点赞背景图(尺寸750*1624)'
                  : '海报图片(尺寸:520*572,注:572为最高高度,可减小)'
              "
              prop="praiseImage"
            >
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'praiseImage')"
                :value="form.praiseImage"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              :label="ActivityType[form.type] + '分享图(尺寸660*528)'"
              prop="shareImage"
            >
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'shareImage')"
                :value="form.shareImage"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6" v-if="form.type == 1">
            <el-form-item
              label="抽奖活动分享海报图片(尺寸:520*572,注:572为最高高度,可减小)"
              prop="haggleSharePic"
            >
              <UpAvatar
                :action="$baseUrl + 'core/sys/upload'"
                @input="upAvatarSuccess($event, 'haggleSharePic')"
                :value="form.haggleSharePic"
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
        <img
          style="width: 375px; height: 812px; margin: 0 auto"
          src="../../../assets/imgs/example.png"
          alt=""
        />
      </el-dialog>
      <TemDialog ref="temDialogRef" />
      <GroupDialog ref="groupDialogRef" :groupData="groupData"/>
    </div>
  </div>
</template>

<script>
import moment from "moment";
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import xEditor from "@/xtcomponents/xtComps/xEditor";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";
import GroupDialog from "@/xtcomponents/DrawDialog/wxGroupDialog.vue"
import { ActivityType,IntegralTypeSelect } from "@/utils/formatterConfig";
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
        newChoice: "",
        timeType: "2",
        isJumpWechatQrCode: "",
        activityStatus: "1",
        integralTopEnd: "",
        integralTopStart:"",
        integralTypeArray:[],
        integralType:'',
        isShowTitle: "2"
      },
      ActivityType,
      IntegralTypeSelect,
      loading: false,
      isFooter: false,
      imgDialog: false,
      isClear: false,
      selectLoading: false,
      boxLoading: false,
      templateList: [],
      chatGroupList: [],
      groupData:{},
      ruleTitle: {
        1: "抽奖规则描述",
        2: "集赞规则描述",
        3: "拉新规则描述",
        4: "排行榜规则描述",
        5: "该问卷的活动规则",
        9:"活跃排行榜规则描述"
      },
      timeTitle: {
        1: "抽奖活动时间",
        2: "集赞活动时间",
        3: "拉新活动时间",
        4: "排行榜活动时间",
        5: "问卷开始结束时间",
        9: "活跃排行榜开始结束时间"
      },
      //表单校验规则
      formRules: {
        activityTime: [{ required: true, message: "请选择活动时间" }],
        title: [{ required: true, message: "请输入活动标题" }],
        luckyDrawCount: [
          { required: true, message: "请输入抽奖次数" },
          { min: 1, type: "number", message: "抽奖次数必须为数字值且值大于0" },
        ],
        activityValue: [
          { required: true, message: "请输入具体数量" },
          { min: 1, type: "number", message: "数值必须为数字值且值大于0" },
        ],
        integralValue: [
          { required: true, message: "请输入珍珠币数量" },
          {
            min: 0,
            type: "number",
            message: "珍珠币数量必须为数字值且值大于0",
          },
        ],
        startTime: [{ required: true, message: "请选择开始时间" }],
        isJumpWechatQrCode: [{ required: true, message: "请选择" }],
        guidePartake: [{ required: true, message: "请选择工作人员是否可参与" }],
        timeType: [{ required: true, message: "请选择问卷时间" }],
        storeType: [{ required: true, message: "请选择活动门店" }],
        endTime: [{ required: true, message: "请选择结束时间" }],
        coverImage: [{ required: true, message: "请选择活动banner图" }],
        diskImage: [{ required: true, message: "请选择圆盘图" }],
        goImage: [{ required: true, message: "请选择抽奖指针图" }],
        praiseImage: [{ required: true, message: "请选点赞背景图" }],
        insideChart: [{ required: true, message: "请选择内部图" }],
        shareImage: [{ required: true, message: "请选择集赞分享图" }],
        templateId: [{ required: true, message: "请选择千人千面模板" }],
        haggleSharePic: [
          { required: true, message: "请选择抽奖活动分享海报图片" },
        ],
        praise_image: [{ required: true, message: "请上传海报图" }],
        luckyDraw: [{ required: true, message: "请选择抽奖次数" }],
        participateInTimes: [
          { required: true, message: "请输入活动内可参与次数" },
        ],
        isShowBanner: [
          { required: true, message: "请选择banner是否展示在最热活动列表中" },
        ],
        goodsExpirationTime: [
          {
            required: true,
            validator: (rule, value, callback) => {
              let time = moment(this.form.endTime).valueOf();
              if (moment(value).valueOf() < time) {
                callback(new Error("活动商品领取过期时间必须大于活动结束时间"));
              } else {
                callback();
              }
            },
            trigger: "change",
          },
        ],
        luckyDrawFont: [{ required: true, message: "请选择抽奖文字颜色" }],
        myFont: [{ required: true, message: "请选择我的珍珠币字体颜色" }],
        activityRule: [{ required: true, message: "请输入活动规则" }],
        link: [{ required: true, message: "请输入问卷调查外链" }],
        haggleShareTitle: [
          { required: true, message: "请输入抽奖活动分享海报标题" },
        ],
        reissueExplain: [
          { required: true, message: "请输入补签成功文字说明" },
          { max: 24, message: "不能超过 24 个字符", trigger: "blur" },
        ],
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
        9: "活跃排行榜标题"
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
      console.log('init')

      this.form.type = this.actParams.type;
      if (this.actParams.type == 3) {
        this.form.newChoice = this.actParams.newChoice;
      }
      if (this.actParams.id !== "s") {
        this.form.id = this.actParams.id;
        this.getActivityDetails();
      }
      if(this.form.type == '9' || this.form.type == 9){
        console.log(this.form.integralType);
        this.form.integralTypeArray = this.form.integralType.split(",");
      }
      this.getListCustomerBaseGroup();
      this.getListTemplate();
      // this.$message.success(this.form.integralType);
    },
    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          delete this.form.activityTime;
          if(this.form.type == 9){
            this.form.integralType = this.form.integralTypeArray.join(",");
          }
          // delete this.form.integralTypeArray;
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
      console.log('getActivityDetails')
      subapi._w.activityManage
        .getActivityDetails({ id: this.form.id })
        .then((res) => {
          if (res.err === 0) {
            let rs = res.data;
            if(rs.type == '9' || rs.type == 9){
              rs.integralTypeArray = rs.integralType.split(",");
            }
            console.log(rs);
            this.form = rs;
            // if(this.form.type == 9){
            //   // 1,2,3  => [1,2,3]
            //   this.form.integralType = this.form.integralType.split(",");
            // }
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
    seeGroupConfig(){
      if(this.form.customerBaseId){
        let item = this.chatGroupList.find(ele=>ele.value === this.form.customerBaseId);
        this.groupData = item;
        this.$refs.groupDialogRef.openDialog();
      }else{
        this.$message.error("请先选择群组");
      }
    },
    seeTemConfig() {
      if (this.form.templateId) {
        this.$refs.temDialogRef.openDialog(this.form.templateId);
      } else {
        this.$message.error("请先选择模板");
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
    .tab_header {
      width: 100%;
      height: 56px;
      line-height: 56px;
      margin-bottom: 15px;
      border-bottom: 1px solid #eee;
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
