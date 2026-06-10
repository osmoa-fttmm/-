<template>
  <div class="addManuscript_main">
    <el-dialog
      :visible.sync="manuscriptDialog"
      width="600px"
      :destroy-on-close="true"
      :close-on-click-modal="false"
      append-to-body
      show-close
      title="群组信息"
    >
      <el-form
        v-loading="formLoading"
        label-width="140px"
        label-position="right"
      >
        <el-row>
          <el-col :span="24">
            <div class="tab_box">
              <div class="tab_header">
                <i class="el-icon-arrow-down"></i>群列表
              </div>
              <el-col :span="24">
                <el-tag v-for="item in groupData.baseList" :key="item.id">{{
                  item.name
                }}</el-tag>
              </el-col>
            </div>
          </el-col>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
export default {
  props: {
    // 弹窗配置
    groupData: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      manuscriptDialog: false,
      formLoading: false,
    };
  },
  computed: {},
  created() {},
  methods: {
    openDialog() {
      this.manuscriptDialog = true;
    },
  },
  components: {},
};
</script>

<style scoped lang="scss">
.el-tag {
  margin: 0 5px 5px 0;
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
