/**
 * 活动签到评估问卷配置
 */
<template>
  <div class="userTag_main">
    <div class="title">活动签到评估问卷配置</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
        <el-row>
          <div style="margin-bottom: 10px;display: inline-block;margin-top: 20px;
                  box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px;
                  padding: 10px;
                  border-radius:20px;
                  width:90%;">
            <el-col :span="13">
              <el-form-item label="评估问卷名称" required >
                <el-input size="small" v-model="form.trainFeedbackInfo.title" class="form_input" placeholder="请输入评估问卷名称">
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="评估问卷说明" required>
                <el-input type="textarea" :rows="4" size="small" v-model="form.trainFeedbackInfo.info" class="form_input" placeholder="请输入评估问卷说明">
                </el-input>
              </el-form-item>
            </el-col>
            <!-- xx -->
            <el-col :span="24">
              <el-form-item label="试卷题目自定义" required>
                <div style="border-radius:20px;box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;display: flex;flex-direction: column;">
                  <div style="font-size: 30px;font-weight: 600;margin-left: auto;margin-right: auto;margin-top: 20px;">
                    {{ form.trainFeedbackInfo.title}}
                  </div>
                  <div style="font-size: 20px;font-weight: 300;margin-left: auto;margin-right: auto;margin-top: 20px;">
                    <span>{{ form.trainFeedbackInfo.info }}</span>
                  </div>
                  <div  v-for="(item, index) in form.trainFeedbackQuestion" :key="index"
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
                        <span
                          style="background-color: #409eff; color: #fff; cursor: pointer; margin-right: 20px;padding: 10px;box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;border-radius: 5px;"
                          @click="addChoose()"><i></i> 新增题目</span>
                      </div>
                    </div>
                  </el-col>
                </el-row>
              </el-form-item>
            </el-col>
          </div>

        </el-row>

        <div class="footer">
          <el-button type="success" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">
            {{ loading ? "提交中 ..." : "确 认 保 存" }}
          </el-button>
        </div>
      </el-form>
    </div>
    <div
      style="padding-top: 30px;padding-bottom: 30px; padding-left:20px;padding-right:20px; overflow:auto; box-shadow: rgba(0, 0, 0, 0.25) 0px 25px 50px -12px; border-radius:20px;position: fixed; top: 20%; right: 100px; max-width: max-content; min-width: 10%; max-height: 70%;min-height: 30%; background-color: rgba(255, 255, 255, 0.5); z-index: 999; display: flex; flex-direction: column;box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;">
      <span style="margin: 0 10px;padding-bottom: 20px;font-size: 30px;font-weight: 600;">题目预览</span>
      <el-timeline>
        <el-timeline-item  v-for="(activity, index) in form.trainFeedbackQuestion" :key="index" :icon="activity.icon" :type="activity.type" :color="activity.color" 
          :timestamp="activity.timestamp">
          {{activity.sort}}、{{activity.title}}
        </el-timeline-item>
      </el-timeline>
    </div>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import { formatDateTime } from "@/utils/utils.js";
import xEditor from "@/xtcomponents/xtComps/xEditor";

export default {
  components: {
    xEditor,
  },
  data() {
    return {
      routeData: { name: "train_trainFeedbackConfig_index" },
      loading: false,
      boxLoading: false,
      loading: false,
      form: {
        trainFeedbackInfo: {
          id: "",
          title: "",
          info: "",
        },
        trainFeedbackQuestion: [{}],
      },
      quertionsTypeList: [
        { id: "1", name: "简答题" },
        { id: "2", name: "单选题" },
        { id: "3", name: "打分题" },
      ],
    };
  },
  computed: {
    formRules() {
      return {
 
      };
    },
  },
  created() {
    this.getDatas();
  },
  methods: {
    //获取评估问卷模板
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      console.log('this.pageOpitons',this.pageOpitons);
      subapi._w.trainManage
        .getFeedbackInfoDetail(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_TABLELOADING", false);
            let rs = res;
            this.form.trainFeedbackInfo.id = rs.data.id;
            this.form.trainFeedbackInfo.info = rs.data.info;
            this.form.trainFeedbackInfo.title = rs.data.title;
            this.form.trainFeedbackQuestion = rs.data.trainFeedbackQuestion;
            this.form.trainFeedbackQuestion.forEach((item, index) => {
              // item.icon = "el-icon-more";
           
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
    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          // 检查问卷标题和问卷说明是否为空
          if (!this.form.trainFeedbackInfo.title || !this.form.trainFeedbackInfo.info) {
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
          let obj = {};
          obj.id = this.form.trainFeedbackInfo.id;
          obj.title = this.form.trainFeedbackInfo.title;
          obj.info = this.form.trainFeedbackInfo.info;
          obj.isTemplate = '1';
          let trainFeedbackQuestion = [];
          this.form.trainFeedbackQuestion.forEach((item, index) => {
            let qusetionObj = {};
            // 如果存在item.id，说明是已经存在的题目，则设置id，否则不设置id
            if (item.id) {
              qusetionObj.id = item.id;
            }
            qusetionObj.isTemplate = '1';
            qusetionObj.title = item.title;
            qusetionObj.type = item.type;
            qusetionObj.sort = item.sort;
            if (item.type == "2") {
              let options = [];
              item.options.forEach((subitem, subindex) => {
                let subObj = {};
                if (subitem.id) {
                  subObj.id = subitem.id;
                }
                if (qusetionObj.id) {
                  subObj.quId = qusetionObj.id;
                }

                subObj.sort = subitem.sort;
                subObj.title = subitem.title;
                options.push(subObj);
              });
              qusetionObj.options = options;
            }
            trainFeedbackQuestion.push(qusetionObj);
          });
          obj.trainFeedbackQuestion = trainFeedbackQuestion;
          console.log(obj);
          subapi._w.trainManage.updateFeedbackInfo(obj).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.getDatas();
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
    closeForm(ref) {
      this.$refs[ref].resetFields();
    },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
  .add-button {
    width: 30%;
    margin: 0 10px;
    height: 100%;
    background: #fff;
    border: 1px solid #ebeef5;
    border-radius: 4px;
    color: #409eff;
    font-size: 20px;
    padding: 10px 0;
    text-align: center;
    cursor: pointer;
  }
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
      text-align: left;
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
