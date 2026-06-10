<template>
  <div class="goods_main">
    <div class="title">珍珠蚌配置</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消编辑，点此返回</el-button>
      </div>
      <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
        <el-row>
          <el-col :span="13">
            <el-form-item label="珍珠蚌名称" prop="name">
              <el-input key="name" size="small" v-model="form.name" class="form_input" placeholder="请输入珍珠蚌名称">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="领养珍珠蚌所需积分（默认为0）" prop="integral">
              <el-input key="integral" type="number" size="small" v-model="form.integral" class="form_input" placeholder="请输入领养珍珠蚌所需积分">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="20">
            <el-form-item label="阶段自定义" required>
              <div v-for="(item, index) in form.clamGameStages" :key="index" style="margin-bottom: 10px;display: inline-block;margin-top: 20px;
                  box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px;
                  padding: 10px;">
                <span style="margin: 0 10px">第</span>
                <span style="color: #606266">
                  <el-input style="width: 130px" size="small" v-model="form.clamGameStages[index].indexNo" disabled></el-input><span style="margin: 0 10px">个阶段</span>
                </span>
                <el-divider></el-divider>
                <div
                  style="width:100px;height:30px; line-height: 24px;text-align:center;font-weight:600; background-color: red; color: #fff; cursor: pointer; margin-right: 20px;padding: 4px;margin-top: 10px;box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;border-radius: 5px;"
                  @click="deleteClamGameStages(index)"><i></i> 删除本阶段</div>
                <el-divider></el-divider>

                <span style="margin: 0 10px">1.阶段名称为（必填）：</span>
                <el-input placeholder="请输入阶段名称" style="width: 500px" size="small" v-model="item.title" required></el-input>
                <el-divider></el-divider>
                <span style="margin: 0 10px">2.进入下一个阶段所需的经验值（必填）：</span>
                <el-input type="number" placeholder="请输入进入下一个阶段所需的经验值" style="width: 500px" size="small" v-model="item.experienceNumber" required></el-input>
                <el-divider></el-divider>
                <span style="margin: 0 10px">3.阶段图片（必传）：</span>
                <UpAvatar :action="action" @input="upAvatarSuccess($event,index)" :value="item.image" />
                <el-divider></el-divider>
                <div style="margin-top:20px">
                  <span style="margin: 0 10px">4.备注：</span>
                  <el-input type="textarea" :rows="2" size="small" v-model="item.remark" class="form_input" placeholder="请输入阶段备注">
                  </el-input>
                </div>
              </div>
              <div>
                <span
                  style="background-color: #409eff; color: #fff; cursor: pointer; margin-right: 20px;padding: 10px;margin-top: 20px;box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;border-radius: 5px;"
                  @click="addClamGameStages"><i></i> 新增阶段{{ form.clamGameStagesLength }}</span>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="是否上线" required>
              <el-radio-group v-model="form.status">
                <el-radio :label="1">上线</el-radio>
                <el-radio :label="0">不上线</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="备注" prop="remark">
              <el-input type="textarea" :rows="2" size="small" v-model="form.remark" class="form_input" placeholder="请输入备注">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="footer">
          <el-button type="success" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">
            {{ loading ? "提交中 ..." : "确 认 新 增" }}
          </el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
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
        id: "", // 珍珠蚌id
        name: "", // 珍珠蚌名称
        integral: 0, // 珍珠蚌领养所需积分
        status: 1, // 是否上线
        clamGameStages: [
          {
            experienceNumber: 100, // 进入下一个阶段需要经验值
            indexNo: 1, // 阶段序号
            title: "幼年蚌", // 阶段名称
            remark: "", // 阶段描述
            image: "", // 阶段图片
            clamId: "", // 珍珠蚌id
            id: "", // 阶段id
          },
        ], // 珍珠蚌阶段
        clamGameStagesLength: 2, // 珍珠蚌阶段长度
      },
      action: "",
      loading: false,
      boxLoading: false,
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {
        name: [{ required: true, message: "请输入标题" }],
        integral: [{ required: true, message: "请输入珍珠蚌领养所需积分" }],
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
        this.getClamDetail();
      }
      this.action = this.$baseUrl + "core/sys/upload";
    },
    getClamDetail() {
      this.boxLoading = true;
      subapi._w.clamGame.getClamDetail({ id: this.form.id }).then((res) => {
        if (res.err === 0) {
          this.form.name = res.data.name;
          this.form.integral = parseInt(res.data.integral);
          this.form.status = parseInt(res.data.status);
          this.form.remark = res.data.remark;
          this.form.clamGameStages = res.data.clamGameStages;
          // foreach clamId
          this.form.clamGameStages.forEach((item) => {
            item.clamId = this.form.id;
          });
          this.form.clamGameStagesLength = res.data.clamGameStages.length + 1;
        } else {
          this.$message.error(res.msg);
        }
        this.boxLoading = false;
      });
    },
    changeTimeRange(e) {
      this.form.startTime = formatDateTime(e[0]);
      this.form.endTime = formatDateTime(e[1]);
    },
    deleteClamGameStages(index) {
      // 1 重新计算indexNo
      this.form.clamGameStages.forEach((item, index) => {
        item.indexNo = index + 1;
      });
      // 2 删除index
      this.form.clamGameStages.splice(index, 1);
      // 3 重新计算长度
      this.form.clamGameStagesLength = this.form.clamGameStages.length + 1;
    },
    addClamGameStages() {
      // 先校验之前的阶段是否填写完整
      let flag = true;
      this.form.clamGameStages.forEach((item) => {
        if (!item.title || !item.experienceNumber || !item.image) {
          flag = false;
        }
      });
      if (!flag) {
        this.$message.error("请先完善之前的阶段信息");
        return;
      }
      this.form.clamGameStages.push({
        experienceNumber: 100, // 进入下一个阶段需要经验值
        indexNo: this.form.clamGameStages.length + 1, // 阶段序号
        title: "", // 阶段名称
        remark: "", // 阶段描述
        image: "", // 阶段图片
        clamId: this.form.id, // 珍珠蚌id
        id: "", // 阶段id
      });
      this.form.clamGameStagesLength = this.form.clamGameStages.length + 1;
    },
    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          // 检查每个阶段是否填写完整
          let flag = true;
          this.form.clamGameStages.forEach((item) => {
            if (!item.title || !item.experienceNumber || !item.image) {
              flag = false;
            }
          });
          if (!flag) {
            this.$message.error("请完善阶段信息");
            return;
          }

          let obj = {};

          obj.id = this.form.id;

          obj.name = this.form.name;
          obj.integral = this.form.integral;
          obj.status = this.form.status;
          obj.remark = this.form.remark;
          obj.clamGameStages = this.form.clamGameStages;

          // console.log(obj);
          this.loading = true;

          subapi._w.clamGame.addOrUpClam(obj).then((res) => {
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
    //单图片上传成功
    upAvatarSuccess(e, index) {
      this.form.clamGameStages[index].image = e;
    },
    closeForm() {
      this.$emit("closeForm", true);
    },
  },
  components: {
    UpAvatar,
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
  }
}
</style>
  