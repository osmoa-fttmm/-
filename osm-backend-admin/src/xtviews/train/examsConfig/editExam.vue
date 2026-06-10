<template>
  <div class="goods_main">
    <div class="title">考试配置</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button plain size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消编辑，返回考试列表</el-button>
      </div>
      <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
        <el-row>
          <el-col :span="13">
            <el-form-item label="考试标题" prop="examTitle">
              <el-input changeQuestionType size="small" v-model="form.examTitle" class="form_input" placeholder="请输入考试标题">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="考试说明" prop="content">
              <el-input changeQuestionType type="textarea" :rows="2" size="small" v-model="form.content" class="form_input" placeholder="请输入考试说明">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="千人千面模板" prop="templateId">
              <el-col :span="8">
                <el-select changeQuestionType size="small" class="w100" clearable v-model="form.templateId" placeholder="请选择指定标签">
                  <el-option v-for="ele in templateList" :key="ele.value" :label="ele.label" :value="ele.value">
                  </el-option>
                </el-select>
              </el-col>
              <el-col :span="2" :offset="1">
                <el-button type="primary" size="mini" @click="seeTemConfig">查看模板配置</el-button>
              </el-col>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="通过分数" prop="qualifyScore">
              <el-input changeQuestionType size="small" type="number" v-model="form.qualifyScore" class="form_input" placeholder="请输入通过分数">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="考试时长（分）" prop="totalTime">
              <el-input changeQuestionType size="small" type="number" v-model="form.totalTime" class="form_input" placeholder="请输入考试时长">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="考试状态" prop="state">
              <el-radio-group changeQuestionType v-model="form.state" @change="radioChange">
                <el-radio :label="0">未开始</el-radio>
                <el-radio :label="1">进行中</el-radio>
                <el-radio :label="2">已结束</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="是否限制答题次数" prop="limitnumber">
              <el-radio-group changeQuestionType v-model="form.limitnumber">
                <el-radio :label="0">限制</el-radio>
                <el-radio :label="1">不限制</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <div v-if="form.limitnumber == 0">
              <el-form-item changeQuestionType label="答题次数（当限制答题次数时必填）">
                <el-input size="small" type="number" v-model="form.maxSubmitNumber" class="form_input" placeholder="请输入考试标题">
                </el-input>
              </el-form-item>
            </div>
          </el-col>
          <el-col :span="6">

            <el-form-item label="单选题每题分数">
              <el-input changeQuestionType size="small" type="number" v-model="form.radioScore" class="form_input" placeholder="请输入单选题每题分数">
              </el-input>
            </el-form-item>

          </el-col>
          <el-col :span="6">

            <el-form-item label="多选题每题分数">
              <el-input changeQuestionType size="small" type="number" v-model="form.multiScore" class="form_input" placeholder="请输入多选题每题分数">
              </el-input>
            </el-form-item>

          </el-col>
          <el-col :span="6">

            <el-form-item label="判断题每题分数">
              <el-input changeQuestionType size="small" type="number" v-model="form.judgeScore" class="form_input" placeholder="请输入判断题每题分数">
              </el-input>
            </el-form-item>

          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="试卷题目自定义" required>
              <div style="box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;display: flex;flex-direction: column;">
                <div style="font-size: 30px;font-weight: 600;margin-left: auto;margin-right: auto;margin-top: 20px;">
                  {{ form.examTitle ? form.examTitle : "考试标题" }}
                </div>
                <div style="font-size: 20px;font-weight: 300;margin-left: auto;margin-right: auto;margin-top: 20px;">
                  <span>题目总数：
                    <span style="font-size: 600;">
                      {{  form.radioCount + 
                            form.multiCount +
                            form.judgeCount }} </span>
                    ，总分：
                    <span style="font-size: 600;">
                      {{  form.radioCount *
                        form.radioScore +
                        form.multiCount * form.multiScore +
                        form.judgeCount * form.judgeScore }}</span></span>
                </div>
                <div style="font-size: 20px;font-weight: 500;margin-left: auto;margin-right: auto;margin-top: 20px;">
                  <span>单选题数量：{{ form.radioCount }}，总分：{{ form.radioCount * form.radioScore }}</span>
                  <span style="margin:0 10px;">多选题数量：{{ form.multiCount }}，总分：{{ form.multiCount *
                                        form.multiScore }}</span>
                  <span style="margin:0 10px;">判断题数量：{{ form.judgeCount }}，总分：{{ form.judgeCount *
                                        form.judgeScore }}</span>
                </div>
                <div v-for="(item, index) in nums" :key="index"
                  style="font-weight: 600; margin-bottom: 10px;display: inline-block;margin-top: 20px;margin-left: auto;margin-right: auto; box-shadow: rgba(0, 0, 0, 0.08) 0px 4px 12px;padding: 10px;width: 70%;">
                  <el-col :span="24">
                    <span style="margin: 0 10px">第</span>
                    <span style="color: #606266">
                      <el-input style="width: 130px" size="small" v-model="nums[index].number" changeQuestionType></el-input><span style="margin: 0 10px">个题目</span>
                    </span>
                    <span style="margin: 0 10px">请选择题目类型</span>
                    <el-select filterable style="width: 130px" size="small" v-model="nums[index].type" @change="changeQuestionType(index,item.type, item.id)">
                      <el-option v-for="ele in quertionsTypeList" :key="ele.id" :label="ele.name" :value="ele.id">
                      </el-option>
                    </el-select>
                  </el-col>

                  <el-col :span="20">
                    <div style="margin-top: 10px;"></div>
                    <span style="margin: 0 10px">请选择题目名称：</span>
                    <!-- <span style="padding: 10px;background-color: #409eff;color: #fff;border-radius: 5px;">预览题目</span> -->

                    <el-select filterable v-if="nums[index].type == '1'" size="small" class="w100" clearable v-model="nums[index].questionId" placeholder="请选择题目" @change="changeQuestionChoose($event,index)" >
                      <el-option v-for="ele in quertionsTypeOneList" :key="ele.id" :label="ele.name" :value="ele.id">
                      </el-option>
                    </el-select>
                    <el-select filterable v-if="nums[index].type == '2'" size="small" class="w100" clearable v-model="nums[index].questionId" placeholder="请选择题目" @change="changeQuestionChoose($event,index)" >
                      <el-option v-for="ele in quertionsTypeTwoList" :key="ele.id" :label="ele.name" :value="ele.id">
                      </el-option>
                    </el-select>
                    <el-select filterable v-if="nums[index].type == '3'" size="small" class="w100" clearable v-model="nums[index].questionId" placeholder="请选择题目" @change="changeQuestionChoose($event,index)" >
                      <el-option v-for="ele in quertionsTypeThreeList" :key="ele.id" :label="ele.name" :value="ele.id">
                      </el-option>
                    </el-select>

                  </el-col>

                  <el-col :span="6" :offset="18">
                    <div style="margin-top: 10px;">
                      <span v-if="!form.id && index != 0 && form.type != 3"
                        style="padding: 10px; margin-top: 20px; box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;margin-left: 10px; background-color: #f56c6c;color: #fff;border-radius: 5px; cursor: pointer"
                        @click="delChoose(item.id)">
                        <i class="el-icon-remove-outline"></i>
                        删除题目
                      </span>
                    </div>
                  </el-col>
                </div>
              </div>
              <el-row>
                <el-col :span="24">
                  <div style="width: 100%; display: flex;flex-direction: column;margin-top: 20px;">
                    <div style="margin-left: auto;margin-right: auto;">
                      <span style="background-color: #409eff; color: #fff; cursor: pointer; margin-right: 20px;padding: 10px;box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;border-radius: 5px;"
                        @click="addChoose"><i></i> 新增题目</span>
                    </div>
                  </div>
                </el-col>
              </el-row>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="footer">
          <el-button size="small" @click="closeForm">取 消</el-button>
          <el-button type="primary" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">{{
                        loading ? "提交中 ..." :
                        "确 认 保 存" }}</el-button>
        </div>
      </el-form>
      <el-dialog :visible.sync="imgDialog" custom-class="imgDialog" width="450px">
        <img style="width: 375px; height: 812px; margin: 0 auto" src="../../../assets/imgs/example.png" alt="" />
      </el-dialog>
      <div
        style="padding-top: 30px;padding-bottom: 30px; padding-left:20px;padding-right:20px; overflow:auto; box-shadow: rgba(0, 0, 0, 0.25) 0px 25px 50px -12px; border-radius:20px;position: fixed; top: 20%; right: 100px; max-width: max-content; min-width: 10%; max-height: 70%;min-height: 30%; background-color: rgba(255, 255, 255, 0.5); z-index: 999; display: flex; flex-direction: column;box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;">
        <span style="margin: 0 10px;padding-bottom: 20px;font-size: 30px;font-weight: 600;">试卷预览</span>
        <span style="margin: 0 10px;padding-bottom: 20px;font-size: 24px;font-weight: 600;">试卷名称：{{form.examTitle  ? form.examTitle : '暂无题目名称'}}</span>
        <el-timeline>
          <el-timeline-item v-for="(activity, index) in nums" :key="index" type="primary">
            【{{activity.type == 1 ? '单选题' : activity.type == 1 ? '多选题' : '判断题'}}】{{activity.number}}、{{activity.questionTitle}}
          </el-timeline-item>
        </el-timeline>
      </div>
    </div>
    <TemDialog ref="temDialogRef" />
  </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import xEditor from "@/xtcomponents/xtComps/xEditor";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";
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
        examTitle: "",
        content: "",
        qualifyScore: 100,
        totalTime: 20,
        maxSubmitNumber: 1,
        radioScore: 10,
        multiScore: 10,
        judgeScore: 10,
        judgeCount: 0,
        multiCount: 0,
        radioCount: 1,
        state: 1,
        limitnumber: 1,
        templateId: "",
      },
      nums: [
        {
          number: "1",
          type: "1",
          questionId: "",
          id: new Date().getTime(),
          questionTitle: "",
        },
      ],
      quertionsTypeList: [
        { name: "单选题", id: "1" },
        { name: "多选题", id: "2" },
        { name: "判断题", id: "3" },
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
      templateList: [],
      currentQuestionType: "1",
      currentQuestionsList: [],
      quertionsTypeOneList: [],
      quertionsTypeTwoList: [],
      quertionsTypeThreeList: [],
      id: "",
      isGetQuestionsOne: false,
      isGetQuestionsTwo: false,
      isGetQuestionsThree: false,
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {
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
      this.getListTemplate();
      this.getQuestionsList("1");
      this.getQuestionsList("2");
      this.getQuestionsList("3");
    },
    changeQuestionChoose(e, index) {
      this.nums[index].questionTitle = this.currentQuestionsList.find(
        (ele) => ele.id == e
      ).name;
    },
    // 获取试题详情
    getExamDetail() {
      this.boxLoading = true;
      subapi._w.trainManage.getExamDetail({ id: this.form.id }).then((res) => {
        if (res.err === 0) {
          let rs = res.data;
          console.log(rs);
          this.form.examTitle = rs.title;
          this.form.content = rs.content;
          this.form.qualifyScore = rs.qualifyScore;
          this.form.state = parseInt(rs.state);
          this.form.templateId = rs.scopeTemplateId;
          this.form.limitnumber = parseInt(rs.submitNumberLimit);
          this.form.maxSubmitNumber = rs.maxSubmitNumber;
          this.form.totalTime = rs.totalTime;
          this.form.radioCount = rs.radioCount;
          this.form.multiCount = rs.multiCount;
          this.form.judgeCount = rs.judgeCount;
          this.form.radioScore = rs.radioScore;
          this.form.multiScore = rs.multiScore;
          this.form.judgeScore = rs.judgeScore;
          let questionsList = rs.questions;
          let newNums = [];
          let indexNo = 1;
          questionsList.forEach((ele) => {
            let questionTitle = "";
            // questionTitle 从题目列表中获取
            this.currentQuestionsList.forEach((item) => {
              if (item.id == ele.id) {
                console.log(item);
                questionTitle = item.name;
              }else{
                console.log(item);
              }
            });
            let newChoose = {
              number: (indexNo++).toString(),
              type: ele.type,
              questionId: ele.id,
              id: new Date().getTime(),
              questionTitle: questionTitle
            };
            newNums.push(newChoose);
          });
          this.nums = newNums;

          // this.nums = newNums
          this.boxLoading = false;
        }
      });
    },
    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          // 检试题题目内每一个题目都有值
          let isAll = this.nums.every((ele) => ele.questionId);
          if (!isAll)
            return this.$message.error("请确保每一个题目都选择了对应试题!");
          // 检验通过分数不能大于试卷总分
          if (
            this.form.qualifyScore >
            this.form.radioCount * this.form.radioScore +
              this.form.multiCount * this.form.multiScore +
              this.form.judgeCount * this.form.judgeScore
          ) {
            return this.$message.error("通过分数不能大于试卷总分!");
          }
          // 当限制答题次数时，答题次数>0
          if (this.form.limitnumber == 0 && this.form.maxSubmitNumber <= 0) {
            return this.$message.error("限制答题次数时，答题次数必须大于0!");
          }
          let obj = {};

          obj.title = this.form.examTitle;
          obj.content = this.form.content;
          obj.qualifyScore = this.form.qualifyScore;
          obj.state = this.form.state;
          obj.scopeTemplateId = this.form.templateId;
          // string转int

          obj.submitNumberLimit = this.form.limitnumber;
          obj.maxSubmitNumber = this.form.maxSubmitNumber;
          obj.totalTime = this.form.totalTime;
          obj.totalScore =
            this.form.radioCount * this.form.radioScore +
            this.form.multiCount * this.form.multiScore +
            this.form.judgeCount * this.form.judgeScore;
          obj.radioCount = this.form.radioCount;
          obj.multiCount = this.form.multiCount;
          obj.judgeCount = this.form.judgeCount;
          obj.radioScore = this.form.radioScore;
          obj.multiScore = this.form.multiScore;
          obj.judgeScore = this.form.judgeScore;
          obj.id = this.form.id;
          let questionsList = [];
          let nums = this.nums;
          nums.forEach((element) => {
            let question = {
              indexNo: element.number,
              quId: element.questionId,
            };
            questionsList.push(question);
          });
          obj.questionsRelation = questionsList;

          let chooseArray = this.nums;
          let newChooseArray = [];
          chooseArray.forEach((element) => {
            let newChoose = {
              analysis: element.chooseAnalysis,
              isRight: element.isRight,
              title: element.number + element.title,
              sort: element.sort,
            };
            newChooseArray.push(newChoose);
          });

          this.loading = true;

          subapi._w.trainManage.sendExam(obj).then((res) => {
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

    //获取题目列表
    getQuestionsList(type) {
      subapi._w.trainManage.getQuestionsList({ type }).then((res) => {
        if (res.err === 0) {
          console.log(res.data);
          let rs = res.data;
          rs.forEach((ele) => {
            if (type == "1") {
              this.quertionsTypeOneList.push({
                name: ele.title,
                id: ele.id,
              });
            } else if (type == "2") {
              this.quertionsTypeTwoList.push({
                name: ele.title,
                id: ele.id,
              });
            } else if (type == "3") {
              this.quertionsTypeThreeList.push({
                name: ele.title,
                id: ele.id,
              });
            }
          });
          if (type == "1"){
            this.isGetQuestionsOne = true;
            // push到总的题目列表
            this.currentQuestionsList = this.currentQuestionsList.concat(this.quertionsTypeOneList);
          } 
          if (type == "2"){
            this.isGetQuestionsTwo = true;
            // push到总的题目列表
            this.currentQuestionsList = this.currentQuestionsList.concat(this.quertionsTypeTwoList);
          } 
          if (type == "3"){
            this.isGetQuestionsThree = true;
            // push到总的题目列表
            this.currentQuestionsList = this.currentQuestionsList.concat(this.quertionsTypeThreeList);
          }
          if (
            this.isGetQuestionsThree &&
            this.isGetQuestionsTwo &&
            this.isGetQuestionsOne
          ) {
            if (this.actParams.id !== "s") {
              this.form.id = this.actParams.id;
              this.getExamDetail();
            }
          }
        }
      });
    },
    seeTemConfig() {
      if (this.form.templateId) {
        this.$refs.temDialogRef.openDialog(this.form.templateId);
      } else {
        this.$message.error("请先选择模板");
      }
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

      let index = this.nums.findIndex((ele) => ele.id == id);
      this.nums.splice(index, 1);
      this.nums.forEach((ele, i) => {
        if (i >= index) {
          ele.number = String.fromCharCode(ele.number.charCodeAt() - 1);
        }
      });
      // 各种题型的题数
      this.computeQuestionsNumber();
    },
    // 更改题型
    changeQuestionType(index, type, id) {
      this.nums[index].questionId = "";
      this.nums[index].questionTitle = "";
      
      // 如果当前题型不是当前index对应的题目类型,则清空当前index对应的题目id

      // 各种题型的题数
      this.computeQuestionsNumber();
    },
    addChoose() {
      let lastNum = this.nums.slice(-1)[0].number;
      let isEmpty = this.nums.every((ele) => ele.questionId);

      if (isEmpty) {
        this.nums.push({
          questionId: "",
          number: lastNum ? String.fromCharCode(lastNum.charCodeAt() + 1) : "1",
          type: this.currentQuestionType,
          id: new Date().getTime(),
          questionTitle: "",
        });
        // 各种题型的题数
        this.computeQuestionsNumber();
      } else {
        this.$message.error("请先填写选项内容!");
      }
    },
    //获取千人千面模板
    getListTemplate() {
      subapi._w.templateManage.getListTemplate({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.templateName,
              value: ele.id,
            });
          });
          this.templateList = arr;
        }
      });
    },
    closeForm() {
      this.$emit("closeForm", true);
    },
    // 各种题型的题数
    computeQuestionsNumber() {
      let judgeCount = 0;
      let multiCount = 0;
      let radioCount = 0;
      this.nums.forEach((ele) => {
        if (ele.type == 1) {
          radioCount++;
        } else if (ele.type == 2) {
          multiCount++;
        } else if (ele.type == 3) {
          judgeCount++;
        }
      });
      this.form.judgeCount = judgeCount;
      this.form.multiCount = multiCount;
      this.form.radioCount = radioCount;
    },
  },

  components: {
    xEditor,
    TemDialog,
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
  