<template>
  <div class="goods_main">
    <div class="title">盲盒商品配置</div>
    <div
      class="container"
      v-loading="boxLoading"
      :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }"
    >
      <el-form
        ref="submitForm"
        :model="form"
        label-width="190px"
        :rules="formRules"
        :validate-on-rule-change="false"
        label-position="top"
      >
        <el-row>
          <el-col :span="13">
            <el-form-item label="盲盒商品" prop="baseId">
              <el-select
                size="small"
                v-model="form.baseId"
                class="form_input"
                placeholder="请选择盲盒商品"
              >
                <el-option
                  v-for="ele in productBaseList"
                  :key="ele.id"
                  :label="ele.name"
                  :value="ele.id"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="商品价格" prop="price">
              <el-input
                size="small"
                type="Number"
                class="form_input"
                v-model="form.price"
                placeholder="请输入"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="发布配置" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio :label="0"> 不发布 </el-radio>
                <el-radio :label="1"> 发布 </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="footer">
          <el-button size="small" @click="closeForm">取 消</el-button>
          <el-button
            type="primary"
            size="small"
            :loading="loading"
            @click="submitForm"
            >{{ loading ? "提交中 ..." : "保 存" }}</el-button
          >
        </div>
      </el-form>
    </div>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import xEditor from "@/xtcomponents/xtComps/xEditor";
export default {
  props: {
    actParams: {
      type: Object,
      default: {},
    },
  },
  data() {
    return {
      form: {
        type: 1,
        status: 1,
        baseId: "",
        price: "",
        collageMoney: "",
      },
      testVal:'',
      productBaseList:[],
      loading: false,
      isFooter: false,
      isClear: false,
      boxLoading: false,
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {
        baseId: [{ required: true, message: "请选择拼团商品" }],
        type: [{ required: true, message: "请选择砍价模式" }],
        status: [{ required: true, message: "请选择发布状态" }],
        price: [{ required: true, message: "请输入商品原价" }],
        haggleNum: [
          {
            required: true,
            validator: (rule, value, callback) => {
              if (/^(?:[1-9]\d*)$/.test(value) == false) {
                callback(new Error("请输入正整数"));
              } else {
                callback();
              }
            },
            trigger: ["blur", "change"],
          },
        ],
        empty: [],
      };
    },
  },
  created() {
    this.init();
  },
  watch: {},
  methods: {
    init() {
      if (this.actParams.id !== "s") {
        this.form.id = this.actParams.id;
        this.getActivityDetails();
      }
      this.getProductBaseList();
    },
    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          let obj = JSON.parse(JSON.stringify(this.form));
          subapi._w.goodsManage.addBlindBoxGoods(obj).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.$emit("closeForm", true);
            } else {
              this.$message.error(res.msg);
            }
            this.loading = false;
          });
        } else {
          this.loading = false;
          this.$message.error("请填写必填项!");
        }
      });
    },
    // 获取盲盒商品详情
    getActivityDetails() {
      this.boxLoading = true;
      subapi._w.goodsManage
        .getBlindBoxGoodsDetail({ id: this.form.id })
        .then((res) => {
          if (res.err === 0) {
            let rs = res.data;
            this.form = rs;
            this.boxLoading = false;
          }
        });
    },
    //获取基础商品列表
    getProductBaseList() {
      subapi._w.goodsManage.getProductBaseList({}).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          rs.forEach((ele) => {
            this.productBaseList.push({
              name: ele.productName,
              id: ele.id,
            });
          });
        }
      });
    },
    closeForm() {
      this.$emit("closeForm", true);
    },
  },
  components: {
    xEditor,
  },
};
</script>

<style scoped lang="scss">
.goods_main {
  padding: 0 28px;
  .title {
    padding: 10px 0;
  }
  .tab_header {
    padding-bottom: 15px;
    margin-bottom: 10px;
    border-bottom: 1px solid #dcdfe6;
  }
  .el-form-item {
    margin-bottom: 10px;
  }
  .container {
    padding: 20px 30px 0;
    background-color: #fff;
    height: calc(100vh - 130px);
    position: relative;
    .form_input {
      width: 80%;
    }
    .footer {
      text-align: right;
      padding-right: 30px;
      margin-top: 20px;
      width: 100%;
      height: 80px;
      line-height: 64px;
      border-top: 1px solid #dcdfe6;
    }
  }
}
</style>
