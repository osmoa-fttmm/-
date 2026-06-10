/**
 * 音乐关联记录配置
 */
<template>
  <div class="userTag_main">
    <div class="title">音乐关联记录管理</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="音乐关联记录列表" :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData"
     >
    </xt-table-page>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime } from "@/utils/utils.js";

export default {
  components: {
    XtTablePage
  },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "activityManage_clockInGame_musicRelation_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      loading: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "openid",
          key: "openid",
          minWidth: 120,
          align: "center",
          searchable: true,
        },
        {
          title: "昵称",
          key: "nickName",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "手机号",
          key: "phone",
          minWidth: 180,
          align: "center",
          searchable: true,
        },
        {
          title: "音乐名称",
          key: "musicName",
          minWidth: 180,
          align: "center",
          formatter: function (row) {
            return `<span>${row.musicName ? row.musicName : "-"}</span>`;
          },
        }
      ];
      return arr;
    },
  },
  created() {
    // this.getListTemplate();
  },
  methods: {
    //分页获取规格列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.clockInGame.getMusicRelationPageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.total = res.data.total;
        }
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.getDatas();
      }
    },
    closeForm(ref) {
      this.$refs[ref].resetFields();
    },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
}
</style>
