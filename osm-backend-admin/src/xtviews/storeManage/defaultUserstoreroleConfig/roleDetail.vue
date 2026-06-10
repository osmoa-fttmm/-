<template>
  <div class="userDetail_main">
    <el-drawer :visible.sync="userDetailDialog" direction="rtl" size="600px" @close="closeDrawer"
      :wrapperClosable="false">
      <div slot="title" class="drawer_title flex_alc">
        <span>该角色组织架构详情</span>
      </div>
      <div class="container" v-loading="loadingForm">
        <el-form label-width="120px" label-position="top">
          <el-form-item label="总部:">
            <div class="disableInput">
              {{ roleData.sortHeadquartersName ? roleData.sortHeadquartersName : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="品牌:">
            <div class="disableInput">
              {{ roleData.sortBrandName ? roleData.sortBrandName : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="销售部/战区:">
            <div class="disableInput">
              {{ roleData.sortSellGroupName ? roleData.sortSellGroupName : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="大区:">
            <div class="disableInput">
              {{ roleData.sortRegionName ? roleData.sortRegionName : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="省份:">
            <div class="disableInput">
              {{ roleData.sortProvinceName ? roleData.sortProvinceName : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="城市组/代理商:">
            <div class="disableInput">
              {{ roleData.sortCityGroupName ? roleData.sortCityGroupName : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="城市:">
            <div class="disableInput">
              {{ roleData.sortCityName ? roleData.sortCityName : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="门店组/代理商销售部:">
            <div class="disableInput">
              {{ roleData.sortStoreGroupName ? roleData.sortStoreGroupName : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="总店:">
            <div class="disableInput">
              {{ roleData.sortHeadOfficeName ? roleData.sortHeadOfficeName : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="分店组:">
            <div class="disableInput">
              {{ roleData.sortBranchGroupName ? roleData.sortBranchGroupName : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="专柜/分店/门店:">
            <div class="disableInput">
              {{ roleData.sortStoreName ? roleData.sortStoreName : "暂无" }}
            </div>
          </el-form-item>
        </el-form>
      </div>
    </el-drawer>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import { EmsStateType } from "@/utils/formatterConfig.js";
export default {
  props: {},
  components: {},
  data() {
    return {
      roleData: {
        avatar: "",
      },
      id: "",
      loadingForm: false,
      userDetailDialog: false, //用户详情弹窗
    };
  },
  created() { },
  methods: {
    openDialog(id) {
      this.userDetailDialog = true;
      this.loadingForm = true;
      subapi._w.storeManage.getUserStoreroleConnectDetails({ id }).then((res) => {
        this.loadingForm = false;
        if (res.err === 0) {
          this.roleData = res.data;
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    closeDrawer() {
      this.roleData = this.$options.data().roleData;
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
