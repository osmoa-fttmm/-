<template>
  <div class="goods_main">
    <div class="title">砍价商品配置</div>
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
            <el-form-item label="砍价商品" prop="baseId">
              <el-select
                size="small"
                v-model="form.baseId"
                class="form_input"
                placeholder="请选择砍价商品"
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
          <el-col :span="24">
            <el-form-item label="砍价模式" prop="type">
              <el-radio-group v-model="form.type">
                <el-radio :label="1"> 必须砍价成功 </el-radio>
                <el-radio :label="2"> 砍多少算多少 </el-radio>
                <el-radio :label="3"> 自定义-砍多少算多少 </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="7">
            <el-form-item label="商品原价" prop="price">
              <el-input-number
                size="small"
                v-model="form.price"
                :min="0.01"
              ></el-input-number>
              元
            </el-form-item>
          </el-col>
          <el-col :span="7">
            <el-form-item label="商品砍价底价" prop="disPrice">
              <el-input-number
                size="small"
                v-model="form.disPrice"
                :min="0.01"
              ></el-input-number>
              元
            </el-form-item>
          </el-col>
          <el-col :span="5" v-if="form.type == 1">
            <el-form-item label="帮砍人数" prop="haggleNum">
              <el-input
                class="form_input"
                size="small"
                type="number"
                v-model="form.haggleNum"
                placeholder="请输入"
              ></el-input>
              人
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              label="帮砍金额"
              required
              v-if="[1, 2].includes(form.type)"
            >
              <el-col :span="24" style="display: flex"
                ><el-form-item prop="haggleMoney.min">
                  <el-input-number
                    size="small"
                    v-model="form.haggleMoney.min"
                    :min="0.01"
                  ></el-input-number>
                </el-form-item>
                <span style="width: 30px; margin-left: 10px"> 元 -</span>
                <el-form-item prop="haggleMoney.max">
                  <el-input-number
                    size="small"
                    v-model="form.haggleMoney.max"
                    :min="0.01"
                  ></el-input-number> </el-form-item
                ><span style="margin-left: 10px"> 元</span>
                <span style="margin-left: 30px">
                  最大帮砍金额:{{ maxPrice }}元
                </span>
              </el-col>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.type == 3">
            <el-form-item label="帮砍金额">
              <div
                v-for="(item, index) in nums"
                :key="index"
                style="margin-bottom: 10px"
              >
                <span style="color: #606266">第{{ index + 1 }}次助力, 砍 </span>
                <el-input-number
                  size="small"
                  v-model="item.price"
                  :min="0.01"
                  :step="0.1"
                ></el-input-number>
                元
                <span
                  v-if="!form.id"
                  style="margin-left: 10px; color: #f56c6c; cursor: pointer"
                  @click="delHelp(item.id)"
                  ><i class="el-icon-remove-outline"></i
                ></span>
              </div>
              <div>
                <span
                  v-if="lastPrice > 0"
                  style="color: #409eff; cursor: pointer; margin-right: 20px"
                  @click="addHelp"
                  ><i class="el-icon-circle-plus-outline"></i> 新增助力</span
                >
                <span style="color: #606266">还剩{{ lastPrice }}元可分配</span>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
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
      <el-dialog
        :visible.sync="imgDialog"
        custom-class="imgDialog"
        width="450px"
      >
        <img
          style="width: 375px; height: 812px; margin: 0 auto"
          src="../../../assets/imgs/example.png"
          alt=""
        />
      </el-dialog>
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
        status: "",
        baseId: "",
        price: null,
        disPrice: "",
        haggleNum: "",
        haggleMoney: {
          min: "",
          max: "",
        },
      },
      nums: [{ price: "", id: new Date().getTime(), sort: 1 }],
      loading: false,
      isFooter: false,
      imgDialog: false,
      isClear: false,
      boxLoading: false,
      storeOptions: [], //门店总数据
      storeList: [], //门店展示数据
      tagList: [], //自定义标签列表
      productBaseList: [],
      initialRmgTagList: [], //初始rfm标签值
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      let minRule, maxRule;
      if (this.form.type == 1) {
        minRule = {
          required: true,
          validator: (rule, value, callback) => {
            let maxPrice = (
              (this.form.price - this.form.disPrice) /
              this.form.haggleNum
            ).toFixed(2);
            if (value > maxPrice) {
              callback(new Error(`帮砍金额最小值应小于${maxPrice}元`));
            } else {
              callback();
            }
          },
          trigger: ["blur", "change"],
        };
        maxRule = {
          required: true,
          validator: (rule, value, callback) => {
            let maxPrice = (
              (this.form.price - this.form.disPrice) /
              this.form.haggleNum
            ).toFixed(2);
            if (value > maxPrice) {
              callback(new Error(`帮砍金额最大值应小于${maxPrice}元`));
            } else if (this.form.haggleMoney.min >= value) {
              callback(new Error(`帮砍金额最大值大于最小值`));
            } else {
              callback();
            }
          },
          trigger: ["blur", "change"],
        };
      } else if (this.form.type == 2) {
        minRule = {
          required: true,
          validator: (rule, value, callback) => {
            let maxPrice = (this.form.price - this.form.disPrice).toFixed(2);
            if (value > maxPrice) {
              callback(new Error(`帮砍金额最小值应小于${maxPrice}元`));
            } else {
              callback();
            }
          },
          trigger: ["blur", "change"],
        };
        maxRule = {
          required: true,
          validator: (rule, value, callback) => {
            let maxPrice = (this.form.price - this.form.disPrice).toFixed(2);
            if (value > maxPrice) {
              callback(new Error(`帮砍金额最大值应小于${maxPrice}元`));
            } else if (this.form.haggleMoney.min >= value) {
              callback(new Error(`帮砍金额最大值大于最小值`));
            } else {
              callback();
            }
          },
          trigger: ["blur", "change"],
        };
      } else {
        minRule = {};
        maxRule = {};
      }
      return {
        baseId: [{ required: true, message: "请选择砍价商品" }],
        type: [{ required: true, message: "请选择砍价模式" }],
        status: [{ required: true, message: "请选择发布状态" }],
        price: [{ required: true, message: "请输入商品原价" }],
        disPrice: [
          {
            required: true,
            validator: (rule, value, callback) => {
              if (!value) {
                callback(new Error("请输入商品砍价底价"));
              } else if (value > this.form.price) {
                callback(new Error("商品砍价底价不能高于商品原价"));
              } else {
                callback();
              }
            },
            trigger: ["blur", "change"],
          },
        ],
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
        haggleMoney: {
          min: minRule ? [minRule] : [],
          max: maxRule ? [maxRule] : [],
        },
        empty: [],
      };
    },
    //最大帮砍金额
    maxPrice() {
      let price;
      if (this.form.type == 1) {
        if (this.form.haggleNum) {
          price = (
            (this.form.price - this.form.disPrice) /
            this.form.haggleNum
          ).toFixed(2);
        } else {
          price = 0;
        }
      } else if (this.form.type == 2) {
        price = (this.form.price - this.form.disPrice).toFixed(2);
      }
      return price;
    },
    //剩余可分配金额
    lastPrice() {
      let sum = this.nums
        .filter((ele) => ele.price)
        .reduce((prev, cur) => {
          return prev + cur.price;
        }, 0);
      let price = (this.form.price - this.form.disPrice - sum).toFixed(2);
      if (this.form.price == 0.01) {
        price = 0;
      }
      return price;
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
      if (this.form.type == 3 && this.lastPrice != 0)
        return this.$message.error("剩余分配金额必须为0!");
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          let obj = JSON.parse(JSON.stringify(this.form));
          if ([1, 2].includes(this.form.type)) {
            obj.haggleMoney = JSON.stringify(obj.haggleMoney);
          } else {
            this.formatSort(this.nums);
            obj.haggleMoney = JSON.stringify(this.nums);
          }
          subapi._w.goodsManage.addOrUpProductHaggle(obj).then((res) => {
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
    // 获取砍价商品详情
    getActivityDetails() {
      this.boxLoading = true;
      subapi._w.goodsManage
        .getProductHaggleDetail({ id: this.form.id })
        .then((res) => {
          if (res.err === 0) {
            let rs = res.data;
            this.form = rs;
            if ([1, 2].includes(this.form.type)) {
              this.form.haggleMoney = JSON.parse(this.form.haggleMoney);
            } else {
              let arr = JSON.parse(this.form.haggleMoney);
              this.nums = arr;
            }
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
    delHelp(id) {
      let len = this.nums.length;
      if (len == 1) return this.$message.error("请至少保留一次助力");
      let arr = this.nums.filter((ele) => ele.id != id);
      this.nums = arr;
    },
    addHelp() {
      let isEmpty = this.nums.every((ele) => ele.price);
      if (isEmpty) {
        let obj = { price: "", id: new Date().getTime(), sort: "" };
        this.nums.push(obj);
      } else {
        this.$message.error("请先填写帮砍金额!");
      }
    },
    //处理自定义砍价顺序
    formatSort(val) {
      val.forEach((ele, index) => {
        ele.sort = index + 1;
      });
    },
    closeForm() {
      this.$emit("closeForm", true);
    }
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
    ::v-deep .imgDialog {
      .el-dialog__header {
        background-color: #fff !important;
      }
    }
  }
}
</style>
