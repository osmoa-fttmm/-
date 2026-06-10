<template>
  <div class="addAdvert_main">
    <div class="title">新增广告</div>
    <div class="container">
      <el-form
        ref="submitForm"
        :model="form"
        :rules="formRules"
        label-width="190px"
        label-position="top"
      >
        <el-tabs tab-position="right" @tab-click="tabChange">
          <el-tab-pane label="基础设置">
            <div class="tab_box">
              <div class="tab_header">基础设置</div>
              <el-row>
                <el-col :span="13">
                  <el-form-item label="开屏广告名称:" prop="name">
                    <el-input
                      size="small"
                      v-model="form.name"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="13">
                  <el-form-item label="自动关闭时长:" prop="duration">
                    <el-col :span="22">
                      <el-input
                        type="number"
                        size="small"
                        v-model.number="form.duration"
                        placeholder="请输入"
                      ></el-input>
                    </el-col>
                    <el-col :span="1" :offset="1">秒</el-col>
                  </el-form-item>
                </el-col>
                <el-col :span="13">
                  <el-form-item label="开始结束时间" prop="activityTime">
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
                  </el-form-item>
                </el-col>
                <el-col :span="13">
                  <el-form-item label="导航栏样式:" prop="navigationBarStyle">
                    <el-radio-group v-model="form.navigationBarStyle">
                      <div class="radioBox">
                        <el-radio label="1">
                          <img src="../../../assets/imgs/nav_white.png" />
                        </el-radio>
                      </div>
                      <div class="radioBox">
                        <el-radio label="2">
                          <img src="../../../assets/imgs/nav_black.png" />
                        </el-radio>
                      </div>
                    </el-radio-group>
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
                      <el-button
                        type="primary"
                        size="mini"
                        @click="seeTemConfig"
                        >查看模板配置</el-button
                      >
                    </el-col>
                  </el-form-item>
                </el-col>
                <el-col :span="13">
                  <el-form-item label="备注:">
                    <el-input
                      type="textarea"
                      size="small"
                      v-model="form.notes"
                      placeholder="请输入备注"
                    ></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>
          </el-tab-pane>
          <el-tab-pane label="跳转链接按钮设置">
            <div class="tab_box">
              <div class="tab_header">跳转链接按钮设置</div>
              <el-row>
                <el-col :span="13">
                  <el-form-item label="是否展示:" prop="jumpShow">
                    <el-radio-group
                      v-model="form.jumpShow"
                      @change="changeRadio"
                    >
                      <el-radio label="1"> 展示 </el-radio>
                      <el-radio label="2"> 不展示 </el-radio>
                    </el-radio-group>
                  </el-form-item>
                  <p style="color: rgba(0, 0, 0, 0.45); font-size: 14px">
                    如果选择不展示，则只有开屏广告，没有跳转的具体界面，点击“跳过”或者是等待开屏广告结束都会进入首页“粉圈”
                  </p>
                </el-col>
                <el-col :span="10" :offset="1">
                  <div style="margin-top: 30px">
                    <img
                      style="width: 375px; height: 96px"
                      src="../../../assets/imgs/exampleBtn.png"
                    />
                  </div>
                </el-col>
                <el-col :span="13">
                  <el-form-item
                    label="字体颜色 (字体大小17px):"
                    :prop="form.jumpShow == '1' ? 'jumpFontColor' : ''"
                  >
                    <el-color-picker
                      v-model="form.jumpFontColor"
                    ></el-color-picker>
                  </el-form-item>
                </el-col>
                <el-col :span="13">
                  <el-form-item
                    label="背景颜色 (按钮大小218px*48px):"
                    :prop="form.jumpShow == '1' ? 'jumpBackgroundColor' : ''"
                  >
                    <el-color-picker
                      v-model="form.jumpBackgroundColor"
                    ></el-color-picker>
                  </el-form-item>
                </el-col>
                <el-col :span="13">
                  <el-form-item
                    label="按钮标题:"
                    :prop="form.jumpShow == '1' ? 'jumpTitle' : ''"
                  >
                    <el-input
                      size="small"
                      v-model="form.jumpTitle"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="13">
                  <el-form-item label="跳转链接:">
                    <el-input
                      size="small"
                      v-model="form.jumpLink"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>
          </el-tab-pane>
          <el-tab-pane label="跳过按钮设置">
            <div class="tab_box">
              <div class="tab_header">跳过按钮设置</div>
              <el-row>
                <el-col :span="13">
                  <el-form-item label="是否展示:" prop="skipShow">
                    <el-radio-group
                      v-model="form.skipShow"
                      @change="changeRadio"
                    >
                      <el-radio label="1"> 展示 </el-radio>
                      <el-radio label="2"> 不展示 </el-radio>
                    </el-radio-group>
                  </el-form-item>
                  <p style="color: rgba(0, 0, 0, 0.45); font-size: 14px">
                    默认为必须展示，不展示不符合小程序运营要求，有被警告举报的风险！！！！！
                  </p>
                </el-col>
                <el-col :span="10" :offset="1">
                  <div style="margin-top: 30px">
                    <img
                      style="width: 375px; height: 96px"
                      src="../../../assets/imgs/jumpBtn.png"
                    />
                  </div>
                </el-col>
                <el-col :span="13">
                  <el-form-item
                    label="字体颜色 (字体大小10px):"
                    :prop="form.skipShow == '1' ? 'skipFontColor' : ''"
                  >
                    <el-color-picker
                      v-model="form.skipFontColor"
                    ></el-color-picker>
                  </el-form-item>
                </el-col>
                <el-col :span="13">
                  <el-form-item
                    label="背景颜色 （按钮大小42px*20px ）:"
                    :prop="form.skipShow == '1' ? 'skipBackgroundColor' : ''"
                  >
                    <el-color-picker
                      v-model="form.skipBackgroundColor"
                    ></el-color-picker>
                  </el-form-item>
                </el-col>
                <el-col :span="13">
                  <el-form-item
                    label="按钮标题:"
                    :prop="form.skipShow == '1' ? 'skipTitle' : ''"
                  >
                    <el-input
                      size="small"
                      v-model="form.skipTitle"
                      placeholder="请输入"
                    ></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>
          </el-tab-pane>
          <el-tab-pane label="背景设置">
            <div class="tab_box">
              <div class="tab_header">跳过按钮设置</div>
              <el-row>
                <el-col :span="17">
                  <el-form-item
                    label="背景图 （建议375px*812px或同等比例，可选择2X大小图片，即750px*1624px，可避免某些机型模糊问题）:"
                    prop="backgroundImage"
                  >
                    <UpAvatar
                      :action="$baseUrl + 'core/sys/upload'"
                      @input="upAvatarSuccess($event, 'backgroundImage')"
                      :value="form.backgroundImage"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="2">
                  <el-button type="text" size="small" @click="imgDialog = true"
                    >查看示例</el-button
                  >
                </el-col>
              </el-row>
            </div>
          </el-tab-pane>
          <el-tab-pane label="发布选项">
            <div class="tab_box">
              <div class="tab_header">发布选项</div>
              <el-row>
                <el-col :span="13">
                  <el-form-item label="是否发布:" prop="releaseStatus">
                    <el-radio-group v-model="form.releaseStatus">
                      <el-radio label="1"> 发布 </el-radio>
                      <el-radio label="2"> 不发布 </el-radio>
                    </el-radio-group>
                  </el-form-item>
                  <p style="color: rgba(0, 0, 0, 0.45); font-size: 14px">
                    只能展示一个开屏广告，选择发布会顶替掉现有的开屏广告
                  </p>
                </el-col>
              </el-row>
            </div>
          </el-tab-pane>
        </el-tabs>
      </el-form>
      <div class="footer" v-if="isFooter">
        <el-button size="small" @click="cancle">取 消</el-button>
        <el-button
          type="primary"
          size="small"
          :loading="loading"
          @click="submitForm"
          >{{ loading ? "提交中 ..." : "确 定" }}</el-button
        >
      </div>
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
    </div>
    <TemDialog ref="temDialogRef" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";
export default {
  props: {},
  data() {
    const checkDuration = (rule, value, callback) => {
      if (!value) {
        return callback(new Error("时长不能为空"));
      }
      if (value > 5) {
        callback(new Error("必须小于5秒"));
      } else {
        callback();
      }
    };
    return {
      id: "", //规则id
      form: {
        navigationBarStyle: "1",
        jumpFontColor: "",
        jumpBackgroundColor: "",
        jumpTitle: "",
        jumpShow: "1",
        skipShow: "1",
        skipFontColor: "",
        skipBackgroundColor: "",
        skipTitle: "",
        templateId: "",
        startTime: "",
        endTime: "",
        activityTime: [],
      },
      templateList: [],
      loading: false,
      isFooter: false,
      imgDialog: false,
      selectLoading: false,
      //表单校验规则
      formRules: {
        name: [{ required: true, message: "请输入开屏广告名称" }],
        duration: [
          { required: true, validator: checkDuration, trigger: "blur" },
        ],
        activityTime: [{ required: true, message: "请选择开始结束时间" }],
        navigationBarStyle: [{ required: true, message: "请选择导航栏样式" }],
        jumpShow: [
          { required: true, message: "请选择跳转链接按钮展示或不展示" },
        ],
        jumpFontColor: [{ required: true, message: "请选择字体颜色" }],
        jumpBackgroundColor: [{ required: true, message: "请选择背景颜色" }],
        jumpTitle: [
          { required: true, message: "请输入按钮标题" },
          { max: 9, message: "不能超过 9 个字符", trigger: "blur" },
        ],
        skipShow: [{ required: true, message: "请选择跳过按钮展示或不展示" }],
        skipFontColor: [{ required: true, message: "请选择字体颜色" }],
        skipBackgroundColor: [{ required: true, message: "请选择背景颜色" }],
        skipTitle: [
          { required: true, message: "请输入按钮标题" },
          { max: 4, message: "不能超过 4 个字符", trigger: "blur" },
        ],
        backgroundImage: [
          { required: true, message: "请选择背景图", trigger: "change" },
        ],
        releaseStatus: [{ required: true, message: "请选择发布或不发布" }],
        templateId: [{ required: true, message: "请选择千人千面模板" }],
      },
    };
  },
  computed: {},
  created() {
    this.init();
  },
  watch: {},
  methods: {
    init() {
      this.id = this.$route.params.id;
      if (this.id !== "s") {
        this.screenAdvertDetail();
      }
      this.getListTemplate();
    },
    //提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          delete this.form.activityTime;
          if (this.id !== "s") this.form.id = this.id;
          subapi._w.bannerManage.addOrUpScreenAdvert(this.form).then((res) => {
            if (res.err === 0) {
              this.loading = false;
              this.$message.success(res.msg);
              this.$router.push({ name: "bannerManage_advertising_index" });
            } else {
              this.$message.error(res.msg);
            }
          });
        } else {
          this.$message.error("请填写必填项!");
        }
      });
    },
    //获取开屏广告详情
    screenAdvertDetail() {
      subapi._w.bannerManage.screenAdvertDetail({ id: this.id }).then((res) => {
        let rs = res.data;
        this.form = rs;
        this.$set(
          this.form,
          "activityTime",
          rs.startTime && rs.endTime ? [rs.startTime, rs.endTime] : []
        );
      });
    },
    tabChange(e) {
      if (e.index == 4) {
        this.isFooter = true;
      } else {
        this.isFooter = false;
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
    changeTime(e) {
      if (e) {
        (this.form.startTime = e[0]), (this.form.endTime = e[1]);
      } else {
        (this.form.startTime = ""), (this.form.endTime = "");
      }
    },
    //单图片上传成功
    upAvatarSuccess(e, key) {
      this.$set(this.form, key, e);
    },
    changeRadio() {
      this.$refs.submitForm.clearValidate();
    },
    cancle() {
      this.$router.push({ name: "bannerManage_advertising_index" });
    },
  },
  components: {
    UpAvatar,
    TemDialog
  },
};
</script>

<style scoped lang="scss">
.addAdvert_main {
  padding: 0 28px;
  .title {
    padding: 10px 0;
  }
  .container {
    padding: 20px 14px;
    background-color: #fff;
    height: calc(100vh - 130px);
    position: relative;
    overflow-y: auto;
    .el-tabs {
      .tab_box {
        width: 97%;
        padding-left: 15px;
        .tab_header {
          width: 100%;
          height: 56px;
          line-height: 56px;
          margin-bottom: 15px;
          border-bottom: 1px solid #eee;
        }
        .radioBox {
          ::v-deep .el-radio__input {
            height: 88px;
            display: inline-block;
          }
          img {
            display: inline-block;
            width: 375px;
            height: 88px;
          }
        }
      }
    }
    .form_input {
      width: 100%;
    }
    .footer {
      position: absolute;
      text-align: right;
      padding-right: 30px;
      width: 100%;
      height: 80px;
      bottom: 0;
      left: 0;
      line-height: 64px;
      border-top: 1px solid #eee;
    }
    ::v-deep .imgDialog {
      .el-dialog__header {
        background-color: #fff !important;
      }
    }
  }
}
</style>
