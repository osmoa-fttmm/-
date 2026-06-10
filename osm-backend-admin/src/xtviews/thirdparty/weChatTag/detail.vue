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
          <el-form-item label="所属企业微信id:">
            <div class="disableInput">
              {{ userData.wecomId ? userData.wecomId : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="所属企业微信名称:">
            <div class="disableInput">
              {{ userData.wecomName ? userData.wecomName : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="标签组id:">
            <div class="disableInput">
              {{ userData.groupId ? userData.groupId : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="标签组名称:">
            <div class="disableInput">
              {{ userData.groupName ? userData.groupName : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="标签组创建时间:">
            <div class="disableInput">
              {{ userData.groupCreateTime }}
            </div>
          </el-form-item>
          <el-form-item label="标签id:">
            <div class="disableInput">
              {{ userData.tagId ? userData.tagId : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="关联小程序标签id:">
            <div class="disableInput">
              {{ userData.reflectionTagId ? userData.reflectionTagId : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="标签名称:">
            <div class="disableInput">
              {{ userData.tagName ? userData.tagName : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="标签创建时间:">
            <div class="disableInput">
              {{ userData.tagCreateTime }}
            </div>
          </el-form-item>
          <el-form-item label="标签关联小程序用户数量:">
            <div class="disableInput">
              {{ userData.tagMembersCount ? userData.tagMembersCount : "0" }}
            </div>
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
      subapi._w.thirdManage.getDetailsWechatTagBase({ id }).then((res) => {
        this.loadingForm = false;
        if (res.err === 0) {
          this.userData = res.data;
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
