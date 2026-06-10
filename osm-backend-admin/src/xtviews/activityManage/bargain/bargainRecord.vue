<template>
  <div class="roleManage_main">
    <div class="title">砍价记录列表</div>
    <el-card class="mb15" shadow="always" :body-style="{ padding: '20px 20px 0' }">
      <div class="flex_jsb mr15">
        <div>
          <span class="exportTip">砍价状态:</span>
          <el-select placeholder="请选择" size="mini" clearable v-model="haggleRecordStatus" @change="changeSelect">
            <el-option v-for="item in selectlist" :key="item.value" :label="item.name" :value="item.value">
            </el-option>
          </el-select>
        </div>
        <el-button style="margin-left: auto" type="primary" size="mini" @click="exportVertical">导出砍价助力人员</el-button>
        <el-button type="primary" size="mini" @click="onExport">导出砍价记录</el-button>
      </div>
    </el-card>
    <el-card shadow="always" :body-style="{ padding: '20px' }">
      <el-table :data="datas" v-loading="$store.state.user.tableLoading"
        :header-row-style="{ 'background-color': '#ffffff' }" style="width: 100%">
        <el-table-column prop="productBase" align="center" label="活动商品名称" min-width="180">
          <template slot-scope="scope">
            {{ scope.row.prizeName ? scope.row.prizeName : "未知" }}
          </template>
        </el-table-column>
        <el-table-column prop="fans" align="center" label="发起人昵称" min-width="150">
          <template slot-scope="scope">
            {{ scope.row.fans ? scope.row.fans.nickName : "未知" }}
          </template>
        </el-table-column>
        <el-table-column align="center" label="发起人所属门店" min-width="150">
          <template slot-scope="scope">
            {{ scope.row.fans ? scope.row.fans.csStore : "未知" }}
          </template>
        </el-table-column>
        <el-table-column prop="userHaggleRelationId" align="center" label="发起人所属门店ID" min-width="150">
        </el-table-column>
        <el-table-column align="center" label="发起人是否为BA" width="140">
          <template slot-scope="scope">
            <span v-if="scope.row.fans.shoppingGuide == 1">是</span>
            <span v-if="scope.row.fans.shoppingGuide == 2">否</span>
          </template>
        </el-table-column>
        <el-table-column align="center" label="发起人标签" width="150">
          <template slot-scope="scope">
            {{ scope.row.initiatorRfmTag ? scope.row.initiatorRfmTag : "暂无" }}
          </template>
        </el-table-column>
        <el-table-column prop="fans" align="center" label="发起人手机号" width="120">
          <template slot-scope="scope">
            {{ scope.row.fans ? scope.row.fans.phone : "未知" }}
          </template>
        </el-table-column>
        <el-table-column align="center" label="发起人年龄" width="100">
          <template slot-scope="scope">
            {{ scope.row.initiatorAge ? scope.row.initiatorAge : "未知" }}
          </template>
        </el-table-column>
        <el-table-column align="center" label="发起人性别" width="100">
          <template slot-scope="scope">
            <span v-if="scope.row.fans.sex == 1">男</span>
            <span v-if="scope.row.fans.sex == 2">女</span>
            <span v-if="scope.row.fans.sex == 0">未知</span>
          </template>
        </el-table-column>
        <el-table-column prop="openid" align="center" label="发起人OPENID" width="260">
        </el-table-column>
        <el-table-column align="center" label="发起时间" width="160">
          <template slot-scope="scope">
            {{ formatDateTime(scope.row.createAt) }}
          </template>
        </el-table-column>
        <el-table-column label="砍价状态（成功与否）" align="center" width="130">
          <template slot-scope="scope">
            <span v-if="scope.row.status == 0">砍价开启</span>
            <span v-if="scope.row.status == 1">砍价失败</span>
            <span v-if="scope.row.status == 2">砍价完成</span>
          </template>
        </el-table-column>
        <el-table-column align="center" label="核销状态" width="150">
          <template slot-scope="scope">
            {{ scope.row.isVerification == 0 ? "未核销" : "已核销" }}
          </template>
        </el-table-column>
        <el-table-column prop="writeOffTime" align="center" label="核销时间" width="160">
          <template slot-scope="scope">
            {{
                scope.row.writeOffTime
                  ? formatDateTime(scope.row.writeOffTime)
                  : "暂未核销"
            }}
          </template>
        </el-table-column>
        <el-table-column align="center" label="核销BA名称" width="150">
          <template slot-scope="scope">
            {{ scope.row.writeOffBaName ? scope.row.writeOffBaName : "暂无" }}
          </template>
        </el-table-column>
        <el-table-column label="核销门店" align="center">
          <el-table-column prop="name" align="center" label="门店名称" width="120">
            <template slot-scope="scope">
              {{ scope.row.store ? scope.row.store.name : "尚未预约" }}
            </template>
          </el-table-column>
          <el-table-column label="门店负责人" prop="storePrincipal" align="center" width="120">
          </el-table-column>
        </el-table-column>
        <el-table-column label="门店所在区域" align="center">
          <el-table-column align="center" label="省份" width="120">
            <template slot-scope="scope">
              {{ scope.row.store ? scope.row.store.province : "未知" }}
            </template>
          </el-table-column>
          <el-table-column label="市" align="center" width="120">
            <template slot-scope="scope">
              {{ scope.row.store ? scope.row.store.city : "未知" }}
            </template>
          </el-table-column>
        </el-table-column>
        <el-table-column label="助力情况" align="center">
          <el-table-column prop="totalCutPeople" align="center" label="助力人数" width="120">
          </el-table-column>
          <el-table-column label="年龄区间(未设置默认为0)" align="center" width="180">
            <template slot-scope="scope">
              {{ scope.row.ageSection ? scope.row.ageSection : "未知" }}
            </template>
          </el-table-column>
          <el-table-column label="所属标签" align="center" width="120">
            <template> 暂无 </template>
          </el-table-column>
        </el-table-column>
        <el-table-column align="center" label="砍价底价" width="120">
          <template slot-scope="scope">
            {{ scope.row.disPrice ? scope.row.disPrice : "未知" }}
          </template>
        </el-table-column>
      </el-table>
      <!-- 分页 -->
      <el-row>
        <el-col :span="24" style="text-align: right; margin: 20px 0">
          <el-pagination @size-change="onSizeChange" @current-change="onCurrentChange"
            :current-page="pageOpitons.currpage" :page-sizes="[10, 20, 30, 50, 100, 200]"
            :page-size="pageOpitons.pagesize" layout="total, sizes, prev, pager, next, jumper" :total="total"
            background>
          </el-pagination>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import { formatDateTime, exportData, filterForm } from "@/utils/utils.js";
export default {
  data() {
    return {
      total: 0,
      datas: [],
      pageOpitons: {
        id: "",
        currpage: 1,
        pagesize: 10,
      },
      haggleRecordStatus: "",
      selectlist: [
        { name: "砍价开启", value: "0" },
        { name: "砍价失败", value: "1" },
        { name: "砍价完成", value: "2" },
      ],
    };
  },
  computed: {},
  created() {
    this.pageOpitons.id = this.$route.params.id;
    this.getDatas();
  },
  methods: {
    //分页获取奖品列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.activityManage
        .getHaggleRecordPageList(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_TABLELOADING", false);
            this.datas = res.data.list;
            this.total = res.data.total;
          }
        });
    },
    goHexiao(id) {
      this.$refs.writeOffRef.openDialog({ id });
    },
    changeSelect(val) {
      if (val) {
        this.pageOpitons.haggleRecordStatus = val;
      } else {
        delete this.pageOpitons.haggleRecordStatus;
      }
      this.getDatas();
    },
    onExport() {
      let obj = this.filterForm(JSON.parse(JSON.stringify(this.pageOpitons)));
      this.exportData(
        this,
        "activityManage",
        "exportBargainReport",
        obj,
        "砍价记录"
      );
    },
    exportVertical() {
      let obj = { activityId: this.pageOpitons.id };
      this.exportData(
        this,
        "activityManage",
        "exportVertical",
        obj,
        "砍价助力人员表"
      );
    },
    onSizeChange(val) {
      this.pageOpitons.pagesize = val;
      this.getDatas();
    },
    onCurrentChange(val) {
      this.pageOpitons.currpage = val;
      this.getDatas();
    },
    formatDateTime,
    exportData,
    filterForm,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 0 14px;

  ::v-deep.el-table thead.is-group th {
    background: #ffffff;
  }

  .mr15 {
    margin: 15px 0;
  }

  .exportTip {
    color: #303133;
    margin-right: 10px;
    font-size: 14px;
  }

  .mb15 {
    margin-bottom: 15px;
  }
}
</style>
