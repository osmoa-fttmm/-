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
        v-loading="formLoading"
      >
        <el-form-item label="上级组织" v-if="parentName">
          <div class="disableInput">{{ parentName }}</div>
        </el-form-item>
        <el-form-item label="架构组织名称" prop="sortName">
          <el-input
            v-model="form.sortName"
            placeholder="请输入架构组织名称"
            size="small"
          ></el-input>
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
    }
  },
  data() {
    return {
      drawerDialog: false,
      loading: false,
      parentName:"",
      form: {
        sortName: "",
      },
      formLoading: false,
      //校验字段
      fieldRules: {
        sortName: [{ required: true, message: "请输入架构组织名称" }],
        empty: [],
      },
    };
  },
  computed: {},
  created() {},
  methods: {
    openDialog(val) {
      if (val && val.type) {
        if(val.type == 3){
          this.form.type  = 10;
        }else if(val.type == 10){
          this.form.type  = 4;
        }else if(val.type == 8){
          this.form.type  = 11;
        }else{
          this.form.type  =Number(val.type) + 1
        }
        this.parentName = val.sortName,
        this.form.parentId = val.id;
      } else {
        this.form.id = val.id;
        this.parentName = val.parentSort ? val.parentSort.sortName :null;
        this.getDetail(val.id);
      }
      this.drawerDialog = true;
    },
    //提交表单
    submitForm() {
      let obj = JSON.parse(JSON.stringify(this.form));

      // 校验表单内容
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          subapi._w.storeManage.addOrUpStoreSort(obj).then((res) => {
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
      subapi._w.storeManage.getStoreSortDetails({ id }).then((res) => {
        if (res.err === 0) {
          this.form = res.data;
          this.formLoading = false;
        }
      });
    },
    clearForm() {
      this.formLoading = false;
      this.form = this.$options.data().form;
      this.$refs.submitForm.resetFields();
    },
  },
};
</script>
