<template>
  <div class="dataReport_main">
    <el-tabs type="border-card">
      <el-tab-pane label="用户转化率">
        <div class="btnBox">
          <el-button
            type="primary"
            size="mini"
            @click="doExport('exportUserConversionRate', '用户转化率报表')"
            >导出数据</el-button
          >
        </div>
        <xt-table :columns="column1" :data="data1"> </xt-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import common from "./mixins/common";
import XtTable from "_c/XtTable/index";
export default {
  props: {},
  mixins: [common],
  data() {
    return {
      data1: [],
    };
  },
  computed: {
    column1() {
      let arr = [
        {
          title: "小程序用户总数",
          key: "fansCount",
          width: 150,
          align: "center",
        },
        {
          title: "深注册用户总数",
          key: "deepRegisterCount",
          width: 150,
          align: "center",
        },
        {
          title: "深注册用户占比小程序用户总数",
          key: "deepRegisterProportion",
          width: 150,
          align: "center",
          formatter: function (row) {
            return row.deepRegisterProportion
              ? row.deepRegisterProportion + "%"
              : "0";
          },
        },
        {
          title: "完善信息用户总数",
          key: "perfectInformationCount",
          width: 150,
          align: "center",
        },
        {
          title: "完善信息用户总数占比深注册用户总数",
          key: "perfectProportion",
          width: 150,
          align: "center",
          formatter: function (row) {
            return row.perfectProportion ? row.perfectProportion + "%" : "0";
          },
        },
        {
          title: "导购用户人数",
          key: "guideCount",
          width: 150,
          align: "center",
        },
        {
          title: "导购用户占比小程序用户总数",
          key: "guideProportion",
          width: 150,
          align: "center",
          formatter: function (row) {
            return row.guideProportion ? row.guideProportion + "%" : "0";
          },
        },
        {
          title: "投稿用户人数",
          key: "recordCount",
          width: 110,
          align: "center",
        },
        {
          title: "投稿用户占比深注册用户总数",
          key: "recordProportion",
          width: 150,
          align: "center",
          formatter: function (row) {
            return row.recordProportion ? row.recordProportion + "%" : "0";
          },
        },
        {
          title: "保存图片用户人数",
          key: "pictureCount",
          width: 150,
          align: "center",
        },
        {
          title: "保存图片用户人数占比深注册用户总数",
          key: "pictureProportion",
          width: 150,
          align: "center",
          formatter: function (row) {
            return row.pictureProportion ? row.pictureProportion + "%" : "0";
          },
        },
        {
          title: "完成分享小程序用户人数",
          key: "forwardCount",
          width: 150,
          align: "center",
        },
        {
          title: "完成分享小程序用户人数占比深注册用户总数",
          key: "forwardProportion",
          width: 180,
          align: "center",
          formatter: function (row) {
            return row.forwardProportion ? row.forwardProportion + "%" : "0";
          },
        },
        {
          title: "完成点赞操作用户人数",
          key: "thumbsUpCount",
          width: 180,
          align: "center",
        },
        {
          title: "完成点赞操作用户人数占比深注册用户总数",
          key: "thumbsUpProportion",
          width: 180,
          align: "center",
          formatter: function (row) {
            return row.thumbsUpProportion ? row.thumbsUpProportion + "%" : "0";
          },
        },
        {
          title: "完成收藏稿件操作用户人数",
          key: "collectionCount",
          width: 180,
          align: "center",
        },
        {
          title: "完成收藏稿件操作用户人数占比深注册用户总数",
          key: "collectionProportion",
          width: 180,
          align: "center",
          formatter: function (row) {
            return row.collectionProportion
              ? row.collectionProportion + "%"
              : "0";
          },
        },
        {
          title: "完成评论稿件操作用户人数",
          key: "replyCount",
          width: 180,
          align: "center",
        },
        {
          title: "完成评论稿件操作用户人数占比深注册用户总数",
          key: "replyProportion",
          width: 180,
          align: "center",
          formatter: function (row) {
            return row.replyProportion ? row.replyProportion + "%" : "0";
          },
        },
        {
          title: "完成关注操作用户人数",
          key: "followCount",
          width: 180,
          align: "center",
        },
        {
          title: "完成关注操作用户人数占比深注册用户总数",
          key: "followProportion",
          width: 180,
          align: "center",
          formatter: function (row) {
            return row.followProportion ? row.followProportion + "%" : "0";
          },
        },
        {
          title: "兑换过礼品用户人数",
          key: "exchangeGiftsCount",
          width: 180,
          align: "center",
        },
        {
          title: "兑换过礼品用户人数占比深注册用户总数",
          key: "exchangeGiftsProportion",
          width: 180,
          align: "center",
          formatter: function (row) {
            return row.exchangeGiftsProportion
              ? row.exchangeGiftsProportion + "%"
              : "0";
          },
        },
        {
          title: "完成绑定门店用户人数",
          key: "boundStoreCount",
          width: 180,
          align: "center",
        },
        {
          title: "完成绑定门店用户人数占比深注册用户总数",
          key: "boundStoreProportion",
          width: 180,
          align: "center",
          formatter: function (row) {
            return row.boundStoreProportion
              ? row.boundStoreProportion + "%"
              : "0";
          },
        },
        {
          title: "获得新秀头衔用户人数",
          key: "risingStarCount",
          width: 180,
          align: "center",
        },
        {
          title: "获得新秀头衔用户人数占比小程序用户总数",
          key: "risingStarProportion",
          width: 180,
          align: "center",
          formatter: function (row) {
            return row.risingStarProportion
              ? row.risingStarProportion + "%"
              : "0";
          },
        },
        {
          title: "获得达人头衔用户人数",
          key: "talentCount",
          width: 180,
          align: "center",
        },
        {
          title: "获得达人头衔用户人数占比小程序用户总数",
          key: "talentProportion",
          width: 180,
          align: "center",
          formatter: function (row) {
            return row.talentProportion ? row.talentProportion + "%" : "0";
          },
        },
        {
          title: "获得王者头衔用户人数",
          key: "theKingCount",
          width: 180,
          align: "center",
        },
        {
          title: "获得王者头衔用户人数占比小程序用户总数",
          key: "theKingProportion",
          width: 180,
          align: "center",
          formatter: function (row) {
            return row.theKingProportion ? row.theKingProportion + "%" : "0";
          },
        },
      ];
      return arr;
    },
  },
  created() {
    this.getDatas("data1", "getSelectUserConversionRate");
  },
  mounted() {},
  watch: {},
  methods: {
    getDatas(val1, val2) {
      this.$store.commit("user/SET_MINITABLELOADING", true);
      subapi._w.dataManage[val2]({}).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_MINITABLELOADING", false);
          this[val1] = [res.data];
        }
      });
    },
  },
  components: {
    XtTable,
  },
};
</script>

<style lang="scss" scoped>
.dataReport_main {
  height: 100%;
  padding: 20px 14px 0;
  box-sizing: border-box;
  .el-tabs {
    height: calc(100% - 20px);
    ::v-deep .el-tabs__content {
      height: calc(100% - 40px);
      overflow-y: auto;
      padding: 15px;
    }
  }
  .btnBox {
    margin-bottom: 15px;
    text-align: right;
  }
}
</style>
