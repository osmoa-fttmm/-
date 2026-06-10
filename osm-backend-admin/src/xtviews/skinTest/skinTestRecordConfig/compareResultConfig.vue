<template>
  <div class="goods_main">
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">返回肌肤测试记录列表</el-button>
      </div>
    </div>
    <div class="info">
      <div>
        说明：该用户历史完成{{ total }}次肌肤测试，横向对比取最多3次肌肤测试结果，按照最近时间进行排序
      </div>
    </div>
    <div class="compare-box">
      <div v-for="(item, index) in resultList" :key="index" class="compare-box-item">
        <div class="item-title">测试时间</div>
        <div class="item-value">{{ item.createAt }}</div>
        <div class="result-content">
          <el-descriptions title="答题记录" border :column="1">
            <el-descriptions-item :size="size" v-for="(subitem, subindex) in item.testQuestionList" :key="subindex" :label="subitem.questionSort+'.'+subitem.questionName"
              :contentStyle="{'background-color':  subitem.isNotSame?'#FDE2E2':'#fff'}">{{ subitem.optionName}}</el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
    </div>
  </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import { formatDateTime } from "@/utils/utils.js";

export default {
  props: {
    actParams: {
      type: Object,
      default: {},
    },
  },
  data() {
    return {
      form: {
        openid: "", // 结果id
      },
      resultList: [], // 答题记录
      loading: false,
      boxLoading: false,
      datas: [],
      resultList: [],
      total: 0,
      size: "",
      isAllResultDone: [],
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {};
    },
  },
  created() {
    this.init();
  },
  watch: {},
  methods: {
    init() {
      if (this.actParams.id !== "s") {
        this.form.openid = this.actParams.id;
        this.pageList();
        // 定时器
        let timer = setInterval(() => {
          // 如果所有的结果都已经拿到了，就清除定时器
          if (this.isAllResultDone.every((item) => item)) {
            clearInterval(timer);
            this.computedResultList();
            this.boxLoading = false;
          }
          console.log(this.isAllResultDone);
        }, 1000);
      }
    },
    // 当定时器结束，重计算resultList
    computedResultList() {
      // 按照时间排序，最近的在最前面
      this.resultList.sort((a, b) => {
        // 先转成时间戳，再相减
        let aTime = new Date(a.createAt).getTime();
        let bTime = new Date(b.createAt).getTime();

        return aTime - bTime;
      });
      //如果是最后一次循环，再执行下面的代码
      //  比对每份答题记录同样题目，如果答案一致，则插入一个isNotSame字段，值为true,如果答案不一致，则插入一个isNotSame字段，值为false
      //  如果len = 1 不用比对
      //  1 和2 比 如果2的答案和1的答案一致，则2的isNotSame为true，否则为false
      //  2 和3 比 如果3的答案和2的答案一致，则3的isNotSame为true，否则为false

      if (this.resultList.length === this.datas.length) {
        //   比对每份答题记录同样题目，如果答案一致，则插入一个isNotSame字段，值为true,如果答案不一致，则插入一个isNotSame字段，值为false
        //  如果len = 1 不用比对
        //  1 和2 比 如果2的答案和1的答案一致，则2的isNotSame为false，否则为true
        //  2 和3 比 如果3的答案和2的答案一致，则3的isNotSame为true，否则为false
        //   1 不和3比
        if (this.resultList.length === 1) {
          this.resultList[0].testQuestionList.forEach((item) => {
            item.isNotSame = false;
          });
        } else if (this.resultList.length === 2) {
          // index 0 和 1 比 0永远是false
          this.resultList[0].testQuestionList.forEach((item, index) => {
            if (
              item.optionName ===
              this.resultList[1].testQuestionList[index].optionName
            ) {
              item.isNotSame = false;
              this.resultList[1].testQuestionList[index].isNotSame = false;
            } else {
              item.isNotSame = false;
              this.resultList[1].testQuestionList[index].isNotSame = true;
            }
          });
        } else if (this.resultList.length === 3) {
   // index 0 和 1 比 0永远是false
   this.resultList[0].testQuestionList.forEach((item, index) => {
            if (
              item.optionName ===
              this.resultList[1].testQuestionList[index].optionName
            ) {
              item.isNotSame = false;
              this.resultList[1].testQuestionList[index].isNotSame = false;
            } else {
              item.isNotSame = false;
              this.resultList[1].testQuestionList[index].isNotSame = true;
            }
          });
          //   再执行1和2的比较
          this.resultList[1].testQuestionList.forEach((item, index) => {
            if (
              item.optionName ===
              this.resultList[2].testQuestionList[index].optionName
            ) {
      
              this.resultList[2].testQuestionList[index].isNotSame = false;
            } else {
 
              this.resultList[2].testQuestionList[index].isNotSame =true;
            }
          });
        }
      }
    },
    // 获取列表
    pageList() {
      this.boxLoading = true;
      this.resultList = [];
      let odata = {
        openid: this.form.openid,
        pagesize: 3,
        currpage: 1,
      };
      subapi._w.skinTestManage.getRecordPageList(odata).then((res) => {
        if (res.err === 0) {
          this.datas = res.data.list;
          let len = this.datas.length;
          this.total = res.data.total;
          this.datas.forEach((item) => {
            // 先按照时间排序 item.createAt
            // 已经只取了最近的3条数据
            // 先将时间格式化
            item.createAt = formatDateTime(item.createAt);
            // 然后将数据按照时间排序
            this.datas.sort((a, b) => {
              return b.createAt - a.createAt;
            });
          });
          // 比如total= 1 ，  this.isAllResultDone = [false]
          // 比如total= 2 ，  this.isAllResultDone = [false, false]
          // 比如total= 3 ，  this.isAllResultDone = [false, false, false]
          this.isAllResultDone = new Array(len).fill(false);
          //   this.datas.forEach item.resultId 跑详情接口
          this.datas.forEach((item) => {
            subapi._w.skinTestManage
              .getResultInfo({ resultId: item.resultId })
              .then((res) => {
                if (res.err === 0) {
                  //   将isAllResultDone中的对应的值改为true
                  this.isAllResultDone.splice(
                    this.isAllResultDone.indexOf(false),
                    1,
                    true
                  );
                  let rs = res.data.list;
                  let testQuestionList = [];
                  rs.forEach((item) => {
                    let testQuestion = {};
                    testQuestion.optionName = item.optionName;
                    testQuestion.questionName = item.questionName;
                    testQuestion.questionSort = parseInt(item.questionSort);
                    testQuestionList.push(testQuestion);
                  });
                  // 根据questionSort正向排序
                  testQuestionList.sort(function (a, b) {
                    return a.questionSort - b.questionSort;
                  });

                  //   循环testQuestionList，如果questionName一致，则将optionName拼接起来，用逗号隔开
                  //  optionName的拼接按照字符串的字母顺序排列
                  for (let i = 0; i < testQuestionList.length; i++) {
                    for (let j = i + 1; j < testQuestionList.length; j++) {
                      if (
                        testQuestionList[i].questionName ===
                        testQuestionList[j].questionName
                      ) {
                        // 按照字符串的字母顺序排列，重新拼接
                        let arr = [];
                        arr.push(testQuestionList[i].optionName);
                        arr.push(testQuestionList[j].optionName);
                        arr.sort();
                        testQuestionList[i].optionName = arr.join(",");
                        testQuestionList.splice(j, 1);
                        j--;
                      }
                    }
                  }

                  let resultItem = {};
                  resultItem.createAt = item.createAt;
                  resultItem.testQuestionList = testQuestionList;
                  // push
                  this.resultList.push(resultItem);
                }
              });
          });
          this.boxLoading = false;
        }
      });
    },

    closeForm() {
      this.$emit("closeForm", true);
    },
  },
  components: {
    formatDateTime,
  },
};
</script>
  
<style scoped lang="scss">
.goods_main {
  padding: 0 28px;

  .text {
    font-size: 14px;
  }

  .item {
    margin-bottom: 18px;
  }

  .clearfix:before,
  .clearfix:after {
    display: table;
    content: "";
  }

  .clearfix:after {
    clear: both;
  }

  .box-card {
    width: 1000px;
  }

  .title {
    padding: 10px 0;
  }

  .tab_header {
    padding-bottom: 15px;
    margin-bottom: 10px;
    border-bottom: 1px solid #dcdfe6;
  }

  .el-form-item {
    margin-bottom: 10px;
  }

  .container {
    padding: 20px 30px 0;
    background-color: #fff;
    height: 130px;
    position: relative;

    .head {
      text-align: left;
      padding-right: 30px;
      margin-top: 20px;
      width: 100%;
      height: 80px;
      line-height: 64px;
      border-top: 1px solid #dcdfe6;
    }
  }

  .info {
    width: 100%;
    height: 50px;
    margin-top: 20px;
    margin-left: auto;
    margin-right: auto;
    line-height: 50px;
    text-align: center;
    background-color: #fff;
    border-radius: 20px;
    font-size: 18px;
    color: #000;
    font-weight: 600;
  }

  .compare-box {
    width: 100%;
    // height: 100%;
    margin-top: 20px;
    margin-left: auto;
    margin-right: auto;
    display: flex;
    flex-direction: row;
    justify-content: space-around;
    .compare-box-item {
      background-color: #fff;
      box-shadow: rgba(0, 0, 0, 0.08) 0px 4px 12px;
      width: calc(100% / 3.3);
      height: 100%;
      // border: 2px solid #ccc;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      .item-title {
        margin-top: 20px;
        font-size: 16px;
        font-weight: 300;
        color: darkgray;
        margin-bottom: 10px;
      }
      .item-value {
        font-size: 20px;
        font-weight: bold;
      }
      .result-content {
        width: 100%;
        height: 100%;
        padding: 20px;
        .my-content {
          font-size: 16px;
          font-weight: 300;
          color: darkgray;
        }
      }
    }
  }
}
</style>
  