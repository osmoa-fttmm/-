<template>
  <div class="goods_main">
    <div class="title">卡片配置</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消新增，点此返回</el-button>
      </div>
      <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
        <el-row>
          <el-col :span="13">
            <el-form-item label="音乐名称" prop="name">
              <el-input size="small" v-model="form.name" class="form_input" placeholder="请输入音乐名称">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="编号" prop="sort">
              <el-input size="small" v-model="form.sort" class="form_input" placeholder="请输入音乐编号">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="音乐上传" required>
              <xUpAudio :action="action" @input="upAudioSuccess($event)" :value="form.src" />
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
import { formatDateTime } from "@/utils/utils.js";
import xUpAudio from "@/xtcomponents/xtComps/xUpAudio";
export default {
  props: {
    actParams: {
      type: Object,
      default: {},
    },
  },
  data() {
    return {
      action:'',
      form: {
        id: "", //音乐id
        name: "", // 音乐名称
        sort: 0, //音乐编码
        src: "", //音乐地址
      },
      loading: false,
      boxLoading: false,
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {
        name: [{ required: true, message: "请输入音乐名称" }],
        sort: [{ required: true, message: "请输入音乐编码" }],
        src: [{ required: true, message: "请上传音乐" }],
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
        this.getMusicDetail();
      }
      this.action = this.$baseUrl + "core/sys/upload";
    },
    getMusicDetail() {
      this.boxLoading = true;
      subapi._w.clockInGame.getMusicDetail({ id: this.form.id }).then((res) => {
        if (res.err === 0) {
          this.form.name = res.data.name;
          this.form.sort = parseInt(res.data.sort);
          this.form.src = res.data.src;
          this.form.remark = res.data.remark;

        } else {
          this.$message.error(res.msg);
        }
        this.boxLoading = false;
      });
    },
    upAudioSuccess(e) {
      this.form.src = e;
    },

    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {

          let obj = {};
          obj.id = this.form.id;
          obj.name = this.form.name;
          obj.sort = this.form.sort;
          obj.src = this.form.src;
          this.loading = true;

          subapi._w.clockInGame.addOrUpMusic(obj).then((res) => {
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
    xUpAudio
  },
};
</script>
  
<style scoped lang="scss">
.goods_main {
  padding: 0 28px;

  .title {
    padding-top: 10px;
    padding-bottom: 10px;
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
  