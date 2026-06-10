/**
  小程序用户详情
 */
<template>
  <div class="userDetail_main">
    <!-- 小程序用户详情 -->
    <el-drawer
      :visible.sync="userDetailDialog"
      direction="rtl"
      size="500px"
      :wrapperClosable="false"
    >
      <div slot="title" class="drawer_title flex_alc">
        <span>小程序用户详情</span>
        <img loading="lazy" class="avatar" :src="userData.headimgurl" alt="" />
      </div>
      <div class="container">
        <el-form ref="ruleForm" label-width="120px" label-position="left">
          <el-form-item
            v-for="(item, idx) in fieldList"
            :key="'look-' + idx"
            :label="item.name + ' :'"
          >
            <div v-if="item.dataType == 'format'" class="disableInput">
              {{ item.formatter(userData[item.key]) }}
            </div>
            <div v-else class="disableInput">
              {{ userData[item.key] ? userData[item.key] : "未知" }}
            </div>
          </el-form-item>
        </el-form>
      </div>
    </el-drawer>
  </div>
</template>

<script>
import { formatDateTime } from "@/utils/utils";
export default {
  props: {},
  components: {},
  data() {
    return {
      userData: {},
      id: "",
      userDetailDialog: false, //用户详情弹窗
      themeData: {},
    };
  },
  computed: {
    fieldList() {
      let arr = [
        {
          name: "用户昵称",
          key: "nickName",
          dataType: "format",
          formatter: (row) => {
            if (row) {
              return decodeURIComponent(row);
            } else {
              return "无";
            }
          },
        },
        { name: "openid", key: "openid", dataType: "pic" },
        {
          name: "性别",
          key: "sex",
          dataType: "format",
          formatter: (row) => {
            if (row == 1) {
              return "男";
            } else {
              return "女";
            }
          },
        },
        { name: "国家", key: "country" },
        { name: "省份", key: "province" },
        { name: "城市", key: "city" },
        { name: "语言", key: "languages" },
        {
          name: "加入时间",
          key: "createAt",
          dataType: "format",
          formatter: (row) => {
            return formatDateTime(row);
          },
        },
        { name: "绑定门店", key: "csStore" },
        {
          name: "账号状态",
          key: "accountStatus",
          dataType: "format",
          formatter: (row) => {
            if (row == 1) {
              return "正常";
            } else {
              return "封禁中";
            }
          },
        },
        {
          name: "头衔",
          key: "titleTag",
          dataType: "format",
          formatter: (row) => {
            if (row) {
              return row.name;
            } else {
              return "暂无";
            }
          },
        },
        {
          name: "生日",
          key: "birthday",
          dataType: "format",
          formatter: (row) => {
            if (row) {
              return formatDateTime(row);
            } else {
              return "未知";
            }
          },
        },
        { name: "爱好", key: "hobby" },
        { name: "生肖", key: "zodiac" },
        { name: "邀请人昵称", key: "video" },
        { name: "邀请人openid", key: "invitePeople" },
        { name: "当前积分", key: "integral" },
        { name: "个性签名", key: "signature" },
        { name: "手机号码", key: "phone" },
      ];
      return arr;
    },
  },
  created() {},
  methods: {
    openDialog(val) {
      this.userData = val;
      this.userDetailDialog = true;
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
      border-radius: 50%;
      margin-left: 20px;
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
