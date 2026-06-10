<template>
  <div class="goods_main">
    <div class="title">试题详情</div>

    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="footer">
        <el-button plain size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消编辑，返回试题列表</el-button>
        <!-- <el-button type="primary" size="small" :loading="loading" @click="submitForm">{{ loading ? "提交中 ..." :
                        "保 存" }}</el-button> -->
      </div>
      <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
        <el-row>
          <el-col :span="13">
            <el-form-item label="试题" prop="questionTitle">
              <el-input size="small" v-model="form.questionTitle" class="form_input" placeholder="请输入试题名称">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="题目标签" prop="labelId">
              <el-select multiple style="width: 130px" size="small" v-model="form.labelId">
                <el-option v-for="ele in questionLabelList" :key="ele.id" :label="ele.name" :value="ele.id">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="13">
                        <el-form-item label="所属分类"  prop="questionTitle">
                            <el-input size="small" disabled v-model="form.subject" class="form_input" placeholder="无">
                            </el-input>
                        </el-form-item>
                    </el-col> -->
          <el-col :span="13">
            <el-form-item label="题目解析" prop="questionAnalysis">
              <el-input type="textarea" :rows="2" size="small" v-model="form.questionAnalysis" class="form_input" placeholder="题目无解析">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item disabled label="题型" prop="type">
              <el-radio-group v-model="form.type" @change="radioChange">
                <el-radio :label="1">单选题</el-radio>
                <el-radio :label="2">多选题</el-radio>
                <el-radio :label="3">判断题</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="20">
            <el-form-item label="选项自定义" required>
              <div v-for="(item, index) in nums" :key="index"
                style="margin-bottom: 10px;display: inline-block;margin-top: 20px;box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px, rgb(51, 51, 51) 0px 0px 0px 3px;padding: 10px;">
                <span style="margin: 0 10px">第</span>
                <span style="color: #606266">
                  <el-input style="width: 130px" size="small" v-model.nums="item.number"></el-input><span style="margin: 0 10px">个选项</span>
                </span>
                <span style="margin: 0 10px">选项内容为（必填）：</span>
                <el-input placeholder="请输入选项" style="width: 500px" size="small" v-model.nums="item.title" required></el-input>
                <span style="margin: 0 10px;"
                  :class="item.isRight == '1' || item.isRight == 1 ? 'text-success' : 'text-error'">{{item.isRight == '1' || item.isRight == 1 ? '此选项为正确答案' : '此选项为错误答案'}}</span>
                <el-select style="width: 130px" size="small" v-model.nums="item.isRight" @change="isRightChange(item.id)">
                  <el-option v-for="ele in rightList" :key="ele.id" :label="ele.name" :value="ele.id">
                  </el-option>
                </el-select>
                <span v-if="index != 0 && form.type != 3" style="margin-left: 10px; color: #f56c6c; cursor: pointer" @click="delChoose(item.id)"><i class="el-icon-remove-outline"></i></span>
                <el-col :span="13">
                  <el-form-item label="选项解析" prop="chooseAnalysis">
                    <el-input type="textarea" :rows="2" size="small" v-model="item.chooseAnalysis" class="form_input" placeholder="选项无解析">
                    </el-input>
                  </el-form-item>
                </el-col>
              </div>

              <div v-if="form.type!=3">
                <span
                  style="background-color: #409eff; color: #fff; cursor: pointer; margin-right: 20px;padding: 10px;margin-top: 20px;box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;border-radius: 5px;"
                  @click="addChoose"><i></i> 新增选项</span>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="footer">
          <!-- <el-button size="small" @click="closeForm">取 消</el-button> -->
          <el-button type="primary" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">{{ loading ? "提交中 ..." :
                        "确 认 保 存" }}</el-button>
        </div>
      </el-form>
      <el-dialog :visible.sync="imgDialog" custom-class="imgDialog" width="450px">
        <img style="width: 375px; height: 812px; margin: 0 auto" src="../../../assets/imgs/example.png" alt="" />
      </el-dialog>
      <div 
        style="padding-top: 30px;padding-bottom: 30px; padding-left:20px;padding-right:20px; overflow:auto; box-shadow: rgba(0, 0, 0, 0.25) 0px 25px 50px -12px; border-radius:20px;position: fixed; top: 20%; right: 100px; max-width: max-content; min-width: 10%; max-height: 70%;min-height: 30%; background-color: rgba(255, 255, 255, 0.5); z-index: 999; display: flex; flex-direction: column;box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;">
        <span style="margin: 0 10px;padding-bottom: 20px;font-size: 30px;font-weight: 600;">题目预览</span>
        <span style="margin: 0 10px;padding-bottom: 20px;font-size: 24px;font-weight: 600;">题目：{{form.questionTitle  ? form.questionTitle : '暂无题目名称'}}</span>
        <span style="margin: 0 10px;padding-bottom: 20px;font-size: 20px;font-weight: 400;">类型：{{form.type == 1  ? '单选题' : form.type == 2  ? '多选题' : '判断题'}}</span>
        <span style="margin: 0 10px;padding-bottom: 20px;font-size: 18px;font-weight: 300;color: darkgray;">解析：{{form.questionAnalysis ? form.questionAnalysis : '暂无题目解析'}}</span>
        <el-timeline>
          <el-timeline-item v-for="(activity, index) in nums" :key="index" :icon="activity.isRight == 1 ? 'el-icon-circle-check' : 'el-icon-circle-close'" type="primary" :color="activity.isRight == 1 ? '#67c23a' : '#F56C6C'">
            【{{activity.isRight == 1 ? '正确' : '错误'}}】{{activity.number}}、{{activity.title}}
          </el-timeline-item>
        </el-timeline>
      </div>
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
        id: "",
        type: 1,
        questionTitle: "",
        questionAnalysis: "",
        level: "1",
        subject: "",
        labelId: [],
      },
      nums: [
        {
          title: "",
          number: "A.",
          isRight: "1",
          chooseAnalysis: "",
          sort: "1",
          quId: "",
          id: new Date().getTime(),
        },
      ],
      rightList: [
        { name: "正确", id: "1" },
        { name: "错误", id: "0" },
      ],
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
      questionLabelList: [],
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {
        questionTitle: [{ required: true, message: "请输入试题题目名称" }],
        type: [{ required: true, message: "请选择题型" }],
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
        this.getQuestionsDetail();
      }
      this.getQuestionLabelSelectList();
      // this.getProductBaseList();
    },
    /** 获取标签选择列表 */
    getQuestionLabelSelectList() {
      subapi._w.trainManage.getQuestionLabelSelectList({}).then((res) => {
        console.log("问题标签列表");
        console.log(res);
        if (res.err === 0) {
          let rs = res.data;
          rs.forEach((ele) => {
            ele.id = ele.id;
            ele.name = ele.name;
          });
          this.questionLabelList = rs;
        }
      });
    },
    // 提交表单
    submitForm() {
      let isEmpty = this.nums.every((ele) => ele.title);
      if (!isEmpty) {
        return this.$message.error("请填写选项内容!");
      }
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          // 如果是单选题或者判断题，只能有一个正确答案
          if (this.form.type == 1 || this.form.type == 3) {
            let rightNum = this.nums.filter((ele) => ele.isRight == 1);
            if (rightNum.length > 1) {
              return this.$message.error("单选题或者判断题只能有一个正确答案!");
            }
          }

          // 如果是多选题，请至少有2个选项且至少有两个正确答案
          if (this.form.type == 2) {
            let rightNum = this.nums.filter((ele) => ele.isRight == 1);
            if (rightNum.length < 2) {
              return this.$message.error("多选题请至少有两个正确答案!");
            }
          }

          // 如果sort等于null,重新计算sort 从1开始

          let chooseArray = this.nums;
          let newChooseArray = [];

          chooseArray.forEach((element) => {
            let newChoose = {
              analysis: element.chooseAnalysis ? element.chooseAnalysis : "",
              isRight: element.isRight,
              title: element.number + element.title,
              sort: element.sort,
              quId: element.quId ? element.quId : this.form.id,
            };
            newChooseArray.push(newChoose);
          });
          let obj = {};
          obj.type = this.form.type;
          obj.title = this.form.questionTitle;
          obj.analysis = this.form.questionAnalysis;
          obj.answerList = newChooseArray;
          obj.id = this.form.id;
          obj.level = this.form.level ? this.form.level : "1";
          obj.subject = this.form.subject;
          obj.labelId = this.form.labelId.join(",");
          this.loading = true;
          // let obj = JSON.parse(JSON.stringify(this.form));
          subapi._w.trainManage.updateQuestions(obj).then((res) => {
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
    // 获取试题详情
    getQuestionsDetail() {
      this.boxLoading = true;
      subapi._w.trainManage
        .getQuestionsDetail({ id: this.form.id })
        .then((res) => {
          if (res.err === 0) {
            let rs = res.data;
            this.form.questionAnalysis = rs.analysis;
            this.form.questionTitle = rs.title;
            // string 转 int
            let type = parseInt(rs.type);
            this.form.type = type;
            this.form.level = rs.level;
            this.form.subject = rs.subject;
            if (rs.labelId) {
              this.form.labelId = rs.labelId.split(",");
            } else {
              this.form.labelId = [];
            }
            let nums = rs.answerList;
            let newNums = [];
            nums.forEach((element) => {
              let newNum = {
                title: element.title.slice(2),
                number: element.title.slice(0, 1) + ".",
                isRight: element.isRight,
                chooseAnalysis: element.analysis,
                sort: element.sort,
                id: element.id,
                quId: element.quId,
              };
              newNums.push(newNum);
            });
            // newNums 按照 number 排序 A. B. C. D.
            newNums.sort((a, b) => {
              return a.number.charCodeAt() - b.number.charCodeAt();
            });

            this.nums = newNums;
            this.boxLoading = false;
          }
        });
    },

    radioChange() {
      this.nums = this.$options.data().nums;
      // 如果是判断题，自动生成选项 一个为 是 一个为 否
      if (this.form.type == 3) {
        this.nums = [
          {
            title: "是",
            number: "A.",
            isRight: "1",
            sort: "1",
            id: new Date().getTime(),
          },
          {
            title: "否",
            number: "B.",
            isRight: "0",
            sort: "2",
            id: new Date().getTime() + 1,
          },
        ];
      }
    },
    delChoose(id) {
      let len = this.nums.length;
      if (len == 1) return this.$message.error("请至少保留一个选项!");
      // A. B. C. D.  删除B.选项   删除后面的number依次往前移动变成 A. B. C.
      let index = this.nums.findIndex((ele) => ele.id == id);
      this.nums.splice(index, 1);
      this.nums.forEach((ele, i) => {
        if (i >= index) {
          ele.number = String.fromCharCode(ele.number.charCodeAt() - 1) + ".";
          // int 转 string
          ele.sort = ele.sort + 1 + "";
        }
      });
    },
    isRightChange(id) {
      // 如果是单选题或者判断题，将其他选项的正确答案改为错误
      if (this.form.type == 1 || this.form.type == 3) {
        this.nums.forEach((ele) => {
          if (ele.id != id) {
            ele.isRight = "0";
          }
        });
      }
    },
    addChoose() {
      // A. B. C. D. 以此类推
      let lastNum = this.nums.slice(-1)[0].number;
      let isEmpty = this.nums.every((ele) => ele.title);

      if (isEmpty) {
        this.nums.push({
          title: "",
          number: lastNum
            ? String.fromCharCode(lastNum.charCodeAt() + 1) + "."
            : "A.",
          id: new Date().getTime(),
          isRight: "0",
          sort: this.nums.length + 1,
          quId: this.form.id,
        });
      } else {
        this.$message.error("请先填写选项内容!");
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

    .text-success {
      color: #67c23a;
    }

    .text-error {
      color: #f56c6c;
    }

    .footer {
      text-align: left;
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
  