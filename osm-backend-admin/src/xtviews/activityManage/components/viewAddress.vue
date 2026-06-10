<template>
  <el-dialog
    :visible.sync="manuscriptDialog"
    width="650px"
    custom-class="dialog addressDialog"
    :destroy-on-close="true"
    :close-on-click-modal="false"
    append-to-body
    show-close
    title="查看地址"
  >
    <el-form
      label-position="top"
      :model="form"
      ref="submitForm"
      :validate-on-rule-change="false"
    >
      <el-row :gutter="20" style="padding-bottom: 20px">
        <el-col :span="22">
          <el-form-item label="收件人姓名:">
            <div class="disableInput">
              {{ form.consigneeName }}
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="22">
          <el-form-item label="收件人电话:">
            <div class="disableInput">
              {{ form.consigneePhone }}
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="22">
          <el-form-item label="省市区:">
            <div class="disableInput">
              {{ form.consigneeProvince+'/'+ form.consigneeCity+'/'+form.consigneeArea}}
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="22">
          <el-form-item label="详细地址:">
            <div class="disableInput">
              {{ form.consigneeAddress }}
            </div>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div class="demo-drawer__footer">
      <el-button size="small" type="primary" @click="manuscriptDialog = false">
        确 定
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  props: {
    // dialogData: {
    //   type: Object,
    //   default: {},
    // },
  },
  data() {
    return {
      manuscriptDialog: false,
      form: {},
    };
  },
  computed: {},
  created() {},
  methods: {
    // 开启弹窗
    openDialog(val) {
      this.form = val;
      this.manuscriptDialog = true;
    },
  },
};
</script>

<style scoped lang="scss">
.el-form-item {
  margin-bottom: 10px;
  .disableInput {
    width: 100%;
    height: 32px;
    line-height: 32px;
    border: 1px solid #dcdfe6;
    border-radius: 3px;
    padding: 0 16px;
    font-size: 12px;
    color: #606266;
    word-wrap: break-word;
  }
}
::v-deep.addressDialog{
    height: 500px;
}
::v-deep .el-form--label-top .el-form-item__label {
  padding: 0;
}
.form_input {
  width: 100%;
}
</style>
