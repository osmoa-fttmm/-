<template>
  <div class="goods_main">
    <div class="title">拼团商品配置</div>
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
            <el-form-item label="拼团商品" prop="baseId">
              <el-select
                size="small"
                v-model="form.baseId"
                class="form_input"
                placeholder="请选择拼团商品"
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
            <el-form-item label="拼团模式" prop="type">
              <el-radio-group
                v-model="form.type"
                @change="radioChange"
                :disabled="form.id ? true : false"
              >
                <el-radio :label="1">基础无关联拼团</el-radio>
                <el-radio :label="2">高级拼团1（N人团N个团长）</el-radio>
                <el-radio :label="3">高级拼团2（N人团1个团长）</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="7">
            <el-form-item label="商品原价" prop="price">
              <el-input
                style="width: 130px"
                size="small"
                type="number"
                v-model.number="form.price"
              ></el-input>
              元
            </el-form-item>
          </el-col>
          <el-col :span="20">
            <el-form-item label="拼团金额及人数自定义" required>
              <div
                v-for="(item, index) in nums"
                :key="index"
                style="margin-bottom: 10px"
              >
                <span style="color: #606266">
                  <el-input
                    style="width: 130px"
                    size="small"
                    v-model.number="item.number"
                    :disabled="index === 0"
                    @blur="changeNumber(item.number, index)"
                  ></el-input
                  ><span style="margin: 0 10px">人拼团</span>
                </span>
                <el-input
                  style="width: 130px"
                  size="small"
                  type="number"
                  v-model.number="item.collagePrice"
                  @blur="collagePriceBlur(item.collagePrice)"
                ></el-input>
                元
                <span
                  v-if="!form.id && index != 0"
                  style="margin-left: 10px; color: #f56c6c; cursor: pointer"
                  @click="delHelp(item.id)"
                  ><i class="el-icon-remove-outline"></i
                ></span>
              </div>
              <div>
                <span
                  style="color: #409eff; cursor: pointer; margin-right: 20px"
                  @click="addHelp"
                  ><i class="el-icon-circle-plus-outline"></i> 新增拼团</span
                >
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
        status: 1,
        baseId: "",
        price: "",
        collageMoney: "",
      },
      nums: [{ collagePrice: "", number: 2, id: new Date().getTime() }],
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
      return {
        baseId: [{ required: true, message: "请选择拼团商品" }],
        type: [{ required: true, message: "请选择砍价模式" }],
        status: [{ required: true, message: "请选择发布状态" }],
        price: [
          {
            required: true,
            validator: (rule, value, callback) => {
              if (value<=0) {
                callback(new Error("金额必须大于0"));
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
      let isEmpty1 = this.nums.every((ele) => ele.number);
      let isEmpty2 = this.nums.every((ele) => ele.collagePrice);
      if (!isEmpty1) {
        return this.$message.error("请填写拼团人数!");
      }
      if (!isEmpty2) {
        return this.$message.error("请填写拼团金额!");
      }
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          let obj = JSON.parse(JSON.stringify(this.form));
          obj.collageMoney = JSON.stringify(this.nums);
          subapi._w.goodsManage.addOrUpCollageGoods(obj).then((res) => {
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
    // 获取拼团商品详情
    getActivityDetails() {
      this.boxLoading = true;
      subapi._w.goodsManage
        .getCollageGoodsDetail({ id: this.form.id })
        .then((res) => {
          if (res.err === 0) {
            let rs = res.data;
            this.form = rs;
            this.nums = JSON.parse(res.data.collageMoney);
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
    radioChange() {
      this.nums = this.$options.data().nums;
    },
    delHelp(id) {
      let len = this.nums.length;
      if (len == 1) return this.$message.error("请至少保留一次拼团!");
      this.nums = this.nums.filter((ele) => ele.id != id);
    },
    addHelp() {
      let lastNum = this.nums.slice(-1)[0].number;
      let isEmpty = this.nums.every((ele) => ele.collagePrice && ele.number);
      if (isEmpty) {
        this.nums.push({
          collagePrice: "",
          number: lastNum + 1,
          id: new Date().getTime(),
        });
      } else {
        this.$message.error("请先填写拼团金额和人数!");
      }
    },
    changeNumber(e, i) {
      if (i > 0) {
        let limit = this.nums[i - 1].number;
        let limit1 = this.nums[i + 1] ? this.nums[i + 1].number : null;
        if (Number(limit) >= Number(e)) {
          this.$message.error("拼团人数必须大于上一级拼团人数");
          this.nums[i].number = "";
        }
        if (limit1 && Number(e) >= Number(limit1)) {
          this.$message.error("拼团人数必须小于下一级拼团人数");
          this.nums[i].number = "";
        }
      }
    },
    //拼团价失焦
    collagePriceBlur(val) {
      if (val > this.form.price) {
        this.$message.error("拼团价应小于商品原价");
      }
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
    ::v-deep .imgDialog {
      .el-dialog__header {
        background-color: #fff !important;
      }
    }
  }
}
</style>
