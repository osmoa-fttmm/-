<template>
  <div class="goods_main">
    <div class="title">音乐信息</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">点此返回</el-button>
      </div>
      <el-descriptions title="音乐信息" border :column="1" >
        <el-descriptions-item label="音乐名称">{{form.name}}</el-descriptions-item>
        <el-descriptions-item label="编号">{{form.sort}}</el-descriptions-item>
        <el-descriptions-item label="音乐详情" > 
          <audio controls style='max-width: 300px;'>
            <source :src="form.src" type="audio/mpeg">
            您的浏览器不支持audio元素。
          </audio> </el-descriptions-item>
        <el-descriptions-item label="备注">{{form.remark}}</el-descriptions-item>
      </el-descriptions>
    </div>
  </div>
</template>
  
<script>
import subapi from "@/api/subapi";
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
        id: "", //音乐id
        name: "", // 音乐名称
        sort: 0, //音乐编码
        src: "", //音乐详情
        remark: "", //备注
      },
      loading: false,
      boxLoading: false,
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {};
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

    closeForm() {
      this.$emit("closeForm", true);
    },
  },
  components: {},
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
  