<template>
  <div class="addManuscript_main">
    <el-dialog
      :visible.sync="manuscriptDialog"
      width="900px"
      custom-class="dialog"
      :destroy-on-close="true"
      :close-on-click-modal="false"
      append-to-body
      show-close
      title="课程详情"
    >
      <el-form
        v-loading="formLoading"
        :model="form"
        label-width="140px"
        label-position="right"
      >
        <el-row>
          <el-col :span="24">
            <div class="tab_box">
              <div class="tab_header">
                <i class="el-icon-arrow-down"></i>培训通课程
              </div>
              <el-col :span="24">
                <el-form-item label="课程名称">
                  <div>功能待完成</div>
                </el-form-item>
              </el-col>
            </div>
          </el-col>
        </el-row>
      </el-form>
      <div class="demo-drawer__footer">
        <el-button size="small" @click="manuscriptDialog = false"
          >关 闭</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>

<script>
import subapi from "@/api/subapi";

export default {
  props: {
    // 弹窗配置
    dialogOptions: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      manuscriptDialog: false,
      form: {},
      formLoading: false,
    };
  },
  computed: {},
  created() {},
  methods: {
    openDialog(id) {
      if (id) {
        this.getDetail(id);
      }
      this.manuscriptDialog = true;
    },
    getDetail(id) {
      this.formLoading = true;
      subapi._w.trainManage.getCourseDetail({ id }).then((res) => {
        this.formLoading = false;
        if (res.err === 0) {
          let rs = res.data;
          console.log(rs);
          this.form = rs;
        }
      });
    },
  },
  components: {},
};
</script>

<style scoped lang="scss">
.el-tag {
  margin-right: 5px;
}
.tab_header {
  padding: 8px;
  margin-bottom: 10px;
  border-radius: 4px;
  color: #4f504f;
  font-weight: 600;
  background-color: #f8f9f8;
  > i {
    margin: 0 15px 0 10px;
    font-weight: 700;
  }
}
.common-font {
  width: 200px;
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #606266;
  font-weight: 700;
  margin-bottom: 10px;
  > span {
    font-size: 22px;
    margin-right: 5px;
  }
}
</style>
