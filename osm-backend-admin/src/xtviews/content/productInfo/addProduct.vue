<template>
  <div class="addManuscript_main">
    <div v-if="manuscriptDialog">
      <el-drawer
        :visible.sync="manuscriptDialog"
        direction="rtl"
        size="45%"
        :title="dialogOptions.title"
        :wrapperClosable="false"
        :destroy-on-close="true"
        :modal="true"
        custom-class="draw_dialog"
        @close="clearForm"
      >
        <el-form
          label-position="top"
          :model="form"
          :rules="dialogOptions.fieldRules"
          ref="submitForm"
          class="submitForm"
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
                  <el-button type="primary" size="mini" @click="seeTemConfig(1)"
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
                    :disabled="
                      item.key == 'showCoverImage' && imgLen == 1 ? true : false
                    "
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
              </el-form-item>
            </el-col>
            <!-- 一级分类 -->
            <el-col :span="24">
              <el-form-item label="一级分类">
                <el-col :span="12" style="padding-left: 0">
                  <el-select
                    size="small"
                    v-model="form.topCategory"
                    placeholder="请选择一级分类"
                    clearable
                    style="width: 100%"
                    @change="changeFirstLevel"
                  >
                    <el-option
                      v-for="item in firstLevelSelect"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-col>
                <el-col :span="8">
                  <el-button type="primary" size="mini" @click="addFirstSort"
                    >新建分类</el-button
                  >
                  <el-button
                    type="primary"
                    size="mini"
                    @click="editSortDialog = true"
                    >编辑分类</el-button
                  >
                </el-col>
              </el-form-item>
            </el-col>
            <!-- 二级分类 -->
            <el-col :span="24" style="margin-bottom: 15px">
              <el-form-item label="二级分类">
                <el-col :span="12" style="padding-left: 0">
                  <el-select
                    size="small"
                    v-model="form.secondarySort"
                    placeholder="请选择二级分类"
                    style="width: 100%"
                    clearable
                    @change="changeSecondLevel"
                  >
                    <el-option
                      v-for="item in secondLevelSelect"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-col>
                <el-col :span="8">
                  <el-button type="primary" size="mini" @click="addSecondSort"
                    >新建分类</el-button
                  >
                  <el-button
                    type="primary"
                    size="mini"
                    @click="editSortDialog = true"
                    >编辑分类</el-button
                  >
                </el-col>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <div class="demo_drawer__footer">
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
      </el-drawer>
    </div>
    <!-- 新增/编辑分类 -->
    <el-dialog
      title="编辑分类"
      :visible.sync="firstLevelDialog"
      width="800px"
      :close-on-click-modal="false"
      @close="clearSortForm"
    >
      <!-- 新增 -->
      <el-form
        :model="firstLevelForm"
        ref="firstLevelRef"
        :rules="firstLevelRules"
        label-width="80px"
        size="normal"
        label-position="top"
      >
        <div v-if="isFirst">
          <el-form-item
            label="分类产品banner(尺寸510*202或同比例尺寸)"
            prop="picture"
          >
            <UpAvatar
              :action="$baseUrl + '/core/sys/upload'"
              @input="upAvatarSuccess($event, 'kindPicture')"
              :value="firstLevelForm.picture"
            />
          </el-form-item>
          <el-row>
            <el-form-item label="千人千面模板" prop="templateId">
              <el-col :span="8">
                <el-select
                  size="small"
                  class="w100"
                  v-model="firstLevelForm.templateId"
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
                <el-button type="primary" size="mini" @click="seeTemConfig(2)"
                  >查看模板配置</el-button
                >
              </el-col>
            </el-form-item>
          </el-row>
          <el-form-item label="外部链接" prop="link">
            <el-input
              v-model="firstLevelForm.link"
              size="small"
              placeholder="请输入"
            ></el-input>
          </el-form-item>
          <el-form-item label="分类名称" prop="sortName">
            <el-input
              v-model="firstLevelForm.sortName"
              size="small"
              placeholder="请输入"
            ></el-input>
          </el-form-item>
        </div>
        <div v-else>
          <el-form-item label="分类名称" prop="sortName">
            <el-input
              v-model="firstLevelForm.sortName"
              size="small"
              placeholder="请输入"
            ></el-input>
          </el-form-item>
        </div>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="firstLevelDialog = false"
          >取 消</el-button
        >
        <el-button
          size="mini"
          :loading="loading"
          type="primary"
          @click="addOrUpProductSort"
          >{{ loading ? "提交中 ..." : "确 定" }}</el-button
        >
      </span>
    </el-dialog>
    <!-- 分类列表 -->
    <el-dialog
      title="分类列表"
      :visible.sync="editSortDialog"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-table
        :data="kindsList"
        style="width: 100%"
        row-key="id"
        max-height="600px"
        :tree-props="{ children: 'subList' }"
      >
        <el-table-column prop="sortName" label="名称" minWidth="130">
        </el-table-column>
        <el-table-column prop="sortName" label="创建时间" width="160">
          <template slot-scope="scope">
            {{ formatDateTime(scope.row.createAt) }}
          </template>
        </el-table-column>
        <el-table-column label="千人千面模板名称" width="200">
          <template slot-scope="scope">
            {{ scope.row.templateName?scope.row.templateName:'无' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template slot-scope="scope">
            <el-button
              type="primary"
              size="mini"
              @click="getDetailProductSort(scope.row.id)"
              >编辑</el-button
            >
            <el-button type="danger" size="mini" @click="delSort(scope.row.id)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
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
import { isJsonObj, formatDateTime } from "@/utils/utils";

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
      form: {
        topCategory: "",
        secondarySort: "",
      },
      imgVal: [],
      imgLen: 0,
      videoVal: [],
      isClear: false,
      firstLevelDialog: false, // 一级分类
      secondLevelDialog: false, // 二级分类
      editSortDialog: false, // 编辑弹窗
      isFirst: false, //是否一级分类
      firstLevelData: [],
      firstLevelForm: {
        picture: "",
        sortName: "",
        link: "",
        templateId:""
      },
      templateList:[],
      secondLevelData: [],
      secondLevelForm: {},
      firstLevelRules: {
        sortName: [{ required: true, message: "请输入分类名称" }],
        picture: [{ required: true, message: "请选择分类图片" }],
      },
      kindsList: [], //分类数据
      firstLevelSelect: [],
      secondLevelSelect: [],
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
      this.getListTemplate();
      delete this.form.id;
    },
    // 开启弹窗
    openDialog(val) {
      //内容区编辑发稿
      if (val !== undefined) {
        this.form.id = val.id;
        this.getListProductSort(val.id);
      } else {
        this.getListProductSort("s");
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
          let fun = "";
          this.loading = true;
          this.formatterForm(obj);
          if (this.form.id && this.dialogOptions.updateFun) {
            // 更新
            fun = this.dialogOptions.updateFun;
          } else {
            // 新增/编辑
            fun = this.dialogOptions.submitFun;
          }
          subapi._w[this.dialogOptions.menuApi][fun](obj).then((res) => {
            if (res.err === 0) {
              this.$emit("on-success");
              this.loading = false;
              this.manuscriptDialog = false;
              this.$message.success(res.msg);
              this.clearForm();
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
            let arr = [];
            let rs = res.data;
            if (rs.topCategory) {
              let item = this.kindsList.find((ele) => ele.id == rs.topCategory);
              if (item && item.subList && item.subList.length > 0) {
                item.subList.forEach((ele) => {
                  arr.push({
                    label: ele.sortName,
                    value: ele.id,
                  });
                });
              }
            } else {
              arr = [];
            }
            this.secondLevelSelect = arr;
            for (let item of this.dialogOptions.fieldList) {
              if (item.fieldType === "pics" && rs[item.key]) {
                rs[item.key] = rs[item.key].split(",");
                this.imgVal = rs[item.key];
                this.imgLen = this.imgVal.length;
              } else if (item.fieldType === "videos" && rs[item.key]) {
                rs[item.key] = rs[item.key].split(",");
                this.videoVal = rs[item.key];
              }
              this.$set(this.form, item.key, rs[item.key]);
            }
            this.$set(this.form, "topCategory", rs.topCategory);
            this.$set(this.form, "secondarySort", rs.secondarySort);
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
      this.imgLen = e.length;
      if (!e.includes(this.form.coverImage)) {
        this.form.coverImage = "";
      }
      if (e.length == 1) {
        this.$set(this.form, "showCoverImage", "1");
      }
    },
    //单图片上传成功
    upAvatarSuccess(e, key) {
      if (key == "kindPicture") {
        if (e) {
          this.firstLevelForm.picture = e;
        } else {
          this.firstLevelForm.picture = "";
        }
      } else {
        this.form[key] = e;
      }
    },
    // 单视频上传
    upSingleVideoSuccess(e, key) {
      this.form[key] = e;
    },
    // 多视频上传成功
    upVideoSuccess(e, key) {
      this.form[key] = e;
    },
    // 新增一级分类
    addFirstKinds() {
      this.firstLevelDialog = true;
    },
    // 提交新增分类
    addOrUpProductSort() {
      this.$refs.firstLevelRef.validate((valid) => {
        if (valid) {
          this.loading = true;
          subapi._w.contents
            .addOrUpProductSort(this.firstLevelForm)
            .then((res) => {
              if (res.err === 0) {
                this.loading = false;
                this.$emit("on-success");
                this.clearSortForm();
                this.getListProductSort();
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
    // 获取分类列表
    getListProductSort(val) {
      subapi._w.contents.getListProductSort({}).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          let arr = [];
          this.kindsList = rs;
          rs.forEach((ele) => {
            arr.push({
              label: ele.sortName,
              value: ele.id,
            });
          });
          this.firstLevelSelect = arr;
          if (val != "s") {
            this.getDetail(val);
          }
        }
      });
    },
    //一级分类变化
    changeFirstLevel(val) {
      this.form.secondarySort = "";
      if (val) {
        let arr = [];
        let item = this.kindsList.find((ele) => ele.id == val);
        if (item.subList && item.subList.length > 0) {
          item.subList.forEach((ele) => {
            arr.push({
              label: ele.sortName,
              value: ele.id,
            });
          });
        }
        this.secondLevelSelect = arr || [];
      }
    },
    changeSecondLevel(val) {
      if (val) {
        this.$set(this.form, "secondarySort", val);
      } else {
        this.form.secondarySort = "";
      }
    },
    //删除分类
    delSort(id) {
      this.$confirm("此操作将永久删除该文件, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          for (let key in this.form) {
            if (this.form[key] == id) {
              this.form[key] = "";
            }
          }
          subapi._w.contents.delProductSort({ id }).then((res) => {
            if (res.err === 0) {
              this.$emit("on-success");
              this.$message.success(res.msg);
              this.getListProductSort();
            } else {
              this.$message.error(res.msg);
            }
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消",
          });
        });
    },
    // 新增一级分类
    addFirstSort() {
      this.firstLevelDialog = true;
      this.isFirst = true;
    },
    // 新增二级分类
    addSecondSort() {
      if (this.form.topCategory) {
        this.firstLevelForm.parentId = this.form.topCategory;
        this.firstLevelDialog = true;
        this.isFirst = false;
      } else {
        this.$message.warning("请先选择一级分类");
      }
    },
    //获取分类详情
    getDetailProductSort(id) {
      subapi._w.contents.getDetailProductSort({ id }).then((res) => {
        if (res.err === 0) {
          for (let key in this.firstLevelForm) {
            this.$set(this.firstLevelForm, key, res.data[key]);
          }
          this.firstLevelForm.id = res.data.id;
          this.firstLevelDialog = true;
          if (res.data.parentId == 0) {
            this.isFirst = true;
          } else {
            this.firstLevelForm.parentId = res.data.parentId;
            this.isFirst = false;
          }
        } else {
          this.$message.error(res.msg);
        }
      });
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
    clearSortForm() {
      this.form.topCategory = "";
      this.form.secondarySort = "";
      this.$refs.firstLevelRef.resetFields();
      for (let key in this.firstLevelForm) {
        this.$set(this.firstLevelForm, key, "");
      }
      this.firstLevelDialog = false;
    },
    clearForm() {
      this.imgVal = [];
      this.videoVal = [];
      this.init();
      this.form.coverImage = "";
      this.form.topCategory = "";
      this.form.secondarySort = "";
      this.$refs.submitForm.resetFields();
    },
    seeTemConfig(val) {
      if (val == 1) {
        if (this.form.templateId) {
          this.$refs.temDialogRef.openDialog(this.form.templateId);
        } else {
          this.$message.error("请先选择模板");
        }
      } else {
        if (this.firstLevelForm.templateId) {
          this.$refs.temDialogRef.openDialog(this.firstLevelForm.templateId);
        } else {
          this.$message.error("请先选择模板");
        }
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
    isJsonObj,
    formatDateTime,
  },
  components: {
    UpImgs,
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
</style>
