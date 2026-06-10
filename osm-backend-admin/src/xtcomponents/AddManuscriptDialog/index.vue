<template>
  <div class="addManuscript_main">
    <div v-if="manuscriptDialog">
      <el-dialog
        :visible.sync="manuscriptDialog"
        :width="dialogOptions.width"
        custom-class="dialog"
        :destroy-on-close="true"
        :close-on-click-modal="false"
        append-to-body
        show-close
        @close="clearForm"
        :title="dialogOptions.title"
      >
        <el-form
          :label-position="dialogOptions.labelPosition"
          :model="form"
          :rules="dialogOptions.fieldRules"
          ref="submitForm"
        >
          <el-row :gutter="20">
            <el-col
              :span="22"
              v-for="item in dialogOptions.fieldList"
              :key="item.key"
              style="margin-bottom: 10px"
            >
              <div v-if="item.fieldType == 'temSelect'">
                <div style="margin-bottom: 10px">
                  <el-form-item
                    label="千人千面模板名称"
                    label-width="190px"
                    :prop="item.key"
                    v-show="item.fieldType == 'temSelect'"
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
                        v-for="ele in item.selectOptions.list"
                        :key="ele.value"
                        :label="ele.label"
                        :value="ele.value"
                      ></el-option>
                    </el-select>
                  </el-form-item>
                </div>
                <el-col :span="14" style="padding-left: 0">
                  <el-form-item
                    label="千人千面模板ID"
                    label-width="190px"
                    required
                  >
                    <div class="disableInput empty gray">
                      {{ form.templateId }}
                    </div>
                  </el-form-item>
                </el-col>
                <el-col :span="8" style="margin-top: 47px">
                  <el-button type="primary" size="mini" @click="seeTemConfig"
                    >查看模板配置</el-button
                  >
                </el-col>
              </div>
              <!-- ======================= -->
              <el-form-item
                :label="item.title + ' :'"
                label-width="190px"
                :prop="item.key"
                v-if="!['hidden', 'temSelect'].includes(item.fieldType)"
              >
                <!-- 输入框 -->
                <template v-if="item.fieldType === 'input'">
                  <el-input
                    v-model="form[item.key]"
                    :placeholder="'请输入' + item.title"
                    size="small"
                  ></el-input>
                </template>
                <!-- 文本域 -->
                <template v-if="item.fieldType === 'textarea'">
                  <el-input
                    type="textarea"
                    :rows="3"
                    :placeholder="'请输入' + item.title"
                    v-model="form[item.key]"
                    size="small"
                  ></el-input>
                </template>
                <!-- 下拉选择 -->
                <template v-if="item.fieldType === 'select'">
                  <el-select
                    v-model="form[item.key]"
                    :placeholder="'请选择' + item.title"
                    size="small"
                    clearable
                    filterable
                    :multiple="item.selectOptions.multiple"
                    style="width: 100%"
                  >
                    <el-option
                      v-for="ele in item.selectOptions.list"
                      :key="ele.value"
                      :label="ele.label"
                      :value="ele.value"
                    ></el-option>
                  </el-select>
                </template>
                <!-- 单选 -->
                <template v-if="item.fieldType === 'radio'">
                  <el-radio-group v-model="form[item.key]">
                    <el-radio
                      v-for="ele in item.radioOptions"
                      :key="ele.label"
                      :label="ele.label"
                      >{{ ele.name }}</el-radio
                    >
                  </el-radio-group>
                </template>
                <!-- 富文本 -->
                <template v-if="item.fieldType === 'richText'">
                  <x-editor
                    :editorClass="item.key"
                    v-model="form[item.key]"
                    :isClear="isClear"
                  ></x-editor>
                </template>
                <!-- 单图 -->
                <template v-if="item.fieldType === 'pic'">
                  <UpAvatar
                    :action="item.picOptions.action"
                    @input="upAvatarSuccess($event, item.key)"
                    :value="form[item.key]"
                  />
                </template>
                <!-- 多图 -->
                <template v-if="item.fieldType === 'pics'">
                  <UpImgs
                    :action="item.picOptions.action"
                    :limit="item.picOptions.limit"
                    :isShowDel="item.picOptions.isShowDel"
                    @input="upImgSuccess($event, item.key)"
                    :value="imgVal"
                    @on-setCoverImg="setCoverImg"
                  />
                </template>
                <!-- 单视频 -->
                <template v-if="item.fieldType === 'video'">
                  <SingleVideo
                    :action="item.videoOptions.action"
                    @input="upSingleVideoSuccess($event, item.key)"
                    :value="form[item.key]"
                  />
                </template>
                <!-- 多视频 -->
                <template v-if="item.fieldType === 'videos'">
                  <UpVideo
                    :action="item.videoOptions.action"
                    :limit="item.videoOptions.limit"
                    :value="videoVal"
                    @input="upVideoSuccess($event, item.key)"
                  />
                </template>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <div slot="footer" class="dialog-footer-bar">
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
import UpVideo from "@/xtcomponents/xtComps/xUpVideo";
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
  },
  data() {
    return {
      manuscriptDialog: false,
      loading: false,
      form: {},
      imgVal: [],
      videoVal: [],
      isClear: false,
    };
  },
  computed: {},
  created() {
    this.init();
  },
  methods: {
    init() {
      for (let item of this.dialogOptions.fieldList) {
        this.$set(this.form, item.key, item.defaults);
      }
      this.imgVal = [];
      this.videoVal = [];
      delete this.form.id;
    },
    openDialog(val) {
      if (val && val.officialRelease === 1) {
        this.form.officialRelease = 1;
        this.imgVal = [];
        this.videoVal = [];
        this.init();
      }
      if (val !== undefined) {
        this.form.id = val.id;
        if (val.isChangeId) {
          this.getDetail(val.openid);
        } else if (!val.id && val.officialRelease === 1) {
        } else {
          this.getDetail(val.id);
        }
      } else {
        this.init();
      }
      this.manuscriptDialog = true;
    },
    submitForm() {
      let obj = JSON.parse(JSON.stringify(this.form));
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          let fun = "";
          this.loading = true;
          this.formatterForm(obj);
          if (this.form.id && this.dialogOptions.updateFun) {
            fun = this.dialogOptions.updateFun;
          } else {
            fun = this.dialogOptions.submitFun;
          }
          subapi._w[this.dialogOptions.menuApi][fun](obj).then((res) => {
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
      subapi._w[this.dialogOptions.menuApi]
        [this.dialogOptions.detailFun]({ id })
        .then((res) => {
          if (res.err === 0) {
            let rs = res.data;
            for (let item of this.dialogOptions.fieldList) {
              if (item.fieldType === "pics" && rs[item.key]) {
                rs[item.key] = rs[item.key].split(",");
                this.imgVal = rs[item.key];
              } else if (item.fieldType === "videos" && rs[item.key]) {
                rs[item.key] = rs[item.key].split(",");
                this.videoVal = rs[item.key];
              }
              // this.$set(this.form, item.key, rs[item.key]);
            }
            this.form = rs;
          }
        });
    },
    //设置封面
    setCoverImg(url) {
      this.form.coverImage = url;
    },
    // 多图片上传成功
    upImgSuccess(e, key) {
      this.form[key] = e;
      if (!e.includes(this.form.coverImage)) {
        this.form.coverImage = "";
      }
    },
    //单图片上传成功
    upAvatarSuccess(e, key) {
      this.form[key] = e;
    },
    // 单视频上传
    upSingleVideoSuccess(e, key) {
      this.form[key] = e;
    },
    // 多视频上传成功
    upVideoSuccess(e, key) {
      this.form[key] = e;
    },
    formatterForm(obj) {
      for (let item of this.dialogOptions.fieldList) {
        if (item.fieldType == "pics" && obj[item.key].length > 0) {
          let arr = [];
          for (let item of obj[item.key]) {
            arr.push(item);
          }
          obj[item.key] = arr.join(",");
        }
        if (item.fieldType == "videos" && obj[item.key].length > 0) {
          let arr = [];
          for (let item of obj[item.key]) {
            arr.push(item);
          }
          obj[item.key] = arr.join(",");
        }
        if (item.fieldType == "hidden" && !obj[item.key]) {
          obj[item.key] = obj.picture.split(",")[0];
        }
      }
    },
    seeTemConfig() {
      if (this.form.templateId) {
        this.$refs.temDialogRef.openDialog(this.form.templateId);
      } else {
        this.$message.error("请先选择模板");
      }
    },
    clearForm() {
      this.imgVal = [];
      this.videoVal = [];
      this.form.coverImage = "";
      this.init();
      this.$refs.submitForm.resetFields();
    },
  },
  components: {
    UpImgs,
    UpVideo,
    xEditor,
    UpAvatar,
    SingleVideo,
    TemDialog,
  },
};
</script>

<style scoped lang="scss">
.el-form-item {
  margin-bottom: 0;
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

/**
 * Override global `.dialog` (src/styles/index.scss) — switch to flex
 * three-section layout so the footer stays pinned regardless of body
 * content height (x-editor + video can easily exceed 700px and would
 * otherwise push the absolute-positioned global footer out of view).
 *
 * Scoped + ::v-deep keeps blast radius inside this component, so the
 * other ~17 dialogs sharing the global `.dialog` style are unaffected.
 */
::v-deep .el-dialog.dialog {
  display: flex;
  flex-direction: column;
  // inherit global height: 700px; reuse it as the flex container size
  // body grows to fill, footer keeps its intrinsic height
}

::v-deep .el-dialog.dialog .el-dialog__body {
  flex: 1;
  min-height: 0; // critical for flex children with overflow:auto
  height: auto; // override global `height: calc(100% - 56px)`
  padding: 20px 40px; // drop global `padding-bottom: 56px` (no longer needed)
  overflow-y: auto;
}

::v-deep .el-dialog.dialog .el-dialog__footer {
  flex-shrink: 0;
  padding: 10px 31px 10px 0;
  height: 56px;
  box-sizing: border-box;
  text-align: right;
  background-color: #fff;
  border-top: 1px solid #f1f5f9;
  border-radius: 0 0 8px 8px;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.04);
}
</style>
