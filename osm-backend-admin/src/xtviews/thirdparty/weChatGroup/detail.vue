<template>
  <div class="userDetail_main">
    <el-drawer
      :visible.sync="userDetailDialog"
      direction="rtl"
      size="600px"
      @close="closeDrawer"
      :wrapperClosable="false"
    >
      <div slot="title" class="drawer_title flex_alc">
        <span>群详情</span>
      </div>
      <div class="container" v-loading="loadingForm">
        <el-form label-width="120px" label-position="top">
          <el-form-item label="群名称:">
            <div class="disableInput">
              {{ userData.name ? userData.name : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="客户群ID:">
            <div class="disableInput">
              {{ userData.chatId ? userData.chatId : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="群主ID:">
            <div class="disableInput">
              {{ userData.owner ? userData.owner : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="群公告:">
            <div class="disableInput">
              {{ userData.notice ? userData.notice : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="群创建时间:">
            <div class="disableInput">
              {{ userData.createTime }}
            </div>
          </el-form-item>
          <el-form-item label="群管理:">
            <el-tag v-for="item in userData.adminList" :key="item.userid">{{
              item.userid
            }}</el-tag>
          </el-form-item>
          <el-form-item label="群成员:">
            <el-tag v-for="item in userData.groupMembersList" :key="item.id">{{
              item.name
            }}</el-tag>
          </el-form-item>
        </el-form>
      </div>
    </el-drawer>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import { formatDateTime } from "@/utils/utils";
export default {
  props: {},
  components: {},
  data() {
    return {
      userData: {
        avatar: "",
      },
      id: "",
      loadingForm: false,
      userDetailDialog: false, //用户详情弹窗
    };
  },
  created() {},
  methods: {
    openDialog(id) {
      this.userDetailDialog = true;
      this.loadingForm = true;
      subapi._w.thirdManage.getDetailsWechatCustomerBase({ id }).then((res) => {
        this.loadingForm = false;
        if (res.err === 0) {
          this.userData = res.data;
          this.userData.createTime = this.formatDateTime(
            this.userData.createTime * 1000
          );
          this.userData.adminList = this.userData.adminList
            ? JSON.parse(this.userData.adminList)
            : [];
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    closeDrawer() {
      this.userData = this.$options.data().userData;
    },
    formatDateTime,
  },
};
</script>

<style lang="scss" scoped>
.userDetail_main {
  .drawer_title {
    span {
      font-size: 16px;
      font-weight: 600;
    }
    .avatar {
      width: 42px;
      height: 42px;
      margin-left: 20px;
      img {
        border-radius: 50%;
      }
    }
  }
}
::v-deep .el-drawer {
  .el-drawer__body {
    height: 100%;
  }
  .el-drawer__header {
    margin: 0;
    padding: 10px 20px;
  }
  .el-form-item {
    margin-bottom: 5px;
  }
}
.container {
  padding: 20px 24px 70px;
  border-top: 1px solid rgba(0, 0, 0, 0.09);
  overflow: auto;
  height: 100%;
  .el-tag {
    margin-right: 5px;
  }
  .disableInput {
    width: 100%;
    line-height: 32px;
    border: 1px solid #dcdfe6;
    border-radius: 3px;
    padding: 0 16px;
    font-size: 12px;
    color: #606266;
    word-wrap: break-word;
  }
}
</style>
