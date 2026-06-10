<template>
  <div class="integralManage_main">
    <el-tabs v-model="activeName" type="border-card" @tab-click="handleClick">
      <el-tab-pane name="1" label="二级分销管理">
        <el-card
          class="mb15"
          shadow="always"
          :body-style="{ padding: '20px 20px 0' }"
        >
          <div slot="header" class="clearfix">
            <div class="header">
              <div>
                <i class="el-icon-search"></i>
                <span>筛选查询</span>
              </div>
            </div>
          </div>
          <div class="xt_search">
            <div class="row">
              <div v-for="(col, index) in columns" :key="index" class="node">
                <div class="label">
                  {{ col.searchTitle ? col.searchTitle : col.title }}：
                </div>
                <div class="tbox">
                  <template>
                    <el-input
                      v-model="pageOpitons[col.key]"
                      :placeholder="`请输入${col.title}`"
                      size="mini"
                    ></el-input>
                  </template>
                </div>
              </div>
              <div class="node" style="margin-left: auto">
                <div class="label"></div>
                <div class="tbox">
                  <div
                    class="btns"
                    style="display: flex; justify-content: flex-end"
                  >
                    <el-button @click="onSearch" type="primary" size="mini"
                      >查询</el-button
                    >
                    <el-button @click="onResetSearch" size="mini"
                      >重置</el-button
                    >
                  </div>
                </div>
              </div>
            </div>
          </div>
        </el-card>
        <el-card shadow="always" :body-style="{ padding: '20px' }">
          <div slot="header" class="clearfix">
            <div class="header">
              <div>
                <i class="el-icon-s-grid"></i>
                <span>二级分销列表</span>
              </div>
              <div class="btns_box">
                <el-button type="primary" size="mini" @click="addDistribution"
                  >奖励配置</el-button
                >
                <el-button
                  type="primary"
                  size="mini"
                  @click="copyUsername('/pages/promotion/index/index')"
                  >复制二级分销链接</el-button
                >
                <el-button type="primary" size="mini" @click="bindUrl"
                  >复制二级分销短链</el-button
                >
                <el-button type="primary" size="mini" @click="addPageSetting"
                  >页面自定义设置</el-button
                >
                <el-button type="primary" size="mini" @click="doExport"
                  >导出记录</el-button
                >
              </div>
            </div>
          </div>
          <el-table
            :data="datas"
            border
            v-loading="$store.state.user.tableLoading"
            :row-class-name="setClassName"
            :header-cell-style="{ background: '#f5faf7' }"
            style="width: 100%"
          >
            <el-table-column
              prop="nickName"
              align="center"
              label="队长昵称"
              min-width="180"
            >
            </el-table-column>
            <el-table-column
              prop="openid"
              align="center"
              label="openid"
              min-width="150"
            >
            </el-table-column>
            <el-table-column
              prop="phone"
              align="center"
              label="手机号"
              width="120"
            >
            </el-table-column>
            <el-table-column
              prop="csStore"
              align="center"
              label="所属门店"
              width="120"
            >
            </el-table-column>
            <el-table-column align="center" label="角色" width="120">
              <template slot-scope="scope">
                {{ UserRole[scope.row.shoppingGuide] }}
              </template>
            </el-table-column>
            <el-table-column
              align="center"
              prop="oneLevelCount"
              label="一级会员数量"
              width="120"
            >
            </el-table-column>
            <el-table-column
              align="center"
              prop="twoLevelCount"
              label="二级会员数量"
              width="160"
            >
            </el-table-column>
            <el-table-column
              align="center"
              prop="accumulatedIntegral"
              label="累计获得珍珠币"
              width="170"
            >
            </el-table-column>
            <el-table-column type="expand">
              <template slot-scope="scope">
                <el-table
                  :data="scope.row.subList"
                  :row-class-name="setClassName"
                  :header-cell-style="{ background: '#f5faf7' }"
                  border
                  style="width: 100%"
                >
                  <el-table-column
                    prop="nickName"
                    min-width="180"
                    align="center"
                    label="一级昵称"
                  ></el-table-column>
                  <el-table-column
                    prop="openid"
                    min-width="150"
                    align="center"
                    label="一级openid"
                  ></el-table-column>
                  <el-table-column
                    prop="phone"
                    width="120"
                    align="center"
                    label="一级手机号"
                  ></el-table-column>
                  <el-table-column
                    prop="csStore"
                    width="120"
                    align="center"
                    label="一级所属门店"
                  ></el-table-column>
                  <el-table-column label="一级角色" width="120" align="center">
                    <template slot-scope="scope">
                      {{ UserRole[scope.row.shoppingGuide] }}
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="registerChannel"
                    label="进入渠道"
                    width="120"
                    align="center"
                  ></el-table-column>
                  <el-table-column label="进入时间" align="center" width="160">
                    <template slot-scope="scope">
                      {{ formatDateTime(scope.row.createAt) }}
                    </template></el-table-column
                  >
                  <el-table-column
                    prop="twoLevelCount"
                    width="170"
                    align="center"
                    label="下属队长二级会员数量"
                    ><template slot-scope="scope">
                      {{ scope.row.subList ? scope.row.subList.length : 0 }}
                    </template></el-table-column
                  >
                  <el-table-column type="expand">
                    <template slot-scope="scope">
                      <el-table
                        :data="scope.row.subList"
                        border
                        :header-cell-style="{ background: '#f5faf7' }"
                        style="width: 100%"
                      >
                        <el-table-column
                          prop="nickName"
                          min-width="170"
                          align="center"
                          label="二级昵称"
                        ></el-table-column>
                        <el-table-column
                          prop="openid"
                          min-width="170"
                          align="center"
                          label="二级openid"
                        ></el-table-column>
                        <el-table-column
                          prop="phone"
                          width="150"
                          align="center"
                          label="二级手机号"
                        ></el-table-column>
                        <el-table-column
                          prop="csStore"
                          width="150"
                          align="center"
                          label="二级所属门店"
                        ></el-table-column>
                        <el-table-column
                          label="二级角色"
                          width="150"
                          align="center"
                        >
                          <template slot-scope="scope">
                            {{ UserRole[scope.row.shoppingGuide] }}
                          </template>
                        </el-table-column>
                        <el-table-column
                          prop="registerChannel"
                          label="进入渠道"
                          width="150"
                          align="center"
                        ></el-table-column>
                        <el-table-column
                          label="进入时间"
                          align="center"
                          width="170"
                        >
                          <template slot-scope="scope">
                            {{ formatDateTime(scope.row.createAt) }}
                          </template></el-table-column
                        >
                      </el-table>
                    </template>
                  </el-table-column>
                </el-table>
              </template>
            </el-table-column>
          </el-table>
          <!-- 分页 -->
          <el-row>
            <el-col :span="24" style="text-align: right; margin: 20px 0">
              <el-pagination
                @size-change="onSizeChange"
                @current-change="onCurrentChange"
                :current-page="pageOpitons.currpage"
                :page-sizes="[10, 20, 30, 50, 100, 200]"
                :page-size="pageOpitons.pagesize"
                layout="total, sizes, prev, pager, next, jumper"
                :total="total"
                background
              >
              </el-pagination>
            </el-col>
          </el-row>
        </el-card>
      </el-tab-pane>
      <el-tab-pane name="2" label="二级分销banner"> </el-tab-pane>
      <el-tab-pane name="3" label="二级分销综合奖励"></el-tab-pane>
    </el-tabs>

    <!-- 新增/编辑 -->
    <AddPageSetting
      ref="addPageSettingRef"
      :drawDialogOptions="drawDialogOptions"
      @on-success="getDatas"
    />
  </div>
</template>

<script>
var _ = require("lodash");
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import AddPageSetting from "@/xtcomponents/DrawDialog";
import { formatDateTime, exportData, copyUsername } from "@/utils/utils.js";
import { UserRole } from "@/utils/formatterConfig";
export default {
  components: { XtTablePage, AddPageSetting },
  data() {
    return {
      total: 0,
      id: "",
      UserRole,
      datas: [],
      activeName: "1",
      routeData: { name: "distribution_distributionManage_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
        nickName: "",
        openid: "",
        phone: "",
      },
      ruleOptions: [
        {
          value: 1,
          label: "上线",
        },
        {
          value: 2,
          label: "下线",
        },
      ],
      ruleStatus: "", //上/下线状态
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "用户昵称",
          key: "nickName",
          searchable: true,
        },
        {
          title: "用户OPENID",
          key: "openid",
          searchable: true,
        },
        {
          title: "用户手机号",
          key: "phone",
          searchable: true,
        },
      ];
      return arr;
    },
    // 弹窗表单配置
    drawDialogOptions() {
      let obj = {
        width: 600,
        title: "页面自定义配置",
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "推广中心海报标题",
            fieldType: "input",
            key: "extensionPosterTitle",
            defaults: "",
          },
          {
            title: "推广中心海报图(尺寸:520*572,注:572为最高高度,可减小)",
            fieldType: "pic",
            key: "extensionPosterPicture",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "推广中心分享标题",
            fieldType: "input",
            key: "extensionShareTitle",
            defaults: "",
          },
          {
            title: "推广中心分享图(尺寸660*528)",
            fieldType: "pic",
            key: "extensionSharePicture",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "推广跳转链接",
            fieldType: "input",
            key: "jumpConnect",
            defaults: "",
          },
          {
            title: "滚动文字",
            fieldType: "input",
            key: "rollWords",
            defaults: "",
          },
          {
            title: "推广中心是否展示在最热活动列表中",
            fieldType: "radio",
            key: "isTopActivity",
            defaults: "",
            radioOptions: [
              {
                name: "展示",
                label: "1",
              },
              {
                name: "不展示",
                label: "2",
              },
            ],
          },
          {
            title: "推广中心背景图(尺寸750*1624)",
            fieldType: "pic",
            key: "pageBackground",
            defaults: "",
            span: 12,
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "最热活动列表展示图(尺寸712*214)",
            fieldType: "pic",
            key: "topActivityCoverImage",
            defaults: "",
            span: 12,
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "推广按钮图(尺寸686*100)",
            fieldType: "pic",
            key: "buttonPicture",
            defaults: "",
            span: 12,
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "帮助中心",
            fieldType: "richText",
            key: "helpCenter",
            defaults: "",
          },
          {
            title: "推广规则",
            fieldType: "richText",
            key: "extensionRule",
            defaults: "",
          },
        ],
        //校验字段
        fieldRules: {
          extensionPosterTitle: [
            { required: true, message: "请输入推广中心海报标题" },
          ],
          extensionShareTitle: [
            { required: true, message: "请输入推广中心分享标题" },
          ],
          jumpConnect: [{ required: true, message: "请输入推广跳转链接" }],
          rollWords: [
            { required: true, message: "请输入滚动字数" },
            { max: 19, message: "不能超过 19 个字符" },
          ],
          isTopActivity: [{ required: true, message: "请选择" }],
          pageBackground: [
            { required: true, message: "请选择任推广中心背景图" },
          ],
          buttonPicture: [{ required: true, message: "请选择推广按钮图" }],
          extensionSharePicture: [
            { required: true, message: "请选择推广中心分享图" },
          ],
          topActivityCoverImage: [
            { required: true, message: "请选择最热活动列表展示图" },
          ],
          // topContentCoverImage: [
          //   { required: true, message: "请选择热门内容模块展示图" },
          // ],
          extensionPosterPicture: [
            { required: true, message: "请选择推广中心海报图" },
          ],
        },
        menuApi: "distributionManage",
        submitFun: "addOrUpDistribution", //提交接口
        detailFun: "getDistribution", //详情接口
      };
      return obj;
    },
  },
  created() {
    this.getDatas();
  },
  methods: {
    setClassName({ row, rowIndex }) {
      if (row.subList == null) {
        return "hide-expand"; // 不可展开
      } else {
        return ""; // 可展开
      }
    },
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.distributionManage
        .getPageListByTopFans(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_TABLELOADING", false);
            this.datas = res.data.list;
            this.total = res.data.total;
          }
        });
    },
    onResetSearch() {
      this.pageOpitons = this.$options.data().pageOpitons;
      this.getDatas();
    },
    onSearch() {
      this.pageOpitons.currpage = 1;
      this.pageOpitons.pagesize = 10;
      this.getDatas();
    },

    onSizeChange(val) {
      this.pageOpitons.pagesize = val;
      this.getDatas();
    },
    onCurrentChange(val) {
      this.pageOpitons.currpage = val;
      this.getDatas();
    },
    handleClick() {
      if (parseInt(this.activeName) == 2) {
        this.$router.push({ name: "distribution_distributionBanner_index" });
      }
      if (parseInt(this.activeName) == 3) {
        this.$router.push({ name: "distribution_comprehensiveReward_index" });
      }
    },
    //页面自定义配置
    addPageSetting() {
      this.$refs.addPageSettingRef.openDialog({
        id: "0196e0df0d71478690008f508bef6c04",
      });
    },
    doExport() {
      this.exportData(
        this,
        "distributionManage",
        "exportDistribution",
        {},
        "二级分销用户信息"
      );
    },
    bindUrl() {
      subapi._w.activityManage
        .bindingUrlLink({
          pathValue: "/pages/home/index",
          queryPath: "/pages/promotion/index/index",
        })
        .then((res) => {
          if (res.err === 0) {
            this.copyUsername(res.data);
          } else {
            this.$message.error("生成失败,请重新生成");
          }
        });
    },
    // 新增奖励
    addDistribution() {
      this.$router.push({ name: "distribution_distributionManage_goodsList" });
      // const vm = this;
      // openPage(vm, "distribution_distributionManage_addDistribution", { id: "s" });
    },
    // 关闭审核弹窗
    closeDialog() {
      this.id = "";
      this.manuscriptStatus = "";
    },
    copyUsername,
    exportData,
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.integralManage_main {
  padding: 14px 14px 0;
  ::v-deep .el-table__expanded-cell[class*="cell"] {
    padding: 0;
  }
  ::v-deep .hide-expand .el-table__expand-column .cell {
    display: none;
  }
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .xt_search {
    .row {
      display: flex;
      flex-flow: wrap;
      align-items: center;
      .node {
        width: 300px;
        margin: 0 10px 10px;
        display: flex;
        font-size: 14px;
        align-items: center;
        .label {
          width: 130px;
          padding-right: 10px;
          flex-shrink: 0;
          text-align: right;
          box-sizing: border-box;
          white-space: nowrap;
        }
        .tbox {
          width: 180px;
        }
      }
      .node2 {
        width: 460px;
        .tbox {
          width: 360px;
        }
      }
      .node3 {
        width: 350px;
      }
      ::v-deep .el-input__inner {
        padding-left: 5px;
      }
    }
    .row2 {
      justify-content: space-between;
    }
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
