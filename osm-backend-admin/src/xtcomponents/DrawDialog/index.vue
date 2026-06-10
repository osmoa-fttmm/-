<template>
  <div class="addManuscript_main">
    <el-drawer
      :visible.sync="drawerDialog"
      :direction="drawDialogOptions.direction"
      :size="drawDialogOptions.width"
      :title="drawDialogOptions.title"
      :wrapperClosable="false"
      :destroy-on-close="true"
      custom-class="draw_dialog"
      :modal="drawDialogOptions.modal ? drawDialogOptions.modal : true"
      @close="clearForm"
    >
      <xt-skeleton
        v-if="formLoading"
        type="form"
        :loading="formLoading"
        :rows="Math.min(drawDialogOptions.fieldList.length, 5)"
        style="padding:10px 24px"
      />
      <el-form
        v-show="!formLoading"
        :label-position="drawDialogOptions.labelPosition"
        :model="form"
        :rules="drawDialogOptions.fieldRules"
        :validate-on-rule-change="false"
        ref="submitForm"
        class="submitForm"
        :class="{ 'xt-form-revealed': formRevealed }"
      >
        <el-row :gutter="20">
          <el-col
            :span="item.span ? item.span : 24"
            v-for="item in drawDialogOptions.fieldList"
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
                    :disabled="isShowFooter"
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
              <el-col :span="17" style="padding-left: 0">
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
              <el-col :span="7" style="margin-top: 47px">
                <el-button type="primary" size="mini" @click="seeTemConfig"
                  >查看模板配置</el-button
                >
              </el-col>
            </div>
            <!-- 企微客户群编组 -->
            <div v-if="item.fieldType == 'wxGroupSelect'">
              <el-col :span="17" style="padding-left: 0">
                <el-form-item
                  label="企微客户群编组名称"
                  label-width="190px"
                  :prop="item.key"
                  v-show="item.fieldType == 'wxGroupSelect'"
                >
                  <el-select
                    v-model="form.customerBaseId"
                    placeholder="请选择"
                    :disabled="isShowFooter"
                    size="small"
                    clearable
                    filterable
                    style="width: 100%"
                  >
                    <el-option
                      v-for="ele in chatGroupList"
                      :key="ele.value"
                      :label="ele.label"
                      :value="ele.value"
                    ></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="7" style="margin-top: 47px">
                <el-button type="primary" size="mini" @click="seeTemConfig"
                  >预览配置</el-button
                >
              </el-col>
            </div>
            <!-- ========================== -->
            <el-form-item
              :label="item.title + ' :'"
              label-width="190px"
              :prop="item.key"
              v-show="!['hidden', 'temSelect'].includes(item.fieldType)"
            >
              <!-- 输入框 -->
              <template v-if="item.fieldType === 'input'">
                <el-input
                  v-if="!isShowFooter"
                  :disabled="item.editAble"
                  v-model.trim="form[item.key]"
                  :placeholder="'请输入' + item.title"
                  size="small"
                ></el-input>
                <div
                  :class="
                    form[item.key] ? 'disableInput' : 'disableInput empty'
                  "
                  v-else
                >
                  {{ form[item.key] }}
                </div>
              </template>
              <!-- 颜色选择 -->
              <template v-if="item.fieldType === 'colorPicker'">
                <el-color-picker v-model="form[item.key]"></el-color-picker>
              </template>
              <!-- 数字输入框 -->
              <template v-if="item.fieldType === 'inputNum'">
                <el-input-number
                  v-if="!isShowFooter"
                  v-model="form[item.key]"
                  :min="0"
                  :placeholder="'请输入' + item.title"
                  size="small"
                ></el-input-number>
                <div class="disableInput" v-else>{{ form[item.key] }}</div>
              </template>
              <!-- 文本域 -->
              <template v-if="item.fieldType === 'textarea'">
                <el-input
                  type="textarea"
                  :rows="3"
                  v-if="!isShowFooter"
                  :placeholder="'请输入' + item.title"
                  v-model.trim="form[item.key]"
                  size="small"
                ></el-input>
                <div class="disableInput textInput" v-else>
                  {{ form[item.key] }}
                </div>
              </template>
              <!-- 级联选择 -->
              <template v-if="item.fieldType === 'cascader'">
                <el-cascader
                  :options="item.selectOptions.list"
                  v-model="form[item.key]"
                  :placeholder="'请选择' + item.title"
                  :disabled="item.editAble || isShowFooter"
                  style="width: 100%"
                  clearable
                ></el-cascader>
              </template>
              <!-- 下拉选择 -->
              <template v-if="item.fieldType === 'select'">
                <el-select
                  v-model="form[item.key]"
                  :placeholder="'请选择' + item.title"
                  size="small"
                  clearable
                  filterable
                  :allow-create="item.selectOptions && item.selectOptions.allowCreate"
                  :default-first-option="item.selectOptions && item.selectOptions.allowCreate"
                  :disabled="item.editAble || isShowFooter"
                  :multiple="item.selectOptions.multiple"
                  class="w100"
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
                <el-radio-group
                  v-model="form[item.key]"
                  :disabled="isShowFooter"
                >
                  <el-radio
                    v-for="ele in item.radioOptions"
                    :key="ele.label"
                    :label="ele.label"
                    >{{ ele.name }}</el-radio
                  >
                </el-radio-group>
              </template>
              <!-- 日期范围选择 -->
              <template v-if="item.fieldType === 'dateRange'">
                <el-date-picker
                  class="w100"
                  v-model="form[item.key]"
                  type="daterange"
                  size="small"
                  :disabled="isShowFooter"
                  :default-time="['00:00:00', '23:59:59']"
                  value-format="yyyy-MM-dd HH:mm:ss"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                >
                </el-date-picker>
              </template>
              <!-- 单时间选择（精确到秒） -->
              <template v-if="item.fieldType === 'datetime'">
                <el-date-picker
                  class="w100"
                  v-model="form[item.key]"
                  type="datetime"
                  size="small"
                  :disabled="isShowFooter"
                  format="yyyy-MM-dd HH:mm:ss"
                  value-format="yyyy-MM-dd HH:mm:ss"
                  :placeholder="'请选择' + item.title"
                >
                </el-date-picker>
              </template>
              <!-- 日期时间范围选择 -->
              <template v-if="item.fieldType === 'datetimerange'">
                <el-date-picker
                  class="w100"
                  v-model="form[item.key]"
                  type="datetimerange"
                  size="small"
                  :disabled="isShowFooter"
                  value-format="yyyy-MM-dd HH:mm:ss"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  :default-time="['00:00:00', '23:59:59']"
                >
                </el-date-picker>
              </template>
              <!-- 富文本 -->
              <template v-if="item.fieldType === 'richText'">
                <x-editor
                  v-if="!isShowFooter"
                  :editorClass="item.key"
                  v-model="form[item.key]"
                  :isClear="isClear"
                ></x-editor>
                <div v-else v-html="form[item.key]"></div>
              </template>
              <!-- 单图 -->
              <template v-if="item.fieldType === 'pic'">
                <UpAvatar
                  v-if="!isShowFooter"
                  :action="item.picOptions.action"
                  @input="upAvatarSuccess($event, item.key)"
                  :value="form[item.key]"
                />
                <el-image lazy
                  v-else
                  :src="form[item.key]"
                  style="width: 260px; height: auto"
                  :z-index="9999"
                  :preview-src-list="[form[item.key]]"
                >
                </el-image>
              </template>
              <!-- 多图 -->
              <template v-if="item.fieldType === 'pics'">
                <UpImgs
                  v-if="!isShowFooter"
                  :action="item.picOptions.action"
                  :limit="item.picOptions.limit"
                  :isShowDel="item.picOptions.isShowDel"
                  @input="upImgSuccess($event, item.key)"
                  :value="imgVal"
                />
                <template v-else>
                  <el-image lazy
                    v-for="(item, idx) in imgVal"
                    :key="'itemVid-' + idx"
                    :src="item"
                    style="width: 120px; height: 120px; margin-right: 6px"
                    :z-index="9999"
                    :preview-src-list="imgVal"
                  >
                  </el-image>
                </template>
              </template>
              <!-- 动态多行输入（如多卡券编号） -->
              <template v-if="item.fieldType === 'dynamicList'">
                <template v-if="!isShowFooter">
                  <div
                    v-for="(val, idx) in (form[item.key] || [])"
                    :key="'dl-' + idx"
                    style="display: flex; align-items: center; margin-bottom: 8px;"
                  >
                    <el-input
                      v-model="form[item.key][idx]"
                      :placeholder="item.dynamicListOptions && item.dynamicListOptions.placeholder || '请输入'"
                      size="small"
                      style="flex: 1;"
                    />
                    <el-button
                      type="danger"
                      icon="el-icon-delete"
                      size="mini"
                      circle
                      style="margin-left: 8px;"
                      :disabled="(form[item.key] || []).length <= 1"
                      @click="removeDynamicListItem(item.key, idx)"
                    />
                  </div>
                  <el-button
                    type="text"
                    icon="el-icon-plus"
                    size="small"
                    :disabled="(form[item.key] || []).length >= (item.dynamicListOptions && item.dynamicListOptions.max || 10)"
                    @click="addDynamicListItem(item.key)"
                  >{{ item.dynamicListOptions && item.dynamicListOptions.addText || '+ 添加' }}</el-button>
                </template>
                <template v-else>
                  <el-tag
                    v-for="(val, idx) in (form[item.key] || [])"
                    :key="'dl-view-' + idx"
                    size="small"
                    style="margin-right: 6px; margin-bottom: 4px;"
                  >{{ val }}</el-tag>
                  <div v-if="!(form[item.key] || []).length" class="disableInput empty">--</div>
                </template>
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
                  @input="upVideoSuccess($event, item.key)"
                />
              </template>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div class="demo_drawer__footer" v-if="!isShowFooter">
        <el-button size="small" @click="drawerDialog = false">取 消</el-button>
        <xt-button
          size="small"
          type="primary"
          :state="btnState"
          @click.native="submitForm"
          @reset="btnState = 'idle'"
          loading-text="提交中..."
          success-text="成功"
          error-text="失败"
        >
          提 交
        </xt-button>
      </div>
      <div class="demo_drawer__footer" v-else>
        <el-button size="small" @click="drawerDialog = false">关闭</el-button>
      </div>
    </el-drawer>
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
import TemDialog from "./templateDialog.vue";
import XtSkeleton from "@/xtcomponents/XtSkeleton/index.vue";
import { formatDateTime } from "@/utils/utils";

export default {
  name: "DrawDialog",
  props: {
    // 弹窗配置
    drawDialogOptions: {
      type: Object,
      default: () => {},
    },
    // 是否展示底部提交栏(编辑/查看)
    isShowFooter: {
      type: Boolean,
      default: () => false,
    },
  },
  data() {
    return {
      drawerDialog: false,
      loading: false,
      form: {},
      imgVal: [],
      videoVal: [],
      chatGroupList: [],
      isClear: false,
      formLoading: false,
      btnState: 'idle',
      formRevealed: false,
    };
  },
  computed: {},
  created() {
    this.init();
  },
  methods: {
    init() {
      for (let item of this.drawDialogOptions.fieldList) {
        this.$set(this.form, item.key, item.defaults);
      }
    },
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
      if (this.formLoading) return;
      let obj = JSON.parse(JSON.stringify(this.form));
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          let fun = '';
          this.loading = true;
          this.btnState = 'loading';
          this.formatterForm(obj);
          if (this.form.id && this.drawDialogOptions.updateFun) {
            fun = this.drawDialogOptions.updateFun;
          } else {
            fun = this.drawDialogOptions.submitFun;
          }
          subapi._w[this.drawDialogOptions.menuApi][fun](obj).then((res) => {
            if (res.err === 0) {
              this.btnState = 'success';
              this.$emit('on-success');
              this.loading = false;
              this.$feedback.success(res.msg);
              setTimeout(() => {
                this.drawerDialog = false;
              }, 800);
            } else {
              this.btnState = 'error';
              this.loading = false;
              this.$message.error(res.msg);
            }
          });
        } else {
          this.$message.error('请校验表单内容');
        }
      });
    },
    // 获取详情
    getDetail(id) {
      this.formLoading = true;
      this.formRevealed = false;
      subapi._w[this.drawDialogOptions.menuApi]
        [this.drawDialogOptions.detailFun]({ id })
        .then((res) => {
          if (res.err === 0) {
            this.formLoading = false;
            this.$nextTick(() => {
              this.formRevealed = true;
            });
            let rs = res.data;
            for (let item of this.drawDialogOptions.fieldList) {
              if (item.fieldType === "pics" && rs[item.key]) {
                rs[item.key] = rs[item.key].split(",");
                this.imgVal = rs[item.key];
              } else if (item.fieldType === "videos" && rs[item.key]) {
                rs[item.key] = rs[item.key].split(",");
                this.videoVal = rs[item.key];
              } else if (item.key === "createAt") {
                rs[item.key] = formatDateTime(rs[item.key]);
              } else if (item.key === "tagSort" && rs.topCategory) {
                rs[item.key] = [rs.topCategory, rs.secondarySort];
              } else if (
                ["dateRange", "datetimerange"].includes(item.fieldType) &&
                rs.startTime
              ) {
                rs[item.key] = [rs.startTime, rs.endTime];
              } else if (["chatIdRange"].includes(item.key) && rs[item.key]) {
                rs[item.key] = rs[item.key].split(",");
              } else if (item.fieldType === "dynamicList") {
                // 动态多行输入：确保回显为数组
                if (Array.isArray(rs[item.key])) {
                  rs[item.key] = rs[item.key].length ? rs[item.key] : ['']
                } else {
                  rs[item.key] = rs[item.key] ? [rs[item.key]] : ['']
                }
              }
              this.$set(this.form, item.key, rs[item.key]);
            }
          }
        });
    },
    // 多图片上传成功
    upImgSuccess(e, key) {
      this.form[key] = e;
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
    //处理表单对象
    formatterForm(obj) {
      for (let item of this.drawDialogOptions.fieldList) {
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
        if (["chatIdRange"].includes(item.key) && obj[item.key].length > 0) {
          obj[item.key] = obj[item.key].join(",");
        }
        // 动态多行输入：转为 JSON 字符串提交
        if (item.fieldType === "dynamicList" && Array.isArray(obj[item.key])) {
          obj[item.key] = JSON.stringify(obj[item.key].filter(v => v && v.trim()))
        }
      }
      if (obj.tagSort) {
        //用户标签单独处理
        obj.topCategory = obj.tagSort[0];
        obj.secondarySort = obj.tagSort[1];
        delete obj.tagSort;
      }
      if (obj.timeLimit) {
        //时间范围 timeLimit
        obj.startTime = obj.timeLimit[0];
        obj.endTime = obj.timeLimit[1];
        delete obj.timeLimit;
      }
    },
    getListCustomerBaseGroup() {
      subapi._w.thirdManage.getListCustomerBaseGroup({}).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          let arr = [];
          rs.forEach((ele) => {
            arr.push({ label: ele.name, value: ele.id });
          });
          this.chatGroupList = arr;
        }
      });
    },
    // 动态多行输入：添加一项
    addDynamicListItem(key) {
      if (!this.form[key]) {
        this.$set(this.form, key, [''])
      } else {
        this.form[key].push('')
      }
    },
    // 动态多行输入：删除一项
    removeDynamicListItem(key, idx) {
      if (this.form[key] && this.form[key].length > 1) {
        this.form[key].splice(idx, 1)
      }
    },
    clearForm() {
      this.imgVal = [];
      this.btnState = 'idle';
      this.formRevealed = false;
      this.init();
      this.$refs.submitForm.resetFields();
    },
    seeTemConfig() {
      if (this.form.templateId) {
        this.$refs.temDialogRef.openDialog(this.form.templateId);
      } else {
        this.$message.error("请先选择模板");
      }
    },
  },
  components: {
    UpImgs,
    UpVideo,
    UpAvatar,
    SingleVideo,
    xEditor,
    TemDialog,
    XtSkeleton,
  },
};
</script>
<style lang="scss" scoped>
@import "@/styles/gvars.scss";
.gray {
  background-color: $slate-50;
  border-radius: $radius-md;
}
.textInput {
  height: 130px;
}
.xt-form-revealed {
  animation: contentReveal 350ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
</style>

