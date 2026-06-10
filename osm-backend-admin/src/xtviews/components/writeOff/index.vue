// 核销弹窗组件
<template>
  <div>
    <el-dialog
      :visible.sync="dialog"
      width="600px"
      custom-class="dialog writeOffDialog"
      :destroy-on-close="true"
      :close-on-click-modal="false"
      append-to-body
      show-close
      @close="clearForm"
      title="提示"
    >
      <el-form
        ref="submitForm"
        :model="form"
        :rules="rules"
        label-width="130px"
      >
        <el-form-item label="导购手机号" prop="guidePhone">
          <el-input size="small" v-model="form.guidePhone" placeholder="请输入导购手机号" />
        </el-form-item>
        <el-form-item label="快递公司" prop="expressCompany">
          <el-select
            size="small"
            v-model="form.expressCompany"
            class="w100"
            filterable
            clearable
            remote
            reserve-keyword
            :remote-method="remoteMethod1"
            :loading="selectLoading"
            placeholder="请输入快递公司"
          >
            <el-option
              v-for="ele in expressCompanyList"
              :key="ele.expressCompany"
              :label="ele.expressCompany"
              :value="ele.expressCompany"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="快递单号" prop="expressOrder">
          <el-input size="small" v-model="form.expressOrder" placeholder="请输入快递单号" />
          <!-- <el-select
            size="small"
            v-model="form.expressOrder"
            class="w100"
            filterable
            clearable
            remote
            reserve-keyword
            :remote-method="remoteMethod2"
            :loading="selectLoading"
            placeholder="请输入快递单号"
          >
            <el-option
              v-for="ele in expressOrderList"
              :key="ele.expressOrder"
              :label="ele.expressOrder"
              :value="ele.expressOrder"
            >
            </el-option>
          </el-select> -->
        </el-form-item>
      </el-form>
      <div class="demo-drawer__footer">
        <el-button size="small" @click="clearForm(), (dialog = false)"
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
</template>

<script>
import subapi from "@/api/subapi";
export default {
  props: {
  },
  data() {
    return {
      loading: false,
      dialog: false,
      selectLoading: false,
      form: {
        guidePhone: "",
        expressCompany: "",
        expressOrder: "",
      },
      expressCompanyList: [], //快递公司列表
      // expressOrderList: [], //快递单号列表
      rules: {
        guidePhone: [
          { required: true, message: "请输入", trigger: "blur" },
          {
            pattern: /^[1]\d{10}$/,
            message: "请輸入正确的手机号",
            trigger: "blur",
          },
        ],
        expressCompany: [
          { required: true, message: "请选择快递公司", trigger: "change" },
        ],
        expressOrder: [
          { required: true, message: "请选择快递单号", trigger: "change" },
        ],
      },
    };
  },
  computed: {},
  created() {},
  mounted() {},
  watch: {},
  methods: {
    openDialog(val) {
      Object.assign(this.form, val);
      this.dialog = true;
    },
    submitForm() {
      subapi._w.activityManage.setAwardedByWriteOff(this.form).then((res) => {
        if (res.err === 0) {
          this.dialog = false;
          this.$message.success(res.msg);
          this.$emit('on-success');
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    remoteMethod1(name) {
      if (name != "") {
        this.getCompanyList(name);
      } else {
        this.expressCompanyList = [];
      }
    },
    // remoteMethod2(name) {
    //   if (name != "") {
    //     this.getOrderPageList(name);
    //   } else {
    //     this.expressOrderList = [];
    //   }
    // },
    // 获取快递公司
    getCompanyList(expressCompany) {
      this.selectLoading = true;
      subapi._w.activityManage
        .getCompanyPageList({ currpage: 1, expressCompany, pagesize: 500 })
        .then((res) => {
          if (res.err === 0) {
            let rs = res.data.list;
            if(rs.length>0){
              this.expressCompanyList = res.data.list;
            }else{
              this.expressCompanyList = [{expressCompany}]
            }
            this.selectLoading = false;
          }
        });
    },
    // 获取快递单号
    // getOrderPageList(expressOrder) {
    //   this.selectLoading = true;
    //   subapi._w.activityManage
    //     .getOrderPageList({ currpage: 1, expressOrder, pagesize: 500 })
    //     .then((res) => {
    //       if (res.err === 0) {
    //         this.expressOrderList = res.data.list;
    //         this.selectLoading = false;
    //       }
    //     });
    // },
    clearForm() {
      this.loading = false;
      this.form = this.$options.data().form;
      this.$refs.submitForm.resetFields();
    },
  },
  components: {},
};
</script>

<style lang="scss">
.writeOffDialog{
  height: 350px;
}
</style>
