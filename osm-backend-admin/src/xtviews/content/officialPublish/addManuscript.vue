<template>
  <div class="addManuscript_main">
    <div v-if="manuscriptDialog">
      <el-dialog
        :visible.sync="manuscriptDialog"
        width="1000px"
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
        >
          <el-form-item
            label="稿件图片,请选择一项作为封面图 (建议上传350*500或同比例图片)"
            prop="picture"
          >
            <UpImgs
              :action="$baseUrl + 'core/sys/upload'"
              :limit="9"
              @input="upImgSuccess($event, 'picture')"
              :value="imgVal"
              @on-setCoverImg="setCoverImg"
            />
          </el-form-item>
          <el-form-item label="稿件标题" prop="title">
            <el-input
              v-model="form.title"
              placeholder="请输入稿件标题"
              size="small"
            ></el-input>
          </el-form-item>
          <el-form-item label="正文1">
            <x-editor ref="content" v-model="form.content" :isClear="isClear"></x-editor>
          </el-form-item>
          <el-form-item label="上传视频1">
            <SingleVideo
              :action="$baseUrl + 'core/sys/upload'"
              @input="upSingleVideoSuccess($event, 'video')"
              :value="form.video"
            />
          </el-form-item>
          <el-form-item label="跳转按钮图片1(尺寸280*100)">
            <UpAvatar
              :action="$baseUrl + 'core/sys/upload'"
              @input="upAvatarSuccess($event, 'rankingPicture')"
              :value="form.rankingPicture"
            />
          </el-form-item>
          <el-form-item label="跳转按钮链接1">
            <el-input
              v-model="form.rankingLink"
              placeholder="请输入按钮链接"
              size="small"
            ></el-input>
          </el-form-item>

          <el-form-item label="正文2(图片)">
            <UpAvatar
              :action="$baseUrl + 'core/sys/upload'"
              @input="upAvatarSuccess($event, 'contentTwo')"
              :value="form.contentTwo"
            />
          </el-form-item>
          <el-form-item label="上传视频2">
            <SingleVideo
              :action="$baseUrl + 'core/sys/upload'"
              @input="upSingleVideoSuccess($event, 'videoTwo')"
              :value="form.videoTwo"
            />
          </el-form-item>
          <el-form-item label="跳转按钮图片2">
            <UpAvatar
              :action="$baseUrl + 'core/sys/upload'"
              @input="upAvatarSuccess($event, 'rankingPictureTwo')"
              :value="form.rankingPictureTwo"
            />
          </el-form-item>
          <el-form-item label="跳转按钮链接2">
            <el-input
              v-model="form.rankingLinkTwo"
              placeholder="请输入按钮链接"
              size="small"
            ></el-input>
          </el-form-item>
          <el-form-item label="小程序分享图(尺寸660*528，不上传将使用文章首图)">
            <UpAvatar
              :action="$baseUrl + 'core/sys/upload'"
              @input="upAvatarSuccess($event, 'coverPicture')"
              :value="form.coverPicture"
            />
          </el-form-item>
          <el-form-item label="自定义海报分享标题" prop="posterTitle">
            <el-input
              v-model="form.posterTitle"
              placeholder="请输入自定义海报分享标题（不填写将使用文章标题）"
              size="small"
            ></el-input>
          </el-form-item>
          <el-form-item label="自定义海报分享图(尺寸520*572，不上传将使用文章首图)">
            <UpAvatar
              :action="$baseUrl + 'core/sys/upload'"
              @input="upAvatarSuccess($event, 'posterPicture')"
              :value="form.posterPicture"
            />
          </el-form-item>

          <el-row>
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
            </div>
            <el-col :span="14" style="padding-left: 0">
              <el-form-item label="千人千面模板ID" label-width="190px" required>
                <div class="disableInput empty gray">
                  {{ form.templateId }}
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="8" style="margin: 47px 0 0 15px">
              <el-button type="primary" size="mini" @click="seeTemConfig"
                >查看模板配置</el-button
              >
            </el-col>
          </el-row>
          <el-form-item label="选择标签" prop="themeIdList">
            <el-select
              v-model="form.themeIdList"
              placeholder="请选择标签"
              size="small"
              clearable
              filterable
              multiple
              class="w100"
            >
              <el-option
                v-for="ele in themeList"
                :key="ele.value"
                :label="ele.label"
                :value="ele.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="关联产品" prop="productIdList">
            <el-select
              v-model="form.productIdList"
              placeholder="请选择关联产品"
              size="small"
              clearable
              filterable
              multiple
              class="w100"
            >
              <el-option
                v-for="ele in productList"
                :key="ele.value"
                :label="ele.label"
                :value="ele.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="是否奖励珍珠币" prop="isRewardIntegral">
            <el-radio-group v-model="form.isRewardIntegral">
              <el-radio label="1"> 不奖励 </el-radio>
              <el-radio label="2"> 奖励 </el-radio>
            </el-radio-group>
          </el-form-item>
          <template v-if="form.isRewardIntegral == 2">
            <el-form-item label="奖励方式" prop="rewardType">
              <el-radio-group v-model="form.rewardType">
                <el-radio label="1"> 每次发文 </el-radio>
                <el-radio label="2"> 首次发文 </el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="奖励珍珠币数量" prop="integral">
              <el-input
                v-model.number="form.integral"
                placeholder="请输入"
                size="small"
              ></el-input>
            </el-form-item>
          </template>
          <el-form-item label="初始点赞数( 默认为0 )" prop="praise">
            <el-input
              v-model="form.praise"
              placeholder="请输入"
              size="small"
            ></el-input>
          </el-form-item>
          <el-form-item label="初始收藏数( 默认为0 )" prop="collect">
            <el-input
              v-model="form.collect"
              placeholder="请输入"
              size="small"
            ></el-input>
          </el-form-item>
          <el-form-item
            label="排序位置( 默认为0, 数值越大越靠前 )"
            prop="sortValue"
          >
            <el-input
              v-model="form.sortValue"
              placeholder="请输入"
              size="small"
            ></el-input>
          </el-form-item>
          <el-form-item label="发稿用户" prop="userId">
            <el-select
              v-model="form.userId"
              placeholder="请选择发稿用户"
              size="small"
              clearable
              filterable
              class="w100"
            >
              <el-option
                v-for="ele in virtuaUserList"
                :key="ele.value"
                :label="ele.label"
                :value="ele.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="是否上线" prop="manuscriptStatus">
            <el-radio-group v-model="form.manuscriptStatus">
              <el-radio :label="1"> 上线 </el-radio>
              <el-radio :label="3"> 不上线 </el-radio>
            </el-radio-group>
          </el-form-item>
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
import subapi from "@/api/subapi";
import UpImgs from "@/xtcomponents/xtComps/xUpImgs";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import SingleVideo from "@/xtcomponents/xtComps/SingleVideo";
import xEditor from "@/xtcomponents/xtComps/xEditor";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";

export default {
  props: {
    // 弹窗配置
    dialogOptions: {
      type: Object,
      default: () => {},
    },
    title: {
      type: String,
      default: "",
    },
    templateList: {
      type: Array,
      default: () => [],
    },
    themeList: {
      type: Array,
      default: () => [],
    },
    productList: {
      type: Array,
      default: () => [],
    },
    virtuaUserList: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      manuscriptDialog: false,
      loading: false,
      form: {
        picture: "",
        title: "",
        content: "",
        contentTwo: "",
        video: "",
        videoTwo : "",
        templateId: "",
        themeIdList: [],
        productIdList: [],
        praise: 0,
        collect: 0,
        sortValue: 0,
        manuscriptStatus: 1,
        userId: "",
        isRewardIntegral: "1",
        rewardType: "",
        integral: "",
      },
      imgVal: [],
      videoVal: [],
      isClear: false,
      isClearTwo:false,
      fieldRules: {
        picture: [
          { required: true, message: "请选择稿件图片", trigger: "change" },
        ],
        integral: [
          {
            required: true,
            validator: (rule, value, callback) => {
              if (/^(?:[1-9]\d*)$/.test(value) == false) {
                callback(new Error("请输入正整数"));
              } else {
                callback();
              }
            },
            trigger: "blur",
          },
        ],
        rewardType: [{ required: true, message: "请选择奖励方式" }],
        isRewardIntegral: [{ required: true, message: "请选择是否奖励珍珠币" }],
        title: [
          { required: true, message: "请输入稿件标题", trigger: "blur" },
          { max: 25, message: "长度不能超过 25 个字符", trigger: "blur" },
        ],
        praise: [
          { required: true, message: "请输入初始点赞数", trigger: "blur" },
        ],
        collect: [
          { required: true, message: "请输入初始收藏数", trigger: "blur" },
        ],
        sortValue: [
          { required: true, message: "请输入排序位置", trigger: "blur" },
        ],
        themeIdList: [
          { required: true, message: "请选择标签", trigger: "change" },
        ],
        manuscriptStatus: [
          { required: true, message: "请选择是否上线", trigger: "change" },
        ],
        userId: [
          { required: true, message: "请选择发稿用户", trigger: "change" },
        ],
      },
    };
  },
  computed: {},
  created() {
    this.init();
  },
  methods: {
    init() {
      this.imgVal = [];
      this.videoVal = [];
      delete this.form.id;
    },
    // 开启弹窗
    openDialog(val) {
      //官方发稿
      if (val && val.officialRelease === 1) {
        this.form.officialRelease = 1;
        this.imgVal = [];
        this.videoVal = [];
        this.init();
      }
      //内容区编辑发稿
      if (val !== undefined) {
        this.form.id = val.id;
        if (val.isChangeId) {
          // 用户管理 传参为openid
          this.getDetail(val.openid);
        } else {
          this.getDetail(val.id);
        }
      } else {
        this.init();
      }
      //用户管理区编辑
      this.manuscriptDialog = true;
    },
    //提交表单
    submitForm() {
      let obj = JSON.parse(JSON.stringify(this.form));
      // 校验表单内容
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          obj.picture = obj.picture.length > 0 ? obj.picture.join(",") : "";
          subapi._w.contents.addOrUp(obj).then((res) => {
            if (res.err === 0) {
              this.$emit("on-success");
              this.loading = false;
              this.form.coverImage = "";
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
      subapi._w.contents.getContributesDetail({ id }).then((res) => {
        if (res.err === 0) {
          let rs = res.data;
          rs.picture = rs.picture ? rs.picture.split(",") : [];
          this.imgVal = rs.picture;
          this.form = rs;
        }
      });
    },
    //设置封面
    setCoverImg(url) {
      this.form.coverImage = url;
    },
    upImgSuccess(e, key) {
      this.form[key] = e;
      if (!e.includes(this.form.coverImage)) {
        this.form.coverImage = "";
      }
    },
    upSingleVideoSuccess(e, key) {
      this.form[key] = e;
    },
    upAvatarSuccess(e, key) {
      this.form[key] = e;
    },
    seeTemConfig() {
      if (this.form.templateId) {
        this.$refs.temDialogRef.openDialog(this.form.templateId);
      } else {
        this.$message.error("请先选择模板");
      }
    },
    clearForm() {
      this.form.coverImage = "";
      this.init();
      this.form = this.$options.data().form;
      this.$refs.submitForm.resetFields();
    },
  },
  components: {
    UpImgs,
    xEditor,
    SingleVideo,
    TemDialog,
    UpAvatar,
  },
};
</script>

<style scoped lang="scss">
.el-form-item {
  margin-bottom: 10px;
}
.disableInput {
  width: 100%;
  line-height: 32px;
  border: 1px solid #dcdfe6;
  border-radius: 3px;
  padding: 0 16px;
  font-size: 12px;
  color: #606266;
  word-wrap: break-word;
}
.gray {
  background-color: #f5f7fa;
}
.empty {
  height: 32px;
}
</style>
