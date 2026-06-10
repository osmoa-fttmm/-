<template>
  <div class="goods_main">

    <div class="title">签到活动配置</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消编辑，返回签到活动列表</el-button>
      </div>
      <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
        <el-row>
          <el-col :span="13">
            <el-form-item label="活动标题" prop="title">
              <el-input size="small" v-model="form.title" class="form_input" placeholder="请输入签到活动标题">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="活动描述" prop="description">
              <el-input type="textarea" :rows="4" size="small" v-model="form.description" class="form_input" placeholder="请输入签到活动描述">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="负责人手机号" prop="phone">
              <el-input size="small" v-model="form.phone" class="form_input" placeholder="请输入负责人手机号">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="签到地点" prop="place">
              <el-input size="small" v-model="form.place" class="form_input" placeholder="请输入签到地点">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="签到时间" prop="signinTimeRange">
              <el-date-picker v-model="form.signinTimeRange" @change="changeTimeRange($event)" type="datetimerange" range-separator="至" start-placeholder="开始签到" end-placeholder="结束签到">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="是否挂载评估问卷" prop="isFeedback">
              <el-radio-group v-model="form.isFeedback" @change="changeFeedBack($event)">
                <el-radio :label="1">是，挂载后完成签到显示评估按钮</el-radio>
                <el-radio :label="2">否，完成签到后不需要评估</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="13" v-if="form.isFeedback == 1">
            <el-form-item label="评估问卷名称">
              <el-input size="small" v-model="form.trainFeedbackInfo.title" class="form_input" placeholder="请输入评估问卷名称">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13" v-if="form.isFeedback == 1">
            <el-form-item label="评估问卷说明">
              <el-input type="textarea" :rows="4" size="small" v-model="form.trainFeedbackInfo.info" class="form_input" placeholder="请输入评估问卷说明">
              </el-input>
            </el-form-item>
          </el-col>
          <!-- xx -->
          <el-col :span="24" v-if="this.form.isFeedback == 1">
            <el-form-item label="试卷题目自定义" required>
              <div style="border-radius:20px;box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;display: flex;flex-direction: column;">
                <div style="font-size: 30px;font-weight: 600;margin-left: auto;margin-right: auto;margin-top: 20px;">
                  {{ form.trainFeedbackInfo.title}}
                </div>
                <div style="font-size: 20px;font-weight: 300;margin-left: auto;margin-right: auto;margin-top: 20px;">
                  <span>{{ form.trainFeedbackInfo.info }}</span>
                </div>
                <div v-for="(item, index) in form.trainFeedbackQuestion" :key="index"
                  style="border-radius:20px;font-weight: 600; margin-bottom: 10px;display: inline-block;margin-top: 20px;margin-left: auto;margin-right: auto; box-shadow: rgba(0, 0, 0, 0.08) 0px 4px 12px;padding: 10px;width: 70%;">
                  <el-col :span="24">
                    <span style="margin: 0 10px">第</span>
                    <span style="color: #606266">
                      <el-input :disabled="true" style="width: 130px" size="small" v-model="item.sort"></el-input><span style="margin: 0 10px">个题目</span>
                    </span>
                    <span style="margin: 0 10px">请选择题目类型</span>
                    <el-select style="width: 130px" size="small" v-model="item.type">
                      <el-option v-for="ele in quertionsTypeList" :key="ele.id" :label="ele.name" :value="ele.id">
                      </el-option>
                    </el-select>
                  </el-col>

                  <el-col :span="20">
                    <div style="margin-top: 10px;"></div>
                    <span style="margin: 0 10px">请输入题目名称：</span>
                    <el-input size="small" v-model="item.title" class="form_input" placeholder="请输入">
                    </el-input>
                  </el-col>
                  <el-col :span="20" v-if="item.type == '2'">
                    <el-divider></el-divider>
                    <div style="margin: 0 10px">单选选项清单：</div>
                    <el-divider></el-divider>
                    <div v-for="(subitem, subindex) in item.options" :key="subindex"
                      style="border-radius:20px;font-weight: 600; margin-bottom: 10px;display: inline-block;margin-top: 20px;margin-left: auto;margin-right: auto; box-shadow: rgba(0, 0, 0, 0.16) 0px 3px 6px, rgba(0, 0, 0, 0.23) 0px 3px 6px;padding: 10px;width: 90%;">
                      <el-col :span="13">
                        <span style="margin: 0 10px">第</span>
                        <span style="color: #606266">
                          <el-input :disabled="true" style="width: 130px" size="small" v-model="subitem.sort"></el-input><span style="margin: 0 10px">个选项</span>
                        </span>
                      </el-col>

                      <el-col :span="13">
                        <div style="margin-top: 10px;"></div>
                        <span style="margin: 0 10px">请输入选项名称：</span>
                        <el-input size="small" v-model="subitem.title" class="form_input" placeholder="请输入">
                        </el-input>
                      </el-col>

                      <el-col :span="6" :offset="18">
                        <el-divider></el-divider>
                        <div style="margin-top: 10px;">
                          <span v-if="!form.id && index != 0 && form.type != 3"
                            style="padding: 10px; margin-top: 20px; box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;margin-left: 10px; background-color: #f56c6c;color: #fff;border-radius: 5px; cursor: pointer"
                            @click="delChooseOption(index,subindex)">
                            <i class="el-icon-remove-outline"></i>
                            删除选项
                          </span>
                        </div>
                      </el-col>
                    </div>

                  </el-col>

                  <el-col :span="24" v-if="item.type == '2'">
                    <div style="width: 100%; display: flex;flex-direction: column;margin-top: 20px;">
                      <div style="margin-left: auto;margin-right: auto;">
                        <span
                          style="background-color: #409eff; color: #fff; cursor: pointer; margin-right: 20px;padding: 10px;box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;border-radius: 5px;"
                          @click="addChooseOption(index)"><i></i> 新增选项</span>
                      </div>
                    </div>
                  </el-col>

                  <el-col :span="6">
                    <el-divider></el-divider>
                    <div style="margin-top: 10px;">
                      <span
                        style="padding: 10px; margin-top: 20px; box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;margin-left: 10px; background-color: #f56c6c;color: #fff;border-radius: 5px; cursor: pointer"
                        @click="delChoose(index)">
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
                        @click="addChoose()"><i></i> 新增题目</span>
                    </div>
                  </div>
                </el-col>
              </el-row>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="签到活动类型" prop="signInMode">
              <el-radio-group v-model="form.signInMode">
                <el-radio :label="1">扫码签到</el-radio>
                <el-radio :label="2">口令签到</el-radio>
                <el-radio :label="3">扫码+口令二者即可</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="备注" prop="remark">
              <el-input type="textarea" :rows="6" size="small" v-model="form.remark" class="form_input" placeholder="请输入备注">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="footer">
          <el-button type="success" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">{{
                        loading ? "提交中 ..." :
                        "确 认 保 存" }}</el-button>
        </div>
      </el-form>
    </div>
    <div v-if="form.isFeedback == 1"
      style="padding-top: 30px;padding-bottom: 30px; padding-left:20px;padding-right:20px; overflow:auto; box-shadow: rgba(0, 0, 0, 0.25) 0px 25px 50px -12px; border-radius:20px;position: fixed; top: 20%; right: 100px; max-width: max-content; min-width: 10%; max-height: 70%;min-height: 30%; background-color: rgba(255, 255, 255, 0.5); z-index: 999; display: flex; flex-direction: column;box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;">
      <span style="margin: 0 10px;padding-bottom: 20px;font-size: 30px;font-weight: 600;">题目预览</span>
      <el-timeline>
        <el-timeline-item v-for="(activity, index) in form.trainFeedbackQuestion" :key="index" :icon="activity.icon" :type="activity.type" :color="activity.color" :timestamp="activity.timestamp">
          {{activity.sort}}、{{activity.title}}
        </el-timeline-item>
      </el-timeline>
    </div>
  </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import { formatDateTime } from "@/utils/utils.js";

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
        title: "",
        description: "",
        phone: "",
        place: "",
        signinTimeRange: [],
        signInStartTime: "",
        signInEndTime: "",
        signInMode: 1,
        remark: "",
        isFeedback: 2,
        trainFeedbackInfo: {
          id: "",
          title: "",
          info: "",
        },
        trainFeedbackQuestion: [{}],
        historyIsFeedback: "",
      },
      loading: false,
      boxLoading: false,
      quertionsTypeList: [
        { id: "1", name: "简答题" },
        { id: "2", name: "单选题" },
        { id: "3", name: "打分题" },
      ],
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {
        title: [{ required: true, message: "请输入签到活动标题" }],
        description: [{ required: true, message: "请输入签到活动描述" }],
        signinTimeRange: [{ required: true, message: "请选择签到时间" }],
        signInMode: [{ required: true, message: "请选择签到活动类型" }],
        isFeedback: [{ required: true, message: "请选择是否挂载评估问卷" }],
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
        this.getActivitySignInDetail();
      }
    },
    changeFeedBack(e) {
      console.log(e);
      if (e == 1) {
        // 判断是否历史为1
        if (this.form.historyIsFeedback == 1) {
        } else {
          this.getFeedbackInfo();
        }
      }
    },
    //获取评估问卷模板
    getFeedbackInfo() {
      subapi._w.trainManage.getFeedbackInfoDetail().then((res) => {
        if (res.err === 0) {
          let rs = res;
          this.form.trainFeedbackInfo.id = rs.data.id;
          this.form.trainFeedbackInfo.info = rs.data.info;
          this.form.trainFeedbackInfo.title = rs.data.title;
          this.form.trainFeedbackQuestion = rs.data.trainFeedbackQuestion;
          this.form.trainFeedbackQuestion.forEach((item, index) => {
            if (item.type == "1") {
              item.timestamp = "简答题";
              item.icon = "el-icon-edit";
              item.color = "#409eff";
            } else if (item.type == "2") {
              item.timestamp = "单选题";
              item.icon = "el-icon-check";
              item.color = "#67c23a";
            } else if (item.type == "3") {
              item.timestamp = "打分题";
              item.icon = "el-icon-star-on";
              item.color = "#e6a23c";
            }
          });
        }
      });
    },
    // 获取签到活动详情
    getActivitySignInDetail() {
      this.boxLoading = true;
      subapi._w.trainManage
        .getActivitySignInDetail({ id: this.form.id })
        .then((res) => {
          if (res.err === 0) {
            this.form.title = res.data.title;
            this.form.description = res.data.description;
            this.form.phone = res.data.phone || "";
            this.form.place = res.data.place || "";
            this.form.signInStartTime = res.data.signInStartTime;
            this.form.signInEndTime = res.data.signInEndTime;
            this.form.signInMode = parseInt(res.data.signInMode);
            this.form.remark = res.data.remark || "";
            this.form.signinTimeRange = [
              res.data.signInStartTime,
              res.data.signInEndTime,
            ];
            this.form.isFeedback = res.data.isFeedback
              ? parseInt(res.data.isFeedback)
              : 2;
            this.form.historyIsFeedback = parseInt(res.data.isFeedback);
            if (this.form.isFeedback == 1) {
              this.form.trainFeedbackInfo.id = res.data.trainFeedbackInfo.id;
              this.form.trainFeedbackInfo.info =
                res.data.trainFeedbackInfo.info;
              this.form.trainFeedbackInfo.title =
                res.data.trainFeedbackInfo.title;
              this.form.trainFeedbackQuestion =
                res.data.trainFeedbackInfo.trainFeedbackQuestion;
              // this.form.trainFeedbackQuestion =
              // res.data.trainFeedbackQuestion;
              this.form.trainFeedbackQuestion.forEach((item, index) => {
                if (item.type == "1") {
                  item.timestamp = "简答题";
                  item.icon = "el-icon-edit";
                  item.color = "#409eff";
                } else if (item.type == "2") {
                  item.timestamp = "单选题";
                  item.icon = "el-icon-check";
                  item.color = "#67c23a";
                } else if (item.type == "3") {
                  item.timestamp = "打分题";
                  item.icon = "el-icon-star-on";
                  item.color = "#e6a23c";
                }
              });
            }
          } else {
            this.$message.error(res.msg);
          }
          this.boxLoading = false;
        });
    },
    addChooseOption(index) {
      let obj = {
        sort: this.form.trainFeedbackQuestion[index].options.length + 1,
        type: "1",
        title: "",
      };
      this.form.trainFeedbackQuestion[index].options.push(obj);
    },
    addChoose() {
      let obj = {
        sort: this.form.trainFeedbackQuestion.length + 1,
        title: "",
        type: "1",
        options: [],
      };
      this.form.trainFeedbackQuestion.push(obj);
    },
    delChooseOption(index, subindex) {
      this.form.trainFeedbackQuestion[index].options.splice(subindex, 1);
      //  重新计算options排序sort
      this.form.trainFeedbackQuestion[index].options.forEach((item, index) => {
        item.sort = index + 1;
      });
    },
    delChoose(index) {
      this.form.trainFeedbackQuestion.splice(index, 1);
      // 重新计算排序sort
      this.form.trainFeedbackQuestion.forEach((item, index) => {
        item.sort = index + 1;
      });
    },

    // 变更签到活动时间
    changeTimeRange(e) {
      this.form.signInStartTime = formatDateTime(e[0]);
      this.form.signInEndTime = formatDateTime(e[1]);
    },
    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          if (this.form.isFeedback == 1) {
            // 检查问卷标题和问卷说明是否为空
            if (
              !this.form.trainFeedbackInfo.title ||
              !this.form.trainFeedbackInfo.info
            ) {
              this.$message.error("请填写完整的问卷标题与说明信息");
              return;
            }
            // 每一个题目要确保title不为空
            let flag = true;
            this.form.trainFeedbackQuestion.forEach((item, index) => {
              if (!item.title) {
                flag = false;
              }
            });
            if (!flag) {
              this.$message.error("请填写完整的题目信息");
              return;
            }
            // 如果题目是单选题，需要确保至少有一个选择，并且该选择的title不为空
            let flag2 = true;
            this.form.trainFeedbackQuestion.forEach((item, index) => {
              if (item.type == "2") {
                if (item.options.length == 0) {
                  flag2 = false;
                }
                item.options.forEach((subitem, subindex) => {
                  if (!subitem.title) {
                    flag2 = false;
                  }
                });
              }
            });
            if (!flag2) {
              this.$message.error("请填写完整的选项信息");
              return;
            }
          }
          let obj = {};
          obj.id = this.form.id;
          obj.title = this.form.title;
          obj.description = this.form.description;
          obj.phone = this.form.phone;
          obj.place = this.form.place;
          obj.signInStartTime = this.form.signInStartTime;
          obj.signInEndTime = this.form.signInEndTime;
          obj.signInMode = this.form.signInMode;
          obj.remark = this.form.remark;
          obj.isFeedback = this.form.isFeedback;
          if (this.form.isFeedback == 1) {
            let trainFeedbackInfo = {};
            trainFeedbackInfo.signInId = this.form.id;
            trainFeedbackInfo.title = this.form.trainFeedbackInfo.title;
            trainFeedbackInfo.info = this.form.trainFeedbackInfo.info;
            trainFeedbackInfo.isTemplate = "2";
            if (this.form.historyIsFeedback == 1) {
              trainFeedbackInfo.id = this.form.trainFeedbackInfo.id;
            }
            let trainFeedbackQuestion = [];
            this.form.trainFeedbackQuestion.forEach((item, index) => {
              let qusetionObj = {};
              if (item.id) {
                if (this.form.historyIsFeedback == 1) {
                  qusetionObj.id = item.id;
                }
              }
              qusetionObj.isTemplate = "2";
              qusetionObj.title = item.title;
              qusetionObj.type = item.type;
              qusetionObj.sort = item.sort;
              qusetionObj.signInId = this.form.id;
              if (item.type == "2") {
                let options = [];
                item.options.forEach((subitem, subindex) => {
                  let subObj = {};
                  if (subitem.id) {
                    if (this.form.historyIsFeedback == 1) {
                      subObj.id = subitem.id;
                    }
                  }
                  if (qusetionObj.id) {
                    if (this.form.historyIsFeedback == 1) {
                      subObj.quId = qusetionObj.id;
                    }
                  }
                  subObj.sort = subitem.sort;
                  subObj.title = subitem.title;
                  options.push(subObj);
                });
                qusetionObj.options = options;
              }
              trainFeedbackQuestion.push(qusetionObj);
            });
            trainFeedbackInfo.trainFeedbackQuestion = trainFeedbackQuestion;
            obj.trainFeedbackInfo = trainFeedbackInfo;
          }
          console.log(obj);
          this.loading = true;
          subapi._w.trainManage.addOrUpActivitySignIn(obj).then((res) => {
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
    formatDateTime,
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
  