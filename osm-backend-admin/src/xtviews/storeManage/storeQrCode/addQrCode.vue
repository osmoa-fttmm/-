<template>
  <div class="addManuscript_main">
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
        v-loading="boxLoading"
      >
        <el-form-item label="渠道名称" prop="type">
          <el-input
            v-if="!isShowFooter"
            v-model="form.type"
            placeholder="请输入渠道名称"
            size="small"
          ></el-input>
          <div class="disableInput" v-else>{{ form.type }}</div>
        </el-form-item>
        <el-form-item label="门店">
          <el-select
            size="small"
            style="width: 100%"
            v-model="form.storeId"
            filterable
            clearable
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
        type: "",
        storeId: "",
      },
      boxLoading: false,
      selectLoading: false,
      storeOptions: [], //门店总数据
      storeList: [], //门店展示数据
      //校验字段
      fieldRules: {
        type: [{ required: true, message: "请输入渠道名称" }],
        empty: [],
      },
    };
  },
  computed: {},
  created() {},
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
      if (this.boxLoading) return;
      let obj = JSON.parse(JSON.stringify(this.form));
      // 校验表单内容
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          subapi._w.storeManage.addOrUpStoreQrCode(obj).then((res) => {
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
      subapi._w.storeManage.getStoreQrCodeDetails({ id }).then((res) => {
        if (res.err === 0) {
          this.form = res.data;
          if (this.form.storeId) {
            this.getStoreList(null, this.form.storeId);
          }
        }
      });
    },
    remoteMethod(name) {
      if (name != "") {
        this.getStoreList(name);
      } else {
        this.storeList = [];
      }
    },
    // 获取所有门店
    getStoreList(name, storeId = "") {
      this.selectLoading = true;
      subapi._w.activityManage
        .getStoreList({ currpage: 1, name, storeId, pagesize: 500 })
        .then((res) => {
          if (res.err === 0) {
            this.storeList = res.data.list;
            this.selectLoading = false;
          }
        });
    },
    clearForm() {
      this.form = {};
      this.$refs.submitForm.resetFields();
    },
  },
};
</script>
