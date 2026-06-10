<template>
  <div class="goods_main">
    <div class="title">问题配置</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消编辑，返回问题列表</el-button>
        <!-- <el-button type="primary" size="small" :loading="loading" @click="submitForm">{{ loading ? "提交中 ..." :
                      "保 存" }}</el-button> -->
      </div>
      <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
        <el-row>
          <el-col :span="13">
            <el-form-item label="问题名称" prop="name">
              <el-input size="small" v-model="form.name" class="form_input" placeholder="请输入问题名称">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="选项类型" prop="chooseType">
              <el-radio-group v-model="form.chooseType">
                <el-radio :label="1">单选题</el-radio>
                <el-radio :label="2">多选题</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col v-if="form.chooseType == 2" :span="13">
            <el-form-item label="最多可选数量" prop="score">
              <el-input type="number" size="small" v-model="form.chooseMax" class="form_input" placeholder="请输入最多可选数量">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="问题类型">
              <el-col :span="8">
                <el-select size="small" class="w100" clearable v-model="form.skinTypeId" placeholder="请选择问题类型">
                  <el-option v-for="ele in skinTestTypeSelectList" :key="ele.id" :label="ele.name" :value="ele.id">
                  </el-option>
                </el-select>
              </el-col>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="分值" prop="score">
              <el-input type="number" size="small" v-model="form.score" class="form_input" placeholder="请输入问题分值">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="排序" prop="sort">
              <el-input type="number" size="small" v-model="form.sort" class="form_input" placeholder="请输入问题排序">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="备注" prop="remark">
              <el-input type="textarea" :rows="2" size="small" v-model="form.remark" class="form_input" placeholder="请输入问题内容">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="是否问产品推荐问题" prop="isProduct">
              <el-radio-group v-model="form.isProduct">
                <el-radio :label="1">是</el-radio>
                <el-radio :label="2">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item label="选项维护" required>
              <div v-for="(item, index) in form.skinTestQuestionList" :key="index" style="margin-bottom: 10px;display: inline-block;margin-top: 20px;box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px,rgb(51, 51, 51) 0px 0px 0px 3px;padding: 10px;">
                <span style="margin: 0 10px">选项信息</span><span style="
                    background-color: red;
                    color: #fff;
                    cursor: pointer;
                    margin-right: 20px;
                    padding: 10px;
                    margin-top: 20px;
                    box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;
                    border-radius: 5px;
                  " @click="deleteChoose(index)"><i></i> 删除选项</span>
                <el-divider content-position="left"></el-divider>
                <span style="margin: 0 10px">第</span>

                <span style="color: #606266">
                  <el-input style="width: 130px" size="small" v-model="form.skinTestQuestionList[index].number" disabled></el-input><span style="margin: 0 10px">个选项</span>
                </span>
                <span style="margin: 0 10px">选项名称：</span>
                <el-input placeholder="请输入选项" style="width: 500px" size="small" v-model="form.skinTestQuestionList[index].title" required></el-input>
                <span style="margin: 0 10px">选项分值：</span>
                <el-input placeholder="请输入选项分值" style="width: 130px" size="small" v-model="form.skinTestQuestionList[index].score" required></el-input>
                <el-row>
                  <el-divider content-position="left"></el-divider>
                  <span style="margin: 0 10px">关联分析：</span>
                  <el-cascader v-model="form.skinTestQuestionList[index].analyseId" :options="analyseSelectList"></el-cascader>
                  <span style="margin: 0 10px">关联标签：</span>
                  <el-cascader v-model="form.skinTestQuestionList[index].tagId" :options="tagSelectList"></el-cascader>
                </el-row>
                <el-row v-if="form.isProduct == 1">
                  <el-divider content-position="left"></el-divider>

                  <el-col :span="20">
                    <span style="
                        background-color: #409eff;
                        color: #fff;
                        cursor: pointer;
                        margin-right: 20px;
                        padding: 10px;
                        margin-top: 20px;
                        box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;
                        border-radius: 5px;
                      " @click="addProductChoose(index)"><i></i> 新增关联产品</span>
                    <!-- <el-divider content-position="left"></el-divider> -->
                    <div v-for="(subitme, subindex) in item.skinTestProductList" :key="subindex" style="margin-top: 20px; margin-left: 20px">
                      <el-col :span="13">
                        <span style="margin: 0 10px">关联产品：</span>
                        <el-select size="small" class="w100" clearable v-model="item.skinTestProductList[subindex].productId" placeholder="请选择产品">
                          <el-option v-for="ele in productSelectList" :key="ele.id" :label="ele.name" :value="ele.id">
                          </el-option>
                        </el-select>
                        <span style="margin: 0 10px">是否为默认产品：</span>
                        <el-radio-group v-model="item.skinTestProductList[subindex].isDefault" @change="changeDefalut(index, subindex)">
                          <el-radio :label="1">是</el-radio>
                          <el-radio :label="0">否</el-radio>
                        </el-radio-group>
                        <span style="
                            background-color: red;
                            color: #fff;
                            cursor: pointer;
                            margin-left: 20px;
                            padding: 10px;
                            margin-top: 20px;
                            box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px
                              0px;
                            border-radius: 5px;
                          " @click="delProductChoose(index, subindex)"><i></i> 删除该关联产品</span>
                        <el-divider></el-divider>
                      </el-col>
                    </div>
                  </el-col>
                </el-row>
              </div>
              <el-divider></el-divider>

              <div>
                <span style="
                    background-color: #409eff;
                    color: #fff;
                    cursor: pointer;
                    margin-right: 20px;
                    padding: 10px;
                    margin-top: 20px;
                    box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;
                    border-radius: 5px;
                  " @click="addChoose()"><i></i> 新增选项</span>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="footer">
          <el-button type="success" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">{{ loading ? "提交中 ..." : "确 认 保 存" }}</el-button>
        </div>
      </el-form>
    </div>
    <TemDialog ref="temDialogRef" />
    <CourseDialog ref="courseDialogRef" />
  </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import xEditor from "@/xtcomponents/xtComps/xEditor";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";
import CourseDialog from "@/xtcomponents/DrawDialog/courseDialog.vue";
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
        chooseType: 1,
        chooseMax: 1,
        skinTypeId: "",
        name: "",
        score: 0,
        sort: 0,
        remark: "",
        type: 1,
        isProduct: 2,
        skinTestQuestionList: [
          {
            title: "",
            number: 1,
            sort: 1,
            score: 0,
            id: new Date().getTime(),
            type: 2,
            chooseAnalysis: "",
            tagId: "",
            chooseId: "",
            skinTestProductList: [
              {
                id: new Date().getTime(),
                productId: "",
                number: 1,
                isDefault: 1,
              },
            ],
            analyseId: "",
          },
        ],
      },
      skinTestTypeSelectList: [],
      analyseSelectList: [],
      productSelectList: [],
      tagSelectList: [],
      loading: false,
      boxLoading: false,
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {
        name: [{ required: true, message: "请输入问题名称" }],
        sort: [{ required: true, message: "请输入问题排序" }],
        chooseType: [{ required: true, message: "请选择问题类型" }],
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
        // 获取问题详情
        this.getDetail();
      }
      this.getTypeSelectList();
      this.getAnalyseSelectList();
      this.getProductSelectList();
      this.getTagSelectList();
    },

    // 删除关联产品
    delProductChoose(index, subindex) {
      this.form.skinTestQuestionList[index].skinTestProductList.splice(
        subindex,
        1
      );
    },

    // 删除选择并重新计算第x个选项
    deleteChoose(index) {
      this.form.skinTestQuestionList.splice(index, 1);
      this.form.skinTestQuestionList.forEach((ele, i) => {
        ele.number = i + 1;
      });
    },
    // 问题详情
    getDetail() {
      this.boxLoading = true;
      subapi._w.skinTestManage
        .getQuestionDetail({ id: this.form.id })
        .then((res) => {
          if (res.err === 0) {
            let rs = res.data;
            this.form.name = rs.name;
            this.form.score = parseInt(rs.score);
            this.form.sort = parseInt(rs.sort);
            this.form.remark = rs.remark;
            this.form.type = rs.type;
            this.form.chooseType = parseInt(rs.chooseType);
            this.form.chooseMax = rs.chooseMax ? rs.chooseMax : 1;
            this.form.skinTypeId = rs.skinTypeId;
            this.form.isProduct = parseInt(rs.isProduct);
            let skinTestQuestionList = [];
            let returnList = rs.skinTestQuestionList
              ? rs.skinTestQuestionList
              : [];
            let number = 1;
            returnList.forEach((ele) => {
              let skinTestProductList = [];
              let returnProductList = ele.skinTestProductList
                ? ele.skinTestProductList
                : [];
              let subnumber = 1;
              returnProductList.forEach((item) => {
                skinTestProductList.push({
                  productId: item.id,
                  number: subnumber++,
                  id: item.id,
                  isDefault: parseInt(item.isDefault)
                    ? parseInt(item.isDefault)
                    : 0,
                });
              });
              let analyseId = [];
              if (ele.analyseId) {
                analyseId = [ele.analyseParentId, ele.analyseId];
              }
              let tagId = [];
              if (ele.tagId) {
                tagId = [ele.topCategory, ele.secondarySort, ele.tagId];
              }
              skinTestQuestionList.push({
                title: ele.name,
                number: number++,
                sort: parseInt(ele.sort),
                score: parseInt(ele.score),
                id: new Date().getTime(),
                chooseId: ele.id,
                type: parseInt(ele.type),
                chooseAnalysis: ele.chooseAnalysis,
                tagId: tagId,
                skinTestProductList: skinTestProductList,
                analyseId: analyseId,
              });
            });
            this.form.skinTestQuestionList = skinTestQuestionList;

            this.boxLoading = false;
          }
        });
    },
    // 变更默认，将数组的其他项的默认值变为0
    changeDefalut(index, subindex) {
      this.form.skinTestQuestionList[index].skinTestProductList.forEach(
        (ele, i) => {
          if (i !== subindex) {
            ele.isDefault = 0;
          }
        }
      );
    },
    getTagSelectList() {
      subapi._w.skinTestManage.getTagSelectList({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.subList;
          rs.forEach((ele) => {
            arr.push({
              label: ele.sortName,
              value: ele.id,
              children: [],
            });
            let children = [];
            ele.labelTableList.forEach((item) => {
              children.push({
                label: item.name,
                value: item.id,
              });
            });
            arr[arr.length - 1].children = children;
          });
          this.tagSelectList = [
            {
              label: res.data.sortName,
              value: res.data.id,
              children: arr,
            },
          ];
        }
      });
    },
    addProductChoose(index) {
      // 在当前skinTestQuestionList数组[]
      console.log(this.form.skinTestQuestionList[index]);
      let lastNum = 0;
      if (
        this.form.skinTestQuestionList[index].skinTestProductList.length == 0
      ) {
      } else {
        lastNum =
          this.form.skinTestQuestionList[index].skinTestProductList.slice(-1)[0]
            .number;
      }
      let isEmpty = this.form.skinTestQuestionList[
        index
      ].skinTestProductList.every((ele) => ele.productId);
      let isHvaeDefault = this.form.skinTestQuestionList[
        index
      ].skinTestProductList.some((ele) => ele.isDefault == 1);
      if (isEmpty) {
        this.form.skinTestQuestionList[index].skinTestProductList.push({
          productId: "",
          number: lastNum ? lastNum + 1 : 1,
          id: new Date().getTime(),
          isDefault: isHvaeDefault ? 0 : 1,
        });
      } else {
        this.$message.error("请先选择产品!");
      }
    },

    getProductSelectList() {
      subapi._w.skinTestManage.getProductSelectList({}).then((res) => {
        if (res.err === 0) {
          console.log(res);
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              name: ele.productName,
              id: ele.id,
            });
          });
          this.productSelectList = arr;
        }
      });
    },

    getAnalyseSelectList() {
      // getAnalyseSelectList
      subapi._w.skinTestManage.getAnalyseSelectList({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.titleName,
              value: ele.id,
              children: [],
            });
            let children = [];
            ele.skinTestAnalyseList.forEach((item) => {
              children.push({
                label: item.titleName,
                value: item.id,
              });
            });
            arr[arr.length - 1].children = children;
          });
          this.analyseSelectList = arr;
        }
      });
    },

    getTypeSelectList() {
      subapi._w.skinTestManage.getTypeSelectList({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              name: ele.name,
              id: ele.id,
            });
          });
          this.skinTestTypeSelectList = arr;
        }
      });
    },

    // 新增选项
    addChoose() {
      // 1. 2. 3. 4. 以此类推
      let lastNum = this.form.skinTestQuestionList.slice(-1)[0].number;
      let isEmpty = this.form.skinTestQuestionList.every((ele) => ele.title);
      let lastSort = this.form.skinTestQuestionList.slice(-1)[0].sort;
      if (isEmpty) {
        this.form.skinTestQuestionList.push({
          title: "",
          number: lastNum ? lastNum + 1 : 1,
          sort: lastSort ? lastSort + 1 : 1,
          score: 0,
          id: new Date().getTime(),
          type: 2,
          chooseAnalysis: "",
          chooseId: "",
          skinTestProductList: [
            {
              id: new Date().getTime(),
              productId: "",
              number: 1,
              isDefault: 1,
            },
          ],
          analyseId: "",
        });
      } else {
        this.$message.error("请先填写选项内容!");
      }
    },
    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          // 检查每个选项的名字是否填写
          let isEmpty = this.form.skinTestQuestionList.every(
            (ele) => ele.title
          );
          if (!isEmpty) {
            this.$message.error("请先填写选项内容!");
            return;
          }

          let obj = {};
          obj.id = this.form.id;
          obj.name = this.form.name;
          obj.score = this.form.score;
          obj.sort = this.form.sort;
          obj.remark = this.form.remark;
          obj.type = "1";
          obj.chooseType = this.form.chooseType;
          if (this.form.chooseType == 2) {
            obj.chooseMax = this.form.chooseMax;
          }
          obj.skinTypeId = this.form.skinTypeId;
          let skinTestQuestionList = [];
          this.form.skinTestQuestionList.forEach((ele) => {
            let skinTestProductList = [];
            ele.skinTestProductList.forEach((item) => {
              skinTestProductList.push({
                id: item.productId,
                isDefault: item.isDefault ? item.isDefault : 0,
              });
            });
            let analyseId = "";
            if (ele.analyseId) {
              analyseId = ele.analyseId[1];
            }
            let tagId = "";
            if (ele.tagId) {
              tagId = ele.tagId[2];
            }
            skinTestQuestionList.push({
              name: ele.title,
              sort: ele.sort,
              score: ele.score,
              type: ele.type,
              skinTestProductList: skinTestProductList,
              analyseId: analyseId,
              tagId: tagId,
              id: ele.chooseId,
            });
          });
          obj.skinTestQuestionList = skinTestQuestionList;
          obj.isProduct = this.form.isProduct;
          this.loading = true;

          subapi._w.skinTestManage.addOrUpQuestion(obj).then((res) => {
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

    closeForm() {
      this.$emit("closeForm", true);
    },
  },
  components: {
    xEditor,
    TemDialog,
    CourseDialog,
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

    .head {
      text-align: left;
      padding-right: 30px;
      margin-top: 20px;
      width: 100%;
      height: 80px;
      line-height: 64px;
      border-top: 1px solid #dcdfe6;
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
  