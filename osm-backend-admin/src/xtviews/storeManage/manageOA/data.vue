/**
 * 管理通数据统计配置
 */
<template>
  <div class="userTag_main block">
    <div class="title">管理通数据统计</div>
    <div class="sub-title">数据来源于全部时间内管理通统计数据，时间筛选和渠道筛选请期待下轮更新</div>
    <div class="padding-left-24">
      <el-tabs v-model="activeName">
        <el-tab-pane label="流程统计" name="first">
          <div class="data-box">
            <div class="data-title">
              流程统计
            </div>
            <div class="flex-row">
              <div class="flex-row data-item-box border-right">
                <div class="flex-column width-204">
                  <div class="data-item-title">总共流程</div>
                  <div class="data-item-value">{{ typeTotal }}</div>
                  <div class="flex-row data-value-box">
                    <div class="data-value-item">已通过</div>
                    <div class="data-value-item text-value">{{ oaStatusSuccessCount }}</div>
                    <div class="data-value-item">占比</div>
                    <div class="data-value-item text-value">{{per}}%</div>
                  </div>
                </div>
              </div>
              <div :class="['flex-row data-item-box',item.type == '5' ? '' : 'border-right'] " v-for="(item, index) in maOaTypeCountVoList" :key="index">
                <div class="flex-column width-204">
                  <div class="data-item-title">{{ item.typeName }}</div>
                  <div class="data-item-value">{{ item.count }}</div>
                  <div class="flex-row data-value-box">
                    <div class="data-value-item">已通过</div>
                    <div class="data-value-item text-value">{{ item.oaStatusSuccessCount }}</div>
                    <div class="data-value-item">占比</div>
                    <div class="data-value-item text-value">{{item.per}}%</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="height-occupancy"></div>

          </div>
          <div class="data-box">
            <div class="data-title">
              状态统计
            </div>
            <div class="flex-row">
              <div :class="['flex-row data-item-box',item.oaStatus == '8' ? '' : 'border-right'] " v-for="(item, index) in maOaStatusCountVoList" :key="index">
                <div class="flex-column width-204">
                  <div class="data-item-title">{{ item.oaStatusText }}</div>
                  <div class="data-item-value">{{ item.count }}</div>
                  <div class="flex-row data-value-box">
                    <div class="data-value-item">占比</div>
                    <div class="data-value-item text-value">{{item.per}}%</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="height-occupancy"></div>

          </div>
          <div class="data-box" v-for="(item, index) in oaDataList" :key="index">
            <div class="data-title">
              {{ item.name }} (总共{{ item.total}}个流程,流程通过率{{ item.successPer }}%)
            </div>
            <div class="flex-row">
              <div :class="['flex-row data-item-box',subitem.oaStatus == '8' ? '' : 'border-right'] " v-for="(subitem, subindex) in item.maOaStatusCountVoList" :key="subindex">
                <div class="flex-column width-204">
                  <div class="data-item-title">{{ subitem.oaStatusText }}</div>
                  <div class="data-item-value">{{ subitem.count }}</div>
                  <div class="flex-row data-value-box">
                    <div class="data-value-item">占比</div>
                    <div class="data-value-item text-value">{{subitem.per}}%</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="main-data">
              <div class="main-data-item">
                <!-- 题目 -->
                <div>{{item.name }}</div>
                <!-- 进度条 -->
                <div class="main-data-progress" v-for="(subitem, subindex) in item.processList" :key="subindex">
                  {{ subitem.name + ' ' + subitem.number + '/' + item.total}}
                  <el-progress :text-color="textColor" :text-inside="true" :stroke-width="26" :percentage="subitem.percentage"></el-progress>
                </div>
                <!-- 显示切换 -->
                <div class="chart-type">
                  <el-button @click="changeType(1,index)" type="primary" :plain="item.echartsType!=1" size="mini">饼图</el-button>
                  <el-button @click="changeType(2,index)" type="primary" :plain="item.echartsType!=2" size="mini">柱状图</el-button>
                  <el-button @click="changeType(3,index)" type="primary" :plain="item.echartsType!=3" size="mini">折线图</el-button>
                </div>
                <!-- 图表区域 -->
                <div class="chart-main" v-if="item.echartsType==1">
                  <EchartsPie :seriesData="item.seriesPie" :extraOption="item.extraOptionsPie" />
                </div>
                <div class="chart-main" v-if="item.echartsType==2">
                  <EchartsBar :seriesData="item.seriesBar" :extraOption="item.extraOptionsBar" />
                </div>
                <div class="chart-main" v-if="item.echartsType==3">
                  <EchartsLine :seriesData="item.seriesLine" :extraOption="item.extraOptionsLine" />
                </div>
              </div>
              <div class="clear"></div>
            </div>
            <div class="height-occupancy"></div>

          </div>
        </el-tab-pane>
        <el-tab-pane label="时间线（全部）" name="second">敬请期待</el-tab-pane>
      </el-tabs>
    </div>

  </div>
</template>

<script>
import subapi from "@/api/subapi";
import { formatDateTime } from "@/utils/utils.js";
import EchartsPie from "@/xtcomponents/EchartsPie/index.vue";
import EchartsBar from "@/xtcomponents/EchartsBar/index.vue";
import EchartsLine from "@/xtcomponents/EchartsLine/index.vue";
export default {
  components: {
    EchartsPie,
    EchartsBar,
    EchartsLine,
  },
  data() {
    return {
      people: 0,
      textColor: "#fff",
      activeName: "first",
      total: 0,
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "storeManage_data" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
      isAdd: true,
      isCourseDetail: true,
      actParams: {
        id: "",
      },
      isDetail: true,
      isEdit: true,
      selectedList: [],
      typeTextList: {
        1: "门店人员新增",
        2: "代理商人员新增",
        3: "门店新增",
        4: "组织架构新增",
        5: "品牌职能人员新增",
      },
      oaDataList: [
        {
          sort: "1",
          name: "请问您的年龄是",
          processList: [
            {
              name: "23岁以下",
              number: 427,
              percentage: 29,
            },
            {
              name: "24-30岁",
              number: 409,
              percentage: 28,
            },
            {
              name: "31-46岁",
              number: 583,
              percentage: 39,
            },
            {
              name: "46岁以上",
              number: 75,
              percentage: 5,
            },
          ],
          seriesPie: [
            {
              value: 427,
              name: "23岁以下",
            },
            {
              value: 409,
              name: "24-30岁",
            },
            {
              value: 583,
              name: "31-46岁",
            },
            {
              value: 75,
              name: "46岁以上",
            },
          ],
          extraOptionsPie: {
            title: {
              text: "请问您的年龄是",
              subtext: "选项占比",
              left: "center",
            },
            tooltip: {
              trigger: "item",
            },
          },
          seriesBar: [427, 409, 583, 75],
          extraOptionsBar: {
            title: {
              text: "请问您的年龄是",
              subtext: "选项占比",
              left: "center",
            },
            xAxis: {
              type: "category",
              data: ["23岁以下", "24-30岁", "31-46岁", "46岁以上"],
              axisTick: {
                alignWithLabel: true,
              },
            },
            tooltip: {
              trigger: "axis",
              axisPointer: {
                type: "shadow",
              },
            },
            grid: {
              left: "3%",
              right: "4%",
              bottom: "3%",
              containLabel: true,
            },
          },
          seriesLine: [427, 409, 583, 75],
          extraOptionsLine: {
            title: {
              text: "请问您的年龄是",
              subtext: "选项占比",
              left: "center",
            },
            xAxis: {
              type: "category",
              data: ["23岁以下", "24-30岁", "31-46岁", "46岁以上"],
              axisTick: {
                alignWithLabel: true,
              },
            },
            tooltip: {
              trigger: "axis",
              axisPointer: {
                type: "shadow",
              },
            },
            grid: {
              left: "3%",
              right: "4%",
              bottom: "3%",
              containLabel: true,
            },
          },
          echartsType: 1,
        },
      ],
      typeList: [
        { name: "门店人员新增", value: "1" },
        { name: "代理商人员新增", value: "2" },
        { name: "门店新增", value: "3" },
        { name: "组织架构新增", value: "4" },
        { name: "品牌职能人员新增", value: "5" },
      ],
      // `oa_status` varchar(255) CHARACTER SET utf8mb4 DEFAULT '1' COMMENT 'OA状态（2代理商品牌经理审核，3渠道省区经理或培训经理审核，4流程审核通过，5流程审核不通过，6渠道管理员审核，7退回申请者，8总部审核）',
      oaStatusText: [
        { name: "待代理商品牌经理审核", value: "2" },
        { name: "待渠道省区经理或培训经理审核", value: "3" },
        { name: "审核通过", value: "4" },
        { name: "审核不通过", value: "5" },
        { name: "待渠道管理员审核", value: "6" },
        { name: "退回申请者", value: "7" },
        { name: "待总部审核", value: "8" },
      ],
      maOaTypeCountVoList: [
        {
          type: "1",
          count: 0,
          oaStatusSuccessCount: 0,
          per: 0,
          typeName: "门店人员新增",
        },
        {
          type: "2",
          count: 0,
          oaStatusSuccessCount: 0,
          per: 0,
          typeName: "代理商人员新增",
        },
        {
          type: "3",
          count: 0,
          oaStatusSuccessCount: 0,
          per: 0,
          typeName: "门店新增",
        },
        {
          type: "4",
          count: 0,
          oaStatusSuccessCount: 0,
          per: 0,
          typeName: "组织架构新增",
        },
        {
          type: "5",
          count: 0,
          oaStatusSuccessCount: 0,
          per: 0,
          typeName: "品牌职能人员新增",
        },
      ],
      maOaStatusCountVoList: [
        {
          oaStatus: "2",
          count: 0,
          per: 0,
          oaStatusText: "待代理商品牌经理审核",
        },
        {
          oaStatus: "3",
          count: 0,
          per: 0,
          oaStatusText: "待渠道省区经理或培训经理审核",
        },
        {
          oaStatus: "4",
          count: 0,
          per: 0,
          oaStatusText: "审核通过",
        },
        {
          oaStatus: "5",
          count: 0,
          per: 0,
          oaStatusText: "审核不通过",
        },
        {
          oaStatus: "6",
          count: 0,
          per: 0,
          oaStatusText: "待渠道管理员审核",
        },
        {
          oaStatus: "7",
          count: 0,
          per: 0,
          oaStatusText: "退回申请者",
        },
        {
          oaStatus: "8",
          count: 0,
          per: 0,
          oaStatusText: "待总部审核",
        },
      ],
      typeTotal: 0,
      maTemOaStatusCountVoList: [
        {
          oaStatus: "2",
          count: 0,
          per: 0,
          oaStatusText: "待代理商品牌经理审核",
        },
        {
          oaStatus: "3",
          count: 0,
          per: 0,
          oaStatusText: "待渠道省区经理或培训经理审核",
        },
        {
          oaStatus: "4",
          count: 0,
          per: 0,
          oaStatusText: "审核通过",
        },
        {
          oaStatus: "5",
          count: 0,
          per: 0,
          oaStatusText: "审核不通过",
        },
        {
          oaStatus: "6",
          count: 0,
          per: 0,
          oaStatusText: "待渠道管理员审核",
        },
        {
          oaStatus: "7",
          count: 0,
          per: 0,
          oaStatusText: "退回申请者",
        },
        {
          oaStatus: "8",
          count: 0,
          per: 0,
          oaStatusText: "待总部审核",
        },
      ],
      oaStatusSuccessCount: 0,
      per: 0,
    };
  },
  computed: {},
  created() {
    this.init();
  },
  methods: {
    init() {
      this.getData();
    },
    getOaStatusText(oaStatus) {
      let text = "";
      this.oaStatusText.forEach((item) => {
        if (item.value == oaStatus) {
          text = item.name;
        }
      });
      return text;
    },
    getTypeText(type) {
      let text = "";
      this.typeList.forEach((item) => {
        if (item.value == type) {
          text = item.name;
        }
      });
      return text;
    },
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);

      subapi._w.storeManage.getMaOaStatistics().then((res) => {
        if (res.err === 0) {
          let typeTotal = 0;

          this.oaDataList = [];
          let oaDataList = [];

          let maOaTypeCountVoList = [];
          let maOaStatusCountVoList = [];
          let newMaOaTypeCountVoList = [];
          let newMaOaStatusCountVoList = [];

          maOaTypeCountVoList = this.maOaTypeCountVoList;
          maOaStatusCountVoList = this.maOaStatusCountVoList;
          newMaOaTypeCountVoList = res.data.maOaTypeCountVoList;
          newMaOaStatusCountVoList = res.data.maOaStatusCountVoList;
          oaDataList = res.data.maOaTypeStatusCountVoList;
          this.$store.commit("user/SET_TABLELOADING", false);
          // 获得处理好的数据
          maOaTypeCountVoList.forEach((ele) => {
            // 找一下newMaOaTypeCountVoList中对应的type值，把count值赋值给ele.count
            newMaOaTypeCountVoList.forEach((item) => {
              if (ele.type == item.type) {
                ele.count = item.count;
                typeTotal += item.count;
              }
            });
          });

          // 获得成功的流程
          oaDataList.forEach((ele) => {
            // 比对一下maOaStatusCountVoList中的type值，如果相等，就把count值赋值给maOaStatusCount
            maOaTypeCountVoList.forEach((item) => {
              let subMaOaStatusCountVoList = ele.maOaStatusCountVoList;
              if (item.type == ele.type) {
                // 当type相等时，把count值赋值给item.count
                subMaOaStatusCountVoList.forEach((subitem) => {
                  if (subitem.oaStatus == "4") {
                    item.oaStatusSuccessCount = subitem.count;
                    this.oaStatusSuccessCount += subitem.count;
                    item.per = (item.oaStatusSuccessCount / item.count) * 100;
                    // 保留两位小数
                    item.per = parseFloat(item.per).toFixed(2);
                  }
                });
              }
            });
          });

          this.typeTotal = typeTotal;
          if (this.typeTotal == 0) {
            this.per = 0;
          } else {
            this.per = (this.oaStatusSuccessCount / this.typeTotal) * 100;
            // 保留两位小数
            this.per = parseFloat(this.per).toFixed(2);
          }
          this.maOaTypeCountVoList = maOaTypeCountVoList;

          // 获得状态的数据
          maOaStatusCountVoList.forEach((ele) => {
            newMaOaStatusCountVoList.forEach((item) => {
              if (ele.oaStatus == item.oaStatus) {
                ele.count = item.count;
                ele.per = (ele.count / typeTotal) * 100;
                // 保留两位小数
                ele.per = parseFloat(ele.per).toFixed(2);
              }
            });
          });

          this.maOaStatusCountVoList = maOaStatusCountVoList;
          this.total = 0;
          // this.datas = res.data.list;
          this.total = res.data.amount;
          // console.log(oaDataList)

          // 计算每个流程的通过数量
          oaDataList.forEach((ele) => {
            let obj = {};
            obj.type = ele.type;
            obj.name = "";
            obj.total = 0;
            obj.successTotal = 0;
            obj.successPer = "";
            obj.maOaStatusCountVoList = [
              {
                oaStatus: "2",
                count: 0,
                per: 0,
                oaStatusText: "待代理商品牌经理审核",
              },
              {
                oaStatus: "3",
                count: 0,
                per: 0,
                oaStatusText: "待渠道省区经理或培训经理审核",
              },
              {
                oaStatus: "4",
                count: 0,
                per: 0,
                oaStatusText: "审核通过",
              },
              {
                oaStatus: "5",
                count: 0,
                per: 0,
                oaStatusText: "审核不通过",
              },
              {
                oaStatus: "6",
                count: 0,
                per: 0,
                oaStatusText: "待渠道管理员审核",
              },
              {
                oaStatus: "7",
                count: 0,
                per: 0,
                oaStatusText: "退回申请者",
              },
              {
                oaStatus: "8",
                count: 0,
                per: 0,
                oaStatusText: "待总部审核",
              },
            ]
            let newSubMaOaTypeCountVoList = ele.maOaStatusCountVoList;

            this.maOaTypeCountVoList.forEach((item) => {
              if (item.type == ele.type) {
                obj.name = item.typeName;
                obj.total = item.count;
              }
            });
            // console.log(obj.maOaStatusCountVoList)
            // console.log(obj.maOaStatusCountVoList)
            obj.maOaStatusCountVoList.forEach((subele) => {
              newSubMaOaTypeCountVoList.forEach((item) => {
                if (subele.oaStatus == item.oaStatus) {
                  // console.log(obj.total)
                  subele.count = item.count;
                  // console.log(item.count)

                  subele.per = (subele.count / obj.total) * 100;
                  // 保留两位小数
                  subele.per = parseFloat(subele.per).toFixed(2);
                }
                if (item.oaStatus == "4") {
                  obj.successTotal = item.count;
                  obj.successPer = (item.count / obj.total) * 100;
                  obj.successPer = parseFloat(obj.successPer).toFixed(2);
                }
              });
              // console.log(subele)
            });
            // processList
            obj.processList = [];
            // 饼图
            obj.seriesPie = [];
            obj.extraOptionsPie = {};
            // 柱状图
            obj.seriesBar = [];
            obj.extraOptionsBar = {};
            // 折线图
            obj.seriesLine = [];
            obj.extraOptionsLine = {};
            obj.maOaStatusCountVoList.forEach((item) => {
              let maOaTypeCount = obj.total
              let percentage = 0;
              if (maOaTypeCount == 0) {
              } else {
                percentage = (item.count / maOaTypeCount) * 100;
              }
              // 转数字然后保留两位小数
              percentage = parseFloat(percentage).toFixed(2);
              // percentage 转int
              percentage = parseInt(percentage);
              obj.processList.push({
                maOaTypeCount: maOaTypeCount,
                name: this.getOaStatusText(item.oaStatus),
                number: item.count,
                percentage: percentage,
              });
              obj.seriesPie.push({
                value: item.count,
                name: this.getOaStatusText(item.oaStatus),
              });
              obj.seriesBar.push(item.count);
              obj.seriesLine.push(item.count);
            });
            let typeText = this.getTypeText(obj.type);
            obj.extraOptionsPie = {
              title: {
                text: typeText,
                subtext: "选项占比",
                left: "center",
              },
              tooltip: {
                trigger: "item",
              },
            };
            obj.extraOptionsBar = {
              title: {
                text: typeText,
                subtext: "选项占比",
                left: "center",
              },
              xAxis: {
                type: "category",
                data: obj.maOaStatusCountVoList.map((item) => {
                  return item.oaStatusText;
                }),
                axisTick: {
                  alignWithLabel: true,
                },
              },
              tooltip: {
                trigger: "axis",
                axisPointer: {
                  type: "shadow",
                },
              },
              grid: {
                left: "3%",
                right: "4%",
                bottom: "3%",
                containLabel: true,
              },
            };
            obj.extraOptionsLine = {
              title: {
                text: typeText,
                subtext: "选项占比",
                left: "center",
              },
              xAxis: {
                type: "category",
                data: obj.maOaStatusCountVoList.map((item) => {
                  return item.oaStatusText;
                }),
                axisTick: {
                  alignWithLabel: true,
                },
              },
              tooltip: {
                trigger: "axis",
                axisPointer: {
                  type: "shadow",
                },
              },
              grid: {
                left: "3%",
                right: "4%",
                bottom: "3%",
                containLabel: true,
              },
            };
            obj.echartsType = 1;
            this.oaDataList.push(obj);
          });
        }
        // console.log(this.oaDataList);
      });
    },
    getData() {
      this.pageOpitons.storeName = "";
      this.pageOpitons.startTime = "";
      this.pageOpitons.endTime = "";
      this.getDatas();
    },
    closeForm(ref) {
      this.$refs[ref].resetFields();
    },
    changeType(type, index) {
      let changeType = type;
      this.oaDataList[index].echartsType = changeType;
    },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 14px 14px;

  // 如果超过了最大宽度，就在底部增加一个滚动条
  max-width: 1680px;
  overflow: auto;
  .title {
    padding-top: 24px;
    padding-left: 24px;
    padding-right: 24px;
    font-size: 24px;
    color: rgba(0, 0, 0, 0.85);
    line-height: 32px;
    font-weight: 500;
  }

  .sub-title {
    padding-left: 24px;
    padding-right: 24px;
    margin-top: 4px;
    font-size: 16px;
    color: rgba(0, 0, 0, 0.45);
    line-height: 24px;
    font-weight: 400;
  }
  .padding-left-24 {
    padding-left: 24px;
    padding-right: 24px;
    margin-top: 24px;
  }

  .data-box {
    margin-top: 19px;
    background: #ffffff;
    box-shadow: 0px 2px 4px 0px rgba(0, 0, 0, 0.05);
    box-shadow: 0px 1px 2px 0px rgba(25, 15, 15, 0.07);
    box-shadow: 0px 0px 1px 0px rgba(0, 0, 0, 0.08);
    border-radius: 6px;
    width: max-content;
    max-width: 1680px;
    padding-right: 24px;
    .data-title {
      padding-top: 24px;
      padding-left: 24px;
      padding-right: 24px;
      font-size: 16px;
      color: rgba(0, 0, 0, 0.85);
      line-height: 24px;
      font-weight: 600;
    }
  }
}
.data-item-box {
  margin-left: 24px;
  margin-top: 16px;
  width: 204px;
  // padding-bottom: 24px;
}
.border-right {
  border-right: 1px solid darkgray;
}
.width-204 {
  width: 204px;
}
.data-value-item {
  width: 25%;
  text-align: left;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.85);
  line-height: 20px;
  font-weight: 400;
}
.data-item-title {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.85);
  line-height: 20px;
  font-weight: 400;
}
.data-item-value {
  margin-top: 4px;
  font-size: 30px;
  color: rgba(0, 0, 0, 0.85);
  letter-spacing: 0.8px;
  line-height: 30px;
  font-weight: 700;
}
.data-value-box {
  margin-top: 8px;
}
.height-occupancy {
  height: 24px;
}
.parting-line {
  height: 100%;
  width: 1px;
  background: black;
}
.flex-row {
  display: flex;
  flex-direction: row;
}
.flex-column {
  display: flex;
  flex-direction: column;
}
.text-value {
  color: #6dd400;
}
.main-data {
  padding-top: 10px;
  padding-bottom: 10px;
  width: 90%;
  margin-left: auto;
  margin-right: auto;
  margin-top: 20px;
  box-shadow: rgba(0, 0, 0, 0.08) 0px 4px 12px;
  background-color: white;
  // border-radius: 20px;
  display: flex;
  flex-direction: column;

  .main-data-item {
    width: 100%;
    // height: 100px;
    // border: 2px solid #ccc;
    display: flex;
    flex-direction: column;
    padding-left: 20px;
    padding-right: 20px;
    font-size: 20px;
    font-weight: 600;

    .main-data-progress {
      margin-top: 20px;
      font-size: 12px;
      font-weight: 300;
      color: darkgray;
    }

    .chart-type {
      margin-top: 20px;
      width: 90%;
      display: flex;
      flex-direction: row;
    }
    .chart-main {
      margin-top: 20px;
      width: 100%;
      height: 500px;
      // border: 2px solid #ccc;
    }

    .clear {
      clear: both;
    }
  }
}
.divider {
  height: 100%;
  width: 1px;
  // 虚线
  border-left: 1px dashed #ccc;
}
</style>
