<template>
  <div class="userTitle_main">
    <div class="title">角色管理</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="角色列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
    </xt-table-page>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { openPage } from "@/utils/utils.js";
import { StoreSortType } from "@/utils/formatterConfig";
export default {
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "storeManage_roleManage_index" },
      loading: false, //按钮loading
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      storeSortTypeList: [
        {
          name: "总部",
          value: "1",
        },
        {
          name: "品牌",
          value: "2",
        },
        {
          name: "渠道",
          value: "3",
        },
        {
          name: "战区/销售部",
          value: "10",
        },
        {
          name: "大区",
          value: "4",
        },
        {
          name: "省份",
          value: "5",
        },
        {
          name: "城市组",
          value: "6",
        },
        {
          name: "城市",
          value: "7",
        },
        {
          name: "门店组",
          value: "8",
        },
        {
          name: "总店",
          value: "11",
        },
        {
          name: "分店组",
          value: "12",
        },

        {
          name: "分店/门店",
          value: "9",
        },
      ],
    }
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "角色编码",
          key: "roleCode",
          width: 200,
          align: "center",
          searchable: true,
          // selectlist: RoleLimit
        },
        {
          title: "数据层级",
          key: "dataValue",
          minWidth: 250,
          align: "center",
          searchable: true,
          selectlist: this.storeSortTypeList,
          formatter: function (row) {
            return StoreSortType[row.dataValue];
          },

        },
        {
          title: "角色名称",
          key: "roleName",
          minWidth: 250,
          align: "center",
          searchable: true,
        },
        {
          title: "管理通审核类型",
          key: "type",
          minWidth: 180,
          align: "center",
          searchable: true,
          selectlist: [
            {
              name: "免审",
              value: "1",
            },
            {
              name: "总部审核（瑚琏）",
              value: "2",
            },
            {
              name: "渠道管理员审核",
              value: "3",
            },
            {
              name: "渠道省区经理或培训经理审核",
              value: "4",
            },
            {
              name: "代理商品牌经理审核",
              value: "5",
            },
          ],
          formatter: function (row) {
            return `<span>${
              row.type == '1' ? '免审' :
              row.type == '2' ? '总部审核（瑚琏）' :
              row.type == '3' ? '渠道管理员审核' :
              row.type == '4' ? '渠道省区经理或培训经理审核' :
              row.type == '5' ? '代理商品牌经理审核' : '未知审核类型，请联系管理员处理'
            }</span>`;
          },
        },
        // {
        //   title: "角色人群数量",
        //   key: "peopleCount",
        //   width: 160,
        //   align: "center",
        //   link: true,
        //   render: (h, params) => {
        //     return (
        //       <span>
        //         <el-button
        //           type="text"
        //           onClick={() => {
        //             let obj = {
        //               shoppingGuide: params.row.type,
        //               virtualUser: "0",
        //               dataAuthority: params.row.dataAuthority,
        //               dataValue: params.row.dataValue,
        //             };
        //             openPage(this,"storeManage_roleManage_memberList",null,obj);}
        //           }
        //         >
        //           {params.row.peopleCount}
        //         </el-button>
        //       </span>
        //     );
        //   },
        // },

      ];
      return arr;
    },
  },
  created() {},
  methods: {
    //分页获取角色列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.storeManage.getListRoleSort(this.pageOpitons).then((res) => {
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
    }
  },
};
</script>
<style lang="scss" scoped>
.userTitle_main {
  padding: 0 14px;
}
</style>
