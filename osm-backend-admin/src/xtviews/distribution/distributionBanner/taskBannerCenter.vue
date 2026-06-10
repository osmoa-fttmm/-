<template>
  <div class="addlive_main">
    <el-drawer
      :visible.sync="drawerDialog"
      direction="rtl"
      width="30"
      :title="title"
      :wrapperClosable="false"
      :destroy-on-close="true"
      :modal="true"
      custom-class="draw_dialog"
      @close="clearForm"
    >
      <el-form
        label-position="top"
        :model="form"
        :rules="fieldRules"
        ref="submitForm"
        class="submitForm"
        v-loading="formLoading"
      >
        <el-form-item label="banner名称" prop="title">
          <el-input
            v-model="form.title"
            placeholder="请输入banner名称"
            size="small"
          ></el-input>
        </el-form-item>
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
        <el-row>
          <el-col :span="16" style="padding-left: 0">
            <el-form-item label="千人千面模板ID" label-width="190px" required>
              <div class="disableInput empty gray">
                {{ form.templateId }}
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="7" :offset="1" style="margin-top: 47px">
            <el-button type="primary" size="mini" @click="seeTemConfig"
              >查看模板配置</el-button
            >
          </el-col>
        </el-row>
        <el-form-item
          label="banner优先展示值（越⼤越靠前，默认为0）"
          prop="sort"
        >
          <el-input
            v-model="form.sort"
            placeholder="请输入banner优先展示值"
            size="small"
          ></el-input>
        </el-form-item>
        <el-form-item
          label="banner封⾯图(尺寸686*375)"
          label-width="190px"
          prop="picture"
        >
          <UpAvatar
            :action="$baseUrl + 'core/sys/upload'"
            @input="upAvatarSuccess($event, 'picture')"
            :value="form.picture"
          />
        </el-form-item>
        <el-form-item label="banner绑定链接" prop="link">
          <el-input
            v-model="form.link"
            type="textarea"
            :rows="4"
            placeholder="请输入banner绑定链接"
            size="small"
          ></el-input>
        </el-form-item>
        <el-form-item label="是否上线" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio label="1"> 上线 </el-radio>
            <el-radio label="2"> 下线 </el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div class="demo_drawer__footer">
        <el-button size="small" @click="drawerDialog = false">取 消</el-button>
        <el-button
          size="small"
          type="primary"
          :loading="loading"
          @click="submitForm"
        >
          {{ loading ? "提交中 ..." : "提 交" }}
        </el-button>
      </div>
    </el-drawer>
    <TemDialog ref="temDialogRef" />
  </div>
</template>

<script>
var moment = require("moment");
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";

export default {
  name: "DrawDialog",
  props: {
    // 是否展示底部提交栏(编辑/查看)
    isShowFooter: {
      type: Boolean,
      default: () => false,
    },
    title: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      drawerDialog: false,
      loading: false,
      form: {
        type: 4,
        title: "",
        summary: "",
        activityMethod: "",
        picture: "",
        status: "",
        sort: "",
        link: "",
      },
      templateList: [],
      formLoading: false,
      selectLoading: false,
      //校验字段
      fieldRules: {
        title: [{ required: true, message: "请输入banner名称" }],
        summary: [{ required: true, message: "请输入banner副标题" }],
        activityMethod: [{ required: true, message: "请输入banner⼩标题" }],
        picture: [{ required: true, message: "请选择banner封⾯图" }],
        status: [{ required: true, message: "请选择是否上线" }],
        sort: [{ required: true, message: "请输入banner优先展示值" }],
        link: [{ required: true, message: "请输入banner绑定链接" }],
      },
    };
  },
  computed: {},
  created() {
    this.getListTemplate();
  },
  methods: {
    // 开启弹窗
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
      // 校验表单内容
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          subapi._w.activityManage
            .addOrUpGameCarousel(this.form)
            .then((res) => {
              this.loading = false;
              if (res.err === 0) {
                this.drawerDialog = false;
                this.$message.success(res.msg);
                this.$emit("on-success");
              } else {
                this.$message.error(res.msg);
              }
            });
        } else {
          this.$message.error("请校验表单内容");
        }
      });
    },
    // 获取详情
    getDetail(id) {
      this.formLoading = true;
      subapi._w.activityManage.getGameCarousel({ id }).then((res) => {
        if (res.err === 0) {
          let rs = res.data;
          this.form = rs;
          this.formLoading = false;
        }
      });
    },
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
    seeTemConfig() {
      if (this.form.templateId) {
        this.$refs.temDialogRef.openDialog(this.form.templateId);
      } else {
        this.$message.error("请先选择模板");
      }
    },
    clearForm() {
      this.form = this.$options.data().form;
      this.$refs.submitForm.resetFields();
    },
    upAvatarSuccess(e, key) {
      this.$set(this.form, key, e);
    },
  },
  components: {
    UpAvatar,
    TemDialog
  },
};
</script>
<style scoped lang="scss">
.addlive_main {
  .submitForm {
    padding-bottom: 70px;
    .disableInput {
      background-color: #eee;
    }
  }
}
</style>
