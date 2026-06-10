<template>
  <div class="addManuscript_main">
    <!-- 稿件弹窗 -->
    <div v-if="manuscriptDialog">
      <el-dialog
        :visible.sync="manuscriptDialog"
        width="700px"
        custom-class="dialog"
        :destroy-on-close="true"
        :close-on-click-modal="false"
        append-to-body
        show-close
        @close="clearForm"
        :title="title"
      >
        <el-form
          label-position="top"
          :model="form"
          :rules="fieldRules"
          ref="submitForm"
          :validate-on-rule-change="false"
        >
          <el-row :gutter="20" style="padding-bottom: 20px">
            <el-col :span="22">
              <el-form-item label="活动类型" prop="type">
                <el-radio-group
                  v-model="form.type"
                  :disabled="form.id ? true : false"
                  @change="changRadio"
                >
                  <el-radio :label="6"> 砍价 </el-radio>
                  <el-radio :label="7"> 拼团 </el-radio>
                  <el-radio :label="8"> 盲盒 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="22" v-if="form.type == 8">
              <el-form-item label="商品类型" prop="type">
                <el-radio-group v-model="form.giftType">
                  <el-radio label="1"> 线下 </el-radio>
                  <el-radio label="2"> 线上 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="22">
              <el-form-item label="活动名称" prop="activityId">
                <el-select
                  size="small"
                  class="form_input"
                  v-model="form.activityId"
                  placeholder="请选择活动"
                >
                  <el-option
                    v-for="ele in activityList"
                    :key="ele.value"
                    :label="ele.label"
                    :value="ele.value"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="22" v-if="form.giftType == 1 || form.type != 8">
              <el-form-item label="商品名称" prop="productId">
                <el-select
                  size="small"
                  class="form_input"
                  v-model="form.productId"
                  placeholder="请选择商品"
                >
                  <el-option
                    v-for="ele in productsList"
                    :key="ele.value"
                    :label="ele.label"
                    :value="ele.value"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <div v-if="form.type == 8">
              <el-col :span="22" v-if="form.giftType == 2">
                <el-form-item label="珍珠币奖励数量" prop="prizeValue">
                  <el-input
                    class="form_input"
                    size="small"
                    type="Number"
                    v-model="form.prizeValue"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="22">
                <el-form-item label="某用户中该奖励最多次数" prop="maxCount">
                  <el-input
                    class="form_input"
                    size="small"
                    v-model="form.maxCount"
                    type="Number"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="22">
                <el-form-item
                  label="该奖品每日最多中奖次数"
                  prop="everydayCount"
                >
                  <el-input
                    class="form_input"
                    size="small"
                    v-model="form.everydayCount"
                    type="Number"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="22">
                <el-form-item label="中奖几率(分母为百万)" prop="percent">
                  <el-input
                    class="form_input"
                    size="small"
                    v-model="form.percent"
                    type="Number"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="22">
                <el-form-item
                  label="是否限量(每个盲盒活动必须都含有一个不限量的奖品)"
                  prop="limited"
                >
                  <el-radio-group v-model="form.limited">
                    <el-radio label="1"> 限量 </el-radio>
                    <el-radio label="2"> 不限量 </el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="22">
                <el-form-item
                  label="商品奖池排序(排序影响中奖几率在总和的位置)"
                  prop="sortNum"
                >
                  <el-input
                    class="form_input"
                    size="small"
                    v-model="form.sortNum"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
            </div>
            <el-col :span="22" v-if="form.type == 7">
              <el-form-item label="商品分类" prop="goodsSortId">
                <el-select
                  size="small"
                  class="form_input"
                  v-model="form.goodsSortId"
                  placeholder="请选择商品分类"
                >
                  <el-option
                    v-for="ele in goodsList"
                    :key="ele.value"
                    :label="ele.label"
                    :value="ele.value"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="22">
              <el-form-item label="活动商品库存" prop="stockNum">
                <el-input
                  class="form_input"
                  size="small"
                  v-model="form.stockNum"
                  placeholder="请输入"
                ></el-input>
              </el-form-item>
            </el-col>
            <div v-if="form.type != 8">
              <el-col :span="22">
                <el-form-item label="活动商品排序" prop="sortNum">
                  <el-input
                    class="form_input"
                    size="small"
                    v-model="form.sortNum"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="22" v-if="form.type == 7">
                <el-form-item label="最热排序" prop="hottestSort">
                  <el-input
                    class="form_input"
                    size="small"
                    v-model="form.hottestSort"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
            </div>
          </el-row>
        </el-form>
        <div class="demo-drawer__footer">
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
      </el-dialog>
    </div>
  </div>
</template>

<script>
import subapi from "@/api/subapi";

export default {
  props: {
    // 弹窗配置
    title: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      type: 6,
      manuscriptDialog: false,
      loading: false,
      form: {
        type: 6,
        hottestSort: "0",
        goodsSortId: "",
        activityId:'',
        productId:''
      },
      activityList6: [],
      activityList7: [],
      activityList8: [],
      productsList6: [],
      productsList7: [],
      productsList8: [],
      goodsList: [],
      isClear: false,
    };
  },
  computed: {
    productsList() {
      if (this.form.type == 6) {
        return this.productsList6;
      } else if (this.form.type == 7) {
        return this.productsList7;
      } else if (this.form.type == 8) {
        return this.productsList8;
      }
    },
    activityList() {
      if (this.form.type == 6) {
        return this.activityList6;
      } else if (this.form.type == 7) {
        return this.activityList7;
      } else if (this.form.type == 8) {
        return this.activityList8;
      }
    },
    fieldRules() {
      return {
        type: [
          { required: true, message: "请选择活动类型", trigger: "change" },
        ],
        productId: [
          { required: true, message: "请选择商品", trigger: "change" },
        ],
        activityId: [
          { required: true, message: "请选择活动", trigger: "change" },
        ],
        goodsSortId: [
          { required: true, message: "请选择活动", trigger: "change" },
        ],
        limited: [
          { required: true, message: "请选择是否限量", trigger: "change" },
        ],
        hottestSort: [{ required: true, message: "请输入最热排序" }],
        maxCount: [{ required: true, message: "请输入某用户中该奖励最多次数" }],
        prizeValue: [{ required: true, message: "请输入珍珠币奖励数量" }],
        everydayCount: [
          { required: true, message: "请输入该奖品每日最多中奖次数" },
        ],
        percent: [{ required: true, message: "请输入中奖几率(分母为百万)" }],
        sortNum: [{ required: true, message: "请输入商品奖池排序" }],
        stockNum: [{ required: true, message: "请输入活动商品库存" }],
      };
    },
  },
  created() {
    this.init();
  },
  methods: {
    init() {
      this.getProductLists6();
      this.getProductLists7();
      this.getProductLists8();
      this.getActivityLists(6);
      this.getActivityLists(7);
      this.getActivityLists(8);
      this.getGoodsSort();
    },
    // 开启弹窗
    openDialog(val) {
      if (val !== undefined) {
        this.form.id = val.id;
        this.getDetail(val.id);
      }
      this.manuscriptDialog = true;
    },
    //提交表单
    submitForm() {
      let obj = JSON.parse(JSON.stringify(this.form));
      // 校验表单内容
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          subapi._w.goodsManage.addOrUpActivitySub(obj).then((res) => {
            if (res.err === 0) {
              this.$emit("on-success");
              this.loading = false;
              this.clearForm();
              this.manuscriptDialog = false;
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
    getDetail(id) {
      subapi._w.goodsManage.getActivitySubDetail({ id }).then((res) => {
        if (res.err === 0) {
          let rs = res.data;
          this.form = rs;
        }
      });
    },
    //获取活动商品分类
    getGoodsSort() {
      subapi._w.goodsManage.getGoodsSortList({}).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          rs.forEach((ele) => {
            this.goodsList.push({
              label: ele.sortName,
              value: ele.id,
            });
          });
        }
      });
    },
    //获取砍价商品列表
    getProductLists6() {
      subapi._w.goodsManage.getProductHaggleList({ type: 6 }).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.productBase.productName,
              value: ele.id,
            });
          });
          this.productsList6 = arr;
        }
      });
    },
    //获取拼团商品列表
    getProductLists7() {
      subapi._w.goodsManage.getCollageGoodsLists({ type: 7 }).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.productBase.productName,
              value: ele.id,
            });
          });
          this.productsList7 = arr;
        }
      });
    },
    //获取盲盒商品列表
    getProductLists8() {
      subapi._w.goodsManage.getBlindGoodsList({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.productBase.productName,
              value: ele.id,
            });
          });
          this.productsList8 = arr;
        }
      });
    },
    //获取活动列表
    getActivityLists(type) {
      subapi._w.activityManage
        .getActivityPageList({ currpage: 1, pagesize: 500, type })
        .then((res) => {
          if (res.err === 0) {
            let arr = [];
            let rs = res.data.list;
            rs.forEach((ele) => {
              arr.push({
                label: ele.title,
                value: ele.id,
              });
            });
            if (type == 6) {
              this.activityList6 = arr;
            } else if (type == 7) {
              this.activityList7 = arr;
            } else if (type == 8) {
              this.activityList8 = arr;
            }
          }
        });
    },
    changRadio(){
      this.form.productId = '',
      this.form.activityId = ''
    },
    clearForm() {
      this.loading = false;
      this.form = this.$options.data().form;
      this.$refs.submitForm.resetFields();
    },
  },
};
</script>

<style scoped lang="scss">
.el-form-item {
  margin-bottom: 10px;
}
::v-deep .el-form--label-top .el-form-item__label {
  padding: 0;
}
.form_input {
  width: 100%;
}
</style>
