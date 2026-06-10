<template>
  <div class="userDetail_main">
    <el-drawer :visible.sync="userDetailDialog" direction="rtl" size="600px" @close="closeDrawer"
      :wrapperClosable="false">
      <div slot="title" class="drawer_title flex_alc">
        <span>订单规格详情</span>
      </div>
      <div class="container" v-loading="loadingForm">
        <el-form label-width="120px" label-position="top">
          <el-form-item label="订单号:">
            <div class="disableInput">
              {{ orderData.orderSn ? orderData.orderSn : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="订单内规格清单:">
            <el-tag v-for="item in orderData.paymallSuborder" :key="item.id">{{
              item.goodsName + " x " + item.nums
            }}</el-tag>
          </el-form-item>
          <el-form-item label="订单内赠品清单:">
            <el-tag v-for="item in orderData.paymallSubordergifts" :key="item.id">{{
              item.giftName + " x " + item.nums
            }}</el-tag>
          </el-form-item>
          <el-form-item label="是否有快递信息:">
            <div class="disableInput">
              {{ orderData.empressInformation ? "有" : "暂无" }}
            </div>
          </el-form-item>
          <div v-if="orderData.empressInformation">
            <!-- 如果item.emsCode不为空且item.orderstate等于2或者3 显示empressInformation -->
            <el-form-item label="快递公司">
              <div class="disableInput">
                {{ orderData.emsCompan }}
              </div>
            </el-form-item>
            <el-form-item label="快递单号">
              <div class="disableInput">
                {{ orderData.emsCode }}
              </div>
            </el-form-item>
            <div v-if="orderData.empressInformation.data.status == '200'">
              <el-form-item label="快递状态">
                <div class="disableInput">
                  <!-- 0: "在途",
                      1: "揽收",
                      2: "疑难",
                      3: "签收",
                      4: "退签",
                      5: "派件",
                      6: "退回",
                      7: "转投",
                      8: "清关",
                      14: "拒签", -->
                  {{
                    orderData.empressInformation.data.state == 0 ? "在途" :
                    orderData.empressInformation.data.state == 1 ? "揽收" :
                      orderData.empressInformation.data.state == 2 ? "疑难" :
                        orderData.empressInformation.data.state == 3 ? "签收" :
                          orderData.empressInformation.data.state == 4 ? "退签" :
                            orderData.empressInformation.data.state == 5 ? "派件" :
                              orderData.empressInformation.data.state == 6 ? "退回" :
                                orderData.empressInformation.data.state == 7 ? "转投" :
                                  orderData.empressInformation.data.state == 8 ? "清关" :
                                    orderData.empressInformation.data.state == 14 ? "拒签" : "暂无"

                  }}
                </div>
              </el-form-item>
              <el-form-item label="物流轨迹">
                <el-tag v-for="(item, index) in orderData.empressInformation.data.data" :key="index">{{
                  item.ftime + " " + item.context
                }}</el-tag>
              </el-form-item>
            </div>
            <div v-else>
              <el-form-item label="物流节点" v-if="orderData.empressInformation.data.status != '200'">
              <div class="disableInput">
                暂无物流信息
              </div>
            </el-form-item>
            </div>

          </div>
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
      orderData: {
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
      subapi._w.payMallManage.getPaymallOrderDetail({ id }).then((res) => {
        this.loadingForm = false;
        if (res.err === 0) {
          this.orderData = res.data;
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
