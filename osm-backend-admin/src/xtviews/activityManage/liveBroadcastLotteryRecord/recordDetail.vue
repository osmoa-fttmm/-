<template>
  <div class="userDetail_main">
    <el-drawer :visible.sync="recordDetailDialog" direction="rtl" size="600px" @close="closeDrawer"
      :wrapperClosable="false">
      <div slot="title" class="drawer_title flex_alc">
        <span>直播中奖记录详情</span>
      </div>
      <div class="container" v-loading="loadingForm">
        <el-form label-width="120px" label-position="top">
          <el-form-item label="直播名称:">
            <div class="disableInput">
              {{ recordData.liveName ? recordData.liveName : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="直播时间:">
            <div class="disableInput">
              {{ recordData.liveAt ? recordData.liveAt : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="中奖明细:">
            <el-tag>
              {{recordData.priceName + " x " + recordData.priceNum}}
            </el-tag>
          </el-form-item>
          <el-form-item label="收件信息-省份:">
            <div class="disableInput">
              {{ recordData.province ? recordData.province : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="收件信息-城市:">
            <div class="disableInput">
              {{ recordData.city ? recordData.city : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="收件信息-区域:">
            <div class="disableInput">
              {{ recordData.area ? recordData.area : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="收件信息-详细地址:">
            <div class="disableInput">
              {{ recordData.address ? recordData.address : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="收件人:">
            <div class="disableInput">
              {{ recordData.receiver ? recordData.receiver : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="收件电话:">
            <div class="disableInput">
              {{ recordData.mobile ? recordData.mobile : "暂无" }}
            </div>
          </el-form-item>
          <el-form-item label="是否有快递信息:">
            <div class="disableInput">
              {{ recordData.empressInformation ? "有" : "暂无" }}
            </div>
          </el-form-item>
          <div v-if="recordData.empressInformation">
            <!-- 如果item.emsCode不为空且item.orderstate等于2或者3 显示empressInformation -->
            <el-form-item label="快递公司">
              <div class="disableInput">
                {{ recordData.emsCompany }}
              </div>
            </el-form-item>
            <el-form-item label="快递单号">
              <div class="disableInput">
                {{ recordData.emsCode }}
              </div>
            </el-form-item>
            <div v-if="recordData.empressInformation.data.status == '200'">
              <el-form-item label="快递状态">
                <div class="disableInput">
                  {{
                    recordData.empressInformation.data.state == 0 ? "在途" :
                    recordData.empressInformation.data.state == 1 ? "揽收" :
                    recordData.empressInformation.data.state == 2 ? "疑难" :
                    recordData.empressInformation.data.state == 3 ? "签收" :
                    recordData.empressInformation.data.state == 4 ? "退签" :
                    recordData.empressInformation.data.state == 5 ? "派件" :
                    recordData.empressInformation.data.state == 6 ? "退回" :
                    recordData.empressInformation.data.state == 7 ? "转投" :
                    recordData.empressInformation.data.state == 8 ? "清关" :
                    recordData.empressInformation.data.state == 14 ? "拒签" : "暂无"
                  }}
                </div>
              </el-form-item>
              <el-form-item label="物流轨迹">
                <el-tag v-for="(item, index) in recordData.empressInformation.data.data" :key="index">{{
                  item.ftime + " " + item.context
                }}</el-tag>
              </el-form-item>
            </div>
            <div v-else>
              <el-form-item label="物流节点" v-if="recordData.empressInformation.data.status != '200'">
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
export default {
  props: {},
  components: {},
  data() {
    return {
      recordData: {},
      id: "",
      loadingForm: false,
      recordDetailDialog: false, //用户详情弹窗
    };
  },
  created() { },
  methods: {
    openDialog(id) {
      this.recordDetailDialog = true;
      this.loadingForm = true;
      subapi._w.activityManage.liveLotteryGetDetail({ id }).then((res) => {
        this.loadingForm = false;
        if (res.err === 0) {
          this.recordData = res.data;
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    closeDrawer() {
      this.recordData = this.$options.data().recordData;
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
