<template>
  <div class="goods_main">
    <div class="title">试题详情</div>

    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="footer">
        <el-button plain size="medium " @click="closeForm" icon="el-icon-back" type="primary">关闭详情，返回试题列表</el-button>
      </div>
      <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
        label-position="top">
        <el-row>
          <el-col :span="24">
            <el-form-item label="题目" prop="title">
              <el-input size="small" v-model="form.title" class="form_input" placeholder="请输入考试题目">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="关联试卷" prop="testpaper_id">
              <el-select style="width: 300px" size="small" v-model="form.testpaper_id">
                <el-option v-for="ele in examList" :key="ele.id" :label="ele.name" :value="ele.id">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="题型" prop="type">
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
            <el-form-item label="选项（单选及多选需4个选项）" required>
              <div v-for="(item, index) in nums" :key="index"
                class="option-card">
                <span style="margin: 0 10px">选项内容为：</span>
                <el-input placeholder="请输入选项" style="width: 500px" size="small" v-model.nums="item.name"
                  :disabled="form.type == 3" required></el-input>
                <span style="margin: 0 10px;"
                  :class="item.isRight == '1' || item.isRight == 1 ? 'text-success' : 'text-error'">{{ item.isRight ==
                    '1' || item.isRight == 1 ? '当前为正确答案，点此修改' : '当前为错误答案，点此修改' }}</span>
                <el-select style="width: 130px" size="small" v-model.nums="item.isRight"
                  @change="isRightChange(item.id)">
                  <el-option v-for="ele in rightList" :key="ele.id" :label="ele.name" :value="ele.id">
                  </el-option>
                </el-select>
              </div>
              <div v-if="form.type!=3  && nums.length<4">
                <span
                  class="add-option-btn"
                  @click="addChoose"><i class="el-icon-plus"></i> 新增选项</span>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="footer">
          <el-button type="primary" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">{{ loading
            ? "提交中 ..." :
            "确 认 保 存" }}</el-button>
        </div>
      </el-form>
      <el-dialog :visible.sync="imgDialog" custom-class="imgDialog" width="450px">
        <img style="width: 375px; height: 812px; margin: 0 auto" src="../../../../assets/imgs/example.png" alt="" />
      </el-dialog>
    </div>
  </div>
</template>

<script>
import mrzzapi from "@/api/mrzzapi";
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
        title: "",
        questionAnalysis: "",
        testpaper_id: "",
      },
      nums: [
        {
          name: "",
          isRight: "2",
          sort: 1,
          id: new Date().getTime(),
        },
      ],
      rightList: [
        { name: "正确", id: "1" },
        { name: "错误", id: "2" },
      ],
      prevType: 1,
      loading: false,
      isFooter: false,
      imgDialog: false,
      isClear: false,
      boxLoading: false,
      examList: [],
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {
        title: [{ required: true, message: "请输入试题题目名称" }],
        testpaper_id: [{ required: true, message: "请选择关联试卷" }],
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
      this.getExamSelectList();
    },
    getExamSelectList() {
      mrzzapi._z.baExamManage.getExamSelectList({}).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          rs.forEach((ele) => {
            ele.name = ele.title;
            ele.id = ele.testpaper_id;
          });
          this.examList = rs;
        }
      });
    },
    isRightChange(id) {
      // 如果是单选题或者判断题，将其他选项的正确答案改为错误
      if (this.form.type == 1 || this.form.type == 3) {
        this.nums.forEach((ele) => {
          if (ele.id != id) {
            ele.isRight = "2";
          }
        });
      }
    },
    radioChange(newType) {
      const oldType = this.prevType

      // 切换到判断题
      if (newType == 3) {
        const hasContent = this.nums.some(item => item.name && item.name.trim() !== '')
        const doSwitch = () => {
          this.nums = [
            { name: '对', isRight: '1', sort: 1, id: Date.now() },
            { name: '错', isRight: '2', sort: 2, id: Date.now() + 1 }
          ]
          this.prevType = newType
        }
        if (hasContent) {
          this.$confirm(
            '切换为判断题将替换当前所有选项为固定的「对/错」选项，已填写的选项内容将丢失。是否确认切换？',
            '切换题型确认',
            {
              type: 'warning',
              confirmButtonText: '确认切换',
              cancelButtonText: '取消',
              closeOnClickModal: false
            }
          ).then(() => {
            doSwitch()
          }).catch(() => {
            this.form.type = oldType
          })
        } else {
          doSwitch()
        }
        return
      }

      // 从判断题切换出来
      if (oldType == 3) {
        if (newType == 1) {
          // 判断→单选：生成4个空白选项
          this.nums = [
            { name: '', isRight: '2', sort: 1, id: Date.now() },
            { name: '', isRight: '2', sort: 2, id: Date.now() + 1 },
            { name: '', isRight: '2', sort: 3, id: Date.now() + 2 },
            { name: '', isRight: '2', sort: 4, id: Date.now() + 3 }
          ]
          this.$message.info('已切换为单选题。请填写 4 个选项并选择 1 个正确答案。')
        } else if (newType == 2) {
          // 判断→多选：生成4个空白选项
          this.nums = [
            { name: '', isRight: '2', sort: 1, id: Date.now() },
            { name: '', isRight: '2', sort: 2, id: Date.now() + 1 },
            { name: '', isRight: '2', sort: 3, id: Date.now() + 2 },
            { name: '', isRight: '2', sort: 4, id: Date.now() + 3 }
          ]
          this.$message.info('已切换为多选题。请填写 4 个选项并选择至少 2 个正确答案。')
        }
        this.prevType = newType
        return
      }

      // 多选→单选：保留选项内容，只保留第一个正确答案
      if (oldType == 2 && newType == 1) {
        let foundRight = false
        this.nums.forEach(item => {
          if (item.isRight == '1' || item.isRight == 1) {
            if (foundRight) {
              item.isRight = '2'
            }
            foundRight = true
          }
        })
        if (foundRight) {
          this.$message.info('已切换为单选题。已自动保留第一个正确答案，其余正确标记已取消。')
        }
        // 补齐到4个选项
        while (this.nums.length < 4) {
          this.nums.push({
            name: '',
            isRight: '2',
            sort: this.nums.length + 1,
            id: Date.now() + this.nums.length
          })
        }
      }

      // 单选→多选：保留全部选项和正确答案，提示需补选
      if (oldType == 1 && newType == 2) {
        this.$message.warning('已切换为多选题。多选题需要至少 2 个正确答案，请标记更多正确选项。')
        // 补齐到4个选项
        while (this.nums.length < 4) {
          this.nums.push({
            name: '',
            isRight: '2',
            sort: this.nums.length + 1,
            id: Date.now() + this.nums.length
          })
        }
      }

      this.prevType = newType
    },
    // 提交表单
    submitForm() {
      let isEmpty = this.nums.every((ele) => ele.name);
      if (!isEmpty) {
        return this.$message.error("请填写选项内容!");
      }
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          // 如果是单选题或者判断题，只能有一个正确答案
          if (this.form.type == 1 || this.form.type == 3) {
            let rightNum = this.nums.filter((ele) => ele.isRight == '1');
            if (rightNum.length > 1) {
              return this.$message.error("单选题或者判断题只能有一个正确答案!");
            }
            if (rightNum.length == 0) {
              return this.$message.error("单选题或者判断题必须有一个正确答案!");
            }
                        // 必须要有4个选项
                        if (this.nums.length != 4 && this.form.type == 1) {
              return this.$message.error("单选题必须有4个选项!");
            }
          }

          // 如果是多选题，请至少有2个选项且至少有两个正确答案
          if (this.form.type == 2) {
            let rightNum = this.nums.filter((ele) => ele.isRight == 1);
            if (rightNum.length < 2) {
              return this.$message.error("多选题请至少有两个正确答案!");
            }
            if (this.nums.length != 4) {
              return this.$message.error("多选题必须有4个选项!");
            }
          }

          // 如果sort等于null,重新计算sort 从1开始

          let chooseArray = this.nums;
          let newChooseArray = [];

          chooseArray.forEach((element) => {
            let newChoose = {
              isRight: element.isRight,
              title: element.name,
              sort: element.sort
            };
            newChooseArray.push(newChoose);
          });
          let obj = {};
          obj.type = this.form.type;
          obj.testpaper_id = this.form.testpaper_id;
          obj.title = this.form.title;
          obj.answerList = newChooseArray;
          this.loading = true;
          mrzzapi._z.baExamManage.addQuestionRecord(obj).then((res) => {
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
    addChoose() {
      let isEmpty = this.nums.every((ele) => ele.name);
      if (isEmpty) {
        this.nums.push({
          title: "",
          id: new Date().getTime(),
          isRight: "2",
          sort: this.nums.length + 1,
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

    .option-card {
      margin-bottom: 10px;
      display: inline-block;
      margin-top: 20px;
      box-shadow: rgba(149, 157, 165, 0.2) 0px 8px 24px;
      padding: 10px;
      border-radius: 10px;
    }

    .add-option-btn {
      background-color: #409eff;
      color: #fff;
      cursor: pointer;
      margin-right: 20px;
      padding: 10px;
      margin-top: 20px;
      box-shadow: rgba(149, 157, 165, 0.2) 0px 8px 24px;
      border-radius: 5px;
      display: inline-block;
      transition: opacity 0.2s;

      &:hover {
        opacity: 0.85;
      }
    }
  }
}
</style>
