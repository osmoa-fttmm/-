<template>
  <div class="userDetail_main">
    <el-drawer :visible.sync="userDetailDialog" direction="rtl" size="600px" @close="closeDrawer"
      :wrapperClosable="false">
      <div slot="title" class="drawer_title flex_alc">
        <span>订单详情</span>
      </div>
      <div class="container" v-loading="loadingForm">
        <el-form label-width="120px" label-position="top">
          <el-form-item label="订单号:">
            <div class="disableInput">
              {{orderno ? orderno : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="订单内产品清单:">
            <el-tag v-for="item in orderData.list" :key="item.id">{{
              item.itemname + " x " + item.num +";单价:" + item.productprice + "元;"
            }}</el-tag>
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
      orderData: [],
      orderno: "",
      loadingForm: false,
      userDetailDialog: false, //用户详情弹窗
    };
  },
  created() { },
  methods: {
    openDialog(orderno) {
      this.userDetailDialog = true;
      this.loadingForm = true;
      this.orderno = orderno;
      subapi._w.diyCRMManage.getDetailsByOrderno({ orderno }).then((res) => {
        this.loadingForm = false;
        if (res.err === 0) {
          let arr = res.data;
          // for(let i=0;i<arr.length;i++){
          //   if(arr[i].type == '1'){
          //     arr[i].typeText = "正品";
          //   }else if(arr[i].type == '2'){
          //     arr[i].typeText = "赠品";
          //   }
          // }

          // arr.forEach(element => {
          //     // type 1:正品 2: 赠品
          //     if (element.type == '1') {
          //       element.type = "正品";
          //     } else if (element.type == '2') {
          //       element.type = "赠品";
          //     }
          // });
          this.orderData = arr;
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    closeDrawer() {
      this.orderData = this.$options.data().orderData;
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
