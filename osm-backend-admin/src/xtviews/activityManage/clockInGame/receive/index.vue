/**
 * 卡片领取记录配置
 */
<template>
  <div class="userTag_main">
    <div class="title">卡片领取记录管理</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="卡片领取记录列表" :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData"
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
      routeData: { name: "activityManage_clockInGame_receive_index" },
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
          title: "赠送人openid",
          key: "giveOpenid",
          minWidth: 120,
          align: "center",
          searchable: true,
        },
        {
          title: "类型",
          key: "status",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'待领取',value:'1'},
            {name:'已领取',value:'2'},
            {name:'已撤回',value:'3'}
          ],
          formatter: function (row) {
            return `<span class="el-tag el-tag--medium ${row.status == '1' ? "el-tag--warning" : row.status == '2' ? "el-tag--success" : "el-tag--danger"}">${row.status == '1' ? "待领取" : row.status == '2' ? "已领取" : "已撤回"}</span>`;
          },
        },
        {
          title: "领取人openid",
          key: "openid",
          minWidth: 120,
          align: "center",
          searchable: true,
          
        },
        {
          title: "变更时间",
          key: "createAt",
          minWidth: 120,
          align: "center",
          searchable: true,
          searchtype: "daterange",
          formatter: function (row) {
            return `<span>${row.createAt ? formatDateTime(row.createAt) : "-"}</span>`;
          },
        },
 
        {
          title: "福卡名称",
          key: "name",
          minWidth: 120,
          align: "center",
          formatter: function (row) {
            return `<span>${row.woodenFishAwardedRecord.name ? row.woodenFishAwardedRecord.name : "-"}</span>`;
          },
        },
        {
          title: "福卡图片",
          key: "picture",
          width: 120,
          align: "center",
          formatter: function (row) {  
            // if (!row.woodenFishAwardedRecord.picture) {  
            //   return "";  
            // }
            // 添加一个包裹元素，并设置样式使图片水平居中  
            return `<div style='display: flex; justify-content: center; align-items: center; height: 100%;'>  
                      <img style='max-height: 100px; max-width: 100px;object-fit: contain;' src="${row.woodenFishAwardedRecord.woodenFishPrizeCard.picture}"/>  
                    </div>`;  
          }, 
        },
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
      subapi._w.clockInGame.getReceivePageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.total = res.data.total;
          console.log(this.datas);
        }
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons.currpage = val.currpage
        this.pageOpitons.pagesize = val.pagesize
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
