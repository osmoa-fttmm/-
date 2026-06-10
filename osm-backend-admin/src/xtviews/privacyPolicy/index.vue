/**
  隐私及使用条款
 */
<template>
  <div class="privacyPolicy_main">
    <div class="title">隐私及使用条款</div>
    <div class="privacy">
      <x-editor
        editorClass="privacyContent"
        v-model="form.privacy"
        :isClear="isClear1"
      ></x-editor>
    </div>
    <div class="title">积分规则</div>
    <div class="privacy">
      <x-editor
        editorClass="useContent"
        v-model="form.integralRule"
        :isClear="isClear2"
      ></x-editor>
    </div>
    <!-- <div class="title">BA基础奖励规则</div>
    <div class="privacy">
      <x-editor
        editorClass="baContent"
        v-model="form.baBasicRewardRule"
      ></x-editor>
    </div> -->
    <div style="text-align: center;margin-bottom:20px;">
      <el-button
        type="primary"
        size="small"
        :loading="loading"
        @click="doSave"
        >{{ loading ? "提交中 ..." : "保 存" }}</el-button
      >
    </div>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import xEditor from "@/xtcomponents/xtComps/xEditor";
export default {
  name: "privacyPolicy",
  components: { xEditor },
  data() {
    return {
      isClear1: false,
      isClear2: false,
      loading: false,
      form: {
        id: "ad37170ab3da4482bf0b09017e7f4150",
        privacy: "", //隐私条款
        integralRule: "", //积分规则
      },
    };
  },
  computed: {},
  created() {
    this.getDetail();
  },
  methods: {
    doSave() {
      this.loading = true;
      subapi._w.privacyManage.addOrUpPrivacy(this.form).then((res) => {
        if (res.err === 0) {
          this.loading = false;
          this.$message.success(res.msg);
        }
      });
    },
    getDetail() {
      let id = "ad37170ab3da4482bf0b09017e7f4150"; //一个定死的id
      subapi._w.privacyManage.getPrivacyDetail({ id }).then((res) => {
        if (res.err === 0) {
          this.form = res.data;
        }
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.privacyPolicy_main {
  padding: 0 14px;
  .privacy {
    padding: 14px;
    button {
      width: 100px;
      height: 40px;
      background-color: #1890ff;
      margin-top: 20px;
    }
  }
}
</style>
