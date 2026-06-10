<template>
  <div class="addManuscript_main">
    <el-drawer
      :visible.sync="drawerDialog"
      direction="rtl"
      size="480px"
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
        <el-row>
          <el-form-item label="标题" prop="title">
            <el-input
              v-if="!isShowFooter"
              v-model="form.title"
              placeholder="请输入标题"
              size="small"
            ></el-input>
            <div class="disableInput" v-else>{{ form.title }}</div>
          </el-form-item>
          <el-form-item label="选择活动类型或者绑定活动链接" prop="type">
            <el-radio-group
              v-model="form.type"
              :disabled="isShowFooter"
            >
              <el-radio :label="1"> 抽奖 </el-radio>
              <el-radio :label="2"> 拉新 </el-radio>
              <el-radio :label="3"> 签到 </el-radio>
              <el-radio :label="4"> 问卷 </el-radio>
              <!-- <el-radio :label="5"> 活动链接 </el-radio> -->
            </el-radio-group>
          </el-form-item>
          <el-form-item label="活动链接">
            <el-input
              v-if="!isShowFooter"
              v-model="form.link"
              placeholder="请输入活动链接"
              size="small"
            ></el-input>
            <div :class="form.link ? 'disableInput' : 'disableInput empty'" v-else>{{ form.link }}</div>
          </el-form-item>
          <el-form-item label="背景设置" prop="backgroundSettings">
            <el-radio-group
              v-model="form.backgroundSettings"
              :disabled="isShowFooter"
            >
              <el-radio label="1"> 背景图片 </el-radio>
              <el-radio label="2"> 背景颜色 </el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="背景图片(尺寸344*214)" prop="coverImage" v-if="form.backgroundSettings==1">
            <UpAvatar
              v-if="!isShowFooter"
              :action="$baseUrl + 'core/sys/upload'"
              @input="upAvatarSuccess($event, 'coverImage')"
              :value="form.coverImage"
            />
            <el-image
              v-else
              :src="form.coverImage"
              style="width: 260px; height: auto"
              :z-index="9999"
              :preview-src-list="[form.coverImage]"
            >
            </el-image>
          </el-form-item>
          <el-col :span="24" v-if="form.backgroundSettings==2">
            <el-col :span="12">
              <el-form-item label="渐变色1" prop="backgroundColourOne">
                <el-color-picker  :disabled="isShowFooter" v-model="form.backgroundColourOne"></el-color-picker>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="渐变色2" prop="backgroundColourTwo">
                <el-color-picker  :disabled="isShowFooter" v-model="form.backgroundColourTwo"></el-color-picker>
              </el-form-item>
            </el-col>
          </el-col>
          <el-form-item label="日常图标显示" prop="isShow">
            <el-radio-group
              v-model="form.isShow"
              :disabled="isShowFooter"
            >
              <el-radio label="1"> 是 </el-radio>
              <el-radio label="2"> 否 </el-radio>
            </el-radio-group>
          </el-form-item>
          <!-- <el-form-item label="是否上线" prop="status">
            <el-radio-group v-model="form.status" :disabled="isShowFooter">
              <el-radio label="1"> 上线 </el-radio>
              <el-radio label="2"> 下线 </el-radio>
            </el-radio-group>
          </el-form-item> -->
          <el-form-item label="描述" prop="content">
            <el-input
              v-if="!isShowFooter"
              type="textarea"
              :rows="3"
              placeholder="请输入描述"
              v-model="form.content"
              size="small"
            ></el-input>
            <div
              :class="form.content ? 'disableInput' : 'disableInput empty'"
              v-else
            >
              {{ form.content }}
            </div>
          </el-form-item>
        </el-row>
      </el-form>
      <div class="demo_drawer__footer" v-if="!isShowFooter">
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
      <div class="demo_drawer__footer" v-else>
        <el-button size="small" @click="drawerDialog = false">关闭</el-button>
      </div>
    </el-drawer>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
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
        type: 0,
        title: "",
        coverImage: "",
        content: "",
        backgroundSettings:""
      },
      formLoading: false,
      //校验字段
      fieldRules: {
        coverImage: [{ required: true, message: "请上传封面图" }],
        title: [{ required: true, message: "请输入标题" }],
        type: [{ required: true, message: "请选择类型" }],
        isShow: [{ required: true, message: "请选择是否展示图标" }],
        link: [{ required: true, message: "请输入活动链接" }],
        backgroundSettings: [{ required: true, message: "请选择背景设置" }],
        backgroundColourOne: [{ required: true, message: "请选择渐变色1" }],
        backgroundColourTwo: [{ required: true, message: "请选择渐变色2" }],
        empty: [],
      },
    };
  },
  computed: {},
  created() {},
  methods: {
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
          subapi._w.activityManage.addOrUpSurprise(this.form).then((res) => {
            if (res.err === 0) {
              this.loading = false;
              this.drawerDialog = false;
              this.$message.success(res.msg);
              this.$emit("on-success");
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
    // 获取详情
    getDetail(id) {
      this.formLoading = true;
      subapi._w.activityManage.getSurpriseDetails({ id }).then((res) => {
        if (res.err === 0) {
          this.formLoading = false;
          this.form = res.data;
          this.$set(this.form, "orderTime", res.data.orderTime);
        }
      });
    },
    //单图片上传成功
    upAvatarSuccess(e, key) {
      this.form[key] = e;
    },
    clearForm() {
      this.form = {
        type: 0,
        title: "",
        coverImage: "",
        content: "",
        backgroundSettings:""
      };
      this.$refs.submitForm.resetFields();
    },
  },
  components: {
    UpAvatar,
  },
};
</script>

