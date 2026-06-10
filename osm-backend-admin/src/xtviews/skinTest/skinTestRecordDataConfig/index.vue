/**
 * 分类配置
 */
<template>
  <div class="userTag_main">
    <div class="search-box">
      <el-form :label-position="labelPosition" :inline="true" ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false">
        <el-row>
          <el-col :span="6" :offset="1">
            <el-form-item label="门店名称" prop="storeName">
              <el-input size="small" v-model="form.storeName" class="form_input" placeholder="请输入门店名称">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12" :offset="1">
            <el-form-item label="测试时间" prop="testTime">
              <el-date-picker v-model="form.testTime" @change="changeTimeRange($event)" type="datetimerange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <div class="search-button">
              <el-button type="primary" size="medium" :loading="loading" @click="submitForm()">{{
                        loading ? "提交中 ..." :
                        "查询" }}</el-button>
              <el-button size="medium" :loading="loading" @click="resetForm()">{{
                        loading ? "提交中 ..." :
                        "重置" }}</el-button>
                     
            </div>
          </el-col>
            <el-col style="margin-top: 20px;" :span="4">
            <div class="search-button">

                      <el-button type="primary" size="medium" @click="createDownLoadPad()">下载PDF报告</el-button>
            </div>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <div id="mainData">
    <div class="probability-data">
      <div class="probability-data-item">
        <div class="probability-data-item-title">
          累计获取问卷数量
        </div>
        <div class="probability-data-item-value">
          {{ total }}
        </div>
      </div>
      <div class="divider">
        <!-- <el-divider direction="vertical"></el-divider> -->
      </div>
      <div class="probability-data-item">
        <div class="probability-data-item-title">
          累计参与问卷人数
        </div>
        <div class="probability-data-item-value">
          {{ people  }}
        </div>
      </div>
    </div>
    <!-- 主数据 -->
    <div class="main-data">
      <div class="main-data-item" v-for="(item, index) in skinTestStatisticalQuestionDtoList" :key="index">
        <!-- 题目 -->
        <div>{{ item.sort + '.' + item.name }}</div>
        <!-- 进度条 -->
        <div class="main-data-progress" v-for="(subitem, subindex) in item.processList" :key="subindex">
          {{ subitem.name + ' ' + subitem.number + '/' + people}}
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
  </div>
  </div>
</template>
<script>
import subapi from "@/api/subapi";
import { formatDateTime } from "@/utils/utils.js";
import EchartsPie from "@/xtcomponents/EchartsPie/index.vue";
import EchartsBar from "@/xtcomponents/EchartsBar/index.vue";
import EchartsLine from "@/xtcomponents/EchartsLine/index.vue";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default {
  components: {
    EchartsPie,
    EchartsBar,
    EchartsLine,
  },
  data() {
    return {
      labelPosition: "left",
      total: 0,
      people: 0,
      form: {
        storeName: "",
        testTime: [],
        startTime: "",
        endTime: "",
      },
      id: "",
      datas: [],
      loadingUrlShort: false,
      autoReplyList: {},
      isShowFooter: false,
      routeData: { name: "skinTest_skinTestRecordDataConfig_index" },
      pageOpitons: {},
      dialogTitle: "",
      loading: false,
      isAdd: true,
      actParams: {
        id: "",
      },
      currentRecordId: "",
      currentAllRecordList: [],
      showAllTestRecord: false,
      isDetail: true,
      isEdit: true,
      selectedList: [],
      tableTitle: "分类列表",
      textColor: "#fff",
      skinTestStatisticalQuestionDtoList: [],
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {};
    },
  },
  created() {
    // this.getListTemplate();
    this.init();
  },
  methods: {
    init() {
      this.getData();
    },

    createDownLoadPad(){
      // 将id=mainData的区域转成pdf并下载
      this.htmlToPdf("#mainData", "问卷统计数据");


    },
    htmlToPdf(id, title) {
      // 先把这个区域转成一张图片

      html2canvas(
        document.querySelector(id),
        {
          scale: 2,
          useCORS: true,
          allowTaint: false,
          logging: true,
          backgroundColor:"rgba(255, 255, 255, 1)"
        }
      ).then((canvas) => {
        const contentWidth = canvas.width;
        const contentHeight = canvas.height;
        //一页pdf显示html页面生成的canvas高度;
        const pageHeight = (contentWidth / 592.28) * 841.89;
        //未生成pdf的html页面高度
        let leftHeight = contentHeight;
        //页面偏移
        let position = 0;
        //a4纸的尺寸[595.28,841.89]，html页面生成的canvas在pdf中图片的宽高
        const imgWidth = 595.28;
        const imgHeight = (592.28 / contentWidth) * contentHeight;
        const pageData = canvas.toDataURL("image/jpeg", 1.0);
        const pdf = new jsPDF("", "pt", "a4");
        // 解决右侧有灰边，加入scale:2
       
        //有两个高度需要区分，一个是html页面的实际高度，和生成pdf的页面高度(841.89)
        //当内容未超过pdf一页显示的范围，无需分页
        if (leftHeight < pageHeight) {
          pdf.addImage(pageData, "JPEG", 0, 0, imgWidth, imgHeight);
        } else {
          while (leftHeight > 0) {
            pdf.addImage(pageData, "JPEG", 0, position, imgWidth, imgHeight);
            leftHeight -= pageHeight;
            position -= 841.89;
            //避免添加空白页
            if (leftHeight > 0) {
              pdf.addPage();
            }
          }
        }
        pdf.save(title + ".pdf");
      });
    },

    changeType(type,index) {
      let changeType = type
      this.skinTestStatisticalQuestionDtoList[index].echartsType = changeType
    },
    //分页获取规格列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);

      subapi._w.skinTestManage
        .getStatisticalRecord(this.pageOpitons)
        .then((res) => {

          if (res.err === 0) {
            this.skinTestStatisticalQuestionDtoList = [];
            this.total = 0;
            this.people = 0;
            this.$store.commit("user/SET_TABLELOADING", false);
            // this.datas = res.data.list;
            this.total = res.data.total;
            this.people = res.data.people;
            let skinTestStatisticalQuestionDtoList = [];
            skinTestStatisticalQuestionDtoList =
              res.data.skinTestStatisticalQuestionDtoList;
            skinTestStatisticalQuestionDtoList.forEach((ele) => {
              let obj = {};
            
              obj.sort = ele.sort;
              obj.name = ele.name;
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
              ele.choose.forEach((item) => {
                let percentage = item.per;
                // 转数字然后保留两位小数
                percentage = parseFloat(percentage).toFixed(2);
                // percentage 转int
                percentage = parseInt(percentage);
                obj.processList.push({
                  name: item.name,
                  number: item.number,
                  percentage: percentage,
                });
                obj.seriesPie.push({ value: item.number, name: item.name });
                obj.seriesBar.push(item.number);
                obj.seriesLine.push(item.number);
              });

              obj.extraOptionsPie = {
                title: {
                  text: ele.name,
                  subtext: "选项占比",
                  left: "center",
                },
                tooltip: {
                  trigger: "item",
                },
              };
              obj.extraOptionsBar = {
                title: {
                  text: ele.name,
                  subtext: "选项占比",
                  left: "center",
                },
                xAxis: {
                  type: "category",
                  data: ele.choose.map((item) => {
                    return item.name;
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
                  text: ele.name,
                  subtext: "选项占比",
                  left: "center",
                },
                xAxis: {
                  type: "category",
                  data: ele.choose.map((item) => {
                    return item.name;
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
              obj.echartsType = 1 
              this.skinTestStatisticalQuestionDtoList.push(obj);
            });
          }
          console.log(this.skinTestStatisticalQuestionDtoList);
        });
    },
    getData() {
      this.pageOpitons.storeName = "";
      this.pageOpitons.startTime = "";
      this.pageOpitons.endTime = "";
      this.getDatas();
    },
    // 改变时间范围
    changeTimeRange(e) {
      this.form.startTime = formatDateTime(e[0]);
      // 结束时间将 00:00:00 变更为23:59:59
      this.form.endTime = formatDateTime(e[1]);
      console.log(this.form.startTime, this.form.endTime);
    },

    submitForm() {
      this.pageOpitons.storeName = this.form.storeName ? this.form.storeName : "";
      this.pageOpitons.startTime = this.form.startTime;
      this.pageOpitons.endTime = this.form.endTime;
      // console.log(this.pageOpitons);

      this.getDatas();
    },

    resetForm() {
      this.pageOpitons.storeName = "";
      this.form.testTime = [];
      this.pageOpitons.startTime = "";
      this.pageOpitons.endTime = "";
      this.getDatas();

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
.search-box {
  position: fixed;
  top: 50px;
  z-index: 999;
  height: 130px;
  // border: 2px solid #ccc;
  width: 85%;

  margin-top: 20px;
  box-shadow: rgba(0, 0, 0, 0.08) 0px 4px 12px;
  background-color: white;
  border-radius: 20px;
  padding-top: 20px;
  // 固定
}
.probability-data {
  height: 150px;
  // border: 2px solid #ccc;
  width: 90%;
  margin-left: auto;
  margin-right: auto;
  margin-top: 190px;
  box-shadow: rgba(0, 0, 0, 0.08) 0px 4px 12px;
  background-color: white;
  // border-radius: 20px;
  display: flex;
  flex-direction: row;
}
.probability-data-item {
  width: 50%;
  height: 100%;
  // border: 2px solid #ccc;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  .probability-data-item-title {
    font-size: 20px;
    font-weight: bold;
    margin-bottom: 10px;
  }

  .probability-data-item-value {
    font-size: 30px;
    font-weight: bold;
  }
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
.occupying-area {
  height: 20px;
  width: 100%;
}

.search-button {
  // margin-top: 20px;
  // fiexd;
  margin-left: 20px;
}
</style>
