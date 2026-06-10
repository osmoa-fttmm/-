<template>
  <div class="userDetail_main">
    <el-drawer
      :visible.sync="userDetailDialog"
      direction="rtl"
      size="500px"
      @close="closeDrawer"
      :wrapperClosable="false"
    >
      <div slot="title" class="drawer_title flex_alc">
        <span>企微资料</span>
        <div class="avatar">
          <img
            class="w100 h100"
            v-show="userData.avatar"
            :src="userData.avatar"
            alt=""
          />
        </div>
      </div>
      <div class="container" v-loading="loadingForm">
        <el-form label-width="120px" label-position="top">
          <el-form-item label="外部联系人名称:">
            <div class="disableInput">
              {{ userData.name }}
            </div>
          </el-form-item>
          <el-form-item label="性别:">
            <div class="disableInput">
              {{ gender }}
            </div>
          </el-form-item>
          <el-form-item label="所属企业成员id:">
            <div class="disableInput">
              {{ userData.userId }}
            </div>
          </el-form-item>
          <el-form-item label="本地存储的昵称:">
            <div class="disableInput">
              {{ userData.localNickName }}
            </div>
          </el-form-item>
          <el-form-item label="标签信息:">
            <el-tag v-for="item in userData.tags" :key="item.tag_id">{{
              item.tag_name
            }}</el-tag>
          </el-form-item>
        </el-form>
      </div>
    </el-drawer>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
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
  computed: {
    gender() {
      let sex = "";
      if (this.userData.gender) {
        sex =
          this.userData.gender == 0 ? "未知" : this.userData.gender == 1 ? "男" : "女";
      }
      return sex;
    },
  },
  methods: {
    openDialog(val) {
      this.getDetail(val);
    },
    closeDrawer() {
      this.userData = this.$options.data().userData;
    },
    getDetail(unionId) {
      this.userDetailDialog = true;
      this.loadingForm = true;
      subapi._w.userManage.getDetailsUnionId({ unionId }).then((res) => {
        this.loadingForm = false;
        if (res.err === 0) {
          this.userData = res.data;
        } else {
          this.$message.error(res.msg);
        }
      });
    },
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
</style>
