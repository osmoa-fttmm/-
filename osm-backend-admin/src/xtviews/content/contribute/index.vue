/**
  用户投稿
 */
<template>
  <div class="userContribute_main">
    <div class="title">用户投稿</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="用户投稿列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
      @selectChange="selectChange"
    >
      <template slot="tableHeaderRight">
        <el-select
          class="approveBox"
          size="mini"
          style="width: 140px"
          clearable
          v-model="recommend"
          @change="recommendChange"
          placeholder="是否为官方推荐"
        >
          <el-option
            v-for="ele in recommendOptions"
            :key="ele.value"
            :label="ele.label"
            :value="ele.value"
          >
          </el-option>
        </el-select>
        <el-select
          class="approveBox"
          size="mini"
          style="width: 140px"
          clearable
          v-model="approveStatus"
          @change="approveChange"
          placeholder="状态"
        >
          <el-option
            v-for="ele in approveOptions"
            :key="ele.value"
            :label="ele.label"
            :value="ele.value"
          >
          </el-option>
        </el-select>
      </template>
    </xt-table-page>
    <ContributeDialog ref="conDialog" />
    <!-- 审核弹窗 -->
    <el-dialog
      title="请选择审核结果"
      :visible.sync="reviewDialog"
      width="424px"
      custom-class="reviewDialog"
      @close="closeDialog"
    >
      <div style="text-align: center">
        <el-radio v-model="manuscriptStatus" label="1">审核通过</el-radio>
        <el-radio v-model="manuscriptStatus" label="2">审核不通过</el-radio>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="reviewDialog = false">取 消</el-button>
        <el-button size="mini" type="primary" @click="saveReview"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <!-- 头衔弹窗 -->
    <XtTitleTag ref="titleTagRef" @updataTable="getDatas" />
    <!-- 惊喜彩蛋弹窗 -->
    <el-dialog
      :visible.sync="supriseEggDialog"
      width="500px"
      custom-class="reviewDialog"
      @close="closeDialog"
    >
      <div slot="title">
        <span
          ><svg
            t="1616408265785"
            class="icon"
            viewBox="0 0 1034 1024"
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            p-id="2050"
            width="28"
            height="28"
            style="vertical-align: -7px"
          >
            <path
              d="M941.8 729L590.4 119.7c-14.8-43.2-61.7-66.2-104.9-51.4-24.2 8.3-43.1 27.2-51.4 51.4L82.8 729c-43.2 74.3-8.3 134.7 78.1 134.7h702.7c86.4 0 121.4-60.3 78.2-134.7zM464 292.6c25.9-26.7 68.6-27.3 95.2-1.3 0.5 0.4 0.9 0.9 1.3 1.3 12.8 13.8 19.7 32 19.1 50.8 0 17.2-26.7 145.5-34.9 238.9h-63.5c-7.6-93.4-36.2-221.7-36.2-238.9-0.5-18.8 6.3-37 19-50.8z m95.9 444.7c-26.7 25.3-68.6 25.3-95.3 0-26.3-26.3-26.3-69 0.1-95.2 26.3-26.3 69-26.3 95.2 0.1 26.3 26.2 26.3 68.8 0 95.1z"
              p-id="2051"
              fill="#F56C6C"
            ></path>
          </svg>
          请确认是否给予 / 删除用户积分</span
        >
      </div>
      <el-form
        ref="supriseEggRef"
        label-position="top"
        label-width="110px"
        :model="ColoredEggs"
        :rules="rules"
      >
        <p style="color: #909399; margin-bottom: 10px">
          用户当前的积分为:
          <span style="color: #f56c6c">{{ userData.integral }}</span>
        </p>
        <el-form-item label="请选择给予 / 删除 / 调整" prop="type">
          <el-radio-group v-model="ColoredEggs.type">
            <el-radio :label="1">给予</el-radio>
            <el-radio :label="2">删除</el-radio>
            <el-radio :label="3">调整</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="给予 / 删除用户珍珠币的数量" prop="score">
          <el-input
            v-model.number="ColoredEggs.score"
            size="small"
            placeholder="请输入"
          ></el-input>
        </el-form-item>
        <p style="color: #909399">
          请认真确认, 给予 / 删除 / 调整珍珠币的用户昵称为:
          <span style="color: #f56c6c">{{
            decodeURIComponent(userData.nickName) || ""
          }}</span>
        </p>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="supriseEggDialog = false"
          >取 消</el-button
        >
        <el-button
          size="mini"
          type="primary"
          @click="setSurpriseEgg"
          :loading="btnLoading"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <!-- 官方推荐弹窗 -->
    <el-dialog
      :visible.sync="recommendDialog"
      width="500px"
      custom-class="reviewDialog"
      @close="closeDialog"
    >
      <div slot="title">
        <span
          ><svg
            t="1616408265785"
            class="icon"
            viewBox="0 0 1034 1024"
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            p-id="2050"
            width="28"
            height="28"
            style="vertical-align: -7px"
          >
            <path
              d="M941.8 729L590.4 119.7c-14.8-43.2-61.7-66.2-104.9-51.4-24.2 8.3-43.1 27.2-51.4 51.4L82.8 729c-43.2 74.3-8.3 134.7 78.1 134.7h702.7c86.4 0 121.4-60.3 78.2-134.7zM464 292.6c25.9-26.7 68.6-27.3 95.2-1.3 0.5 0.4 0.9 0.9 1.3 1.3 12.8 13.8 19.7 32 19.1 50.8 0 17.2-26.7 145.5-34.9 238.9h-63.5c-7.6-93.4-36.2-221.7-36.2-238.9-0.5-18.8 6.3-37 19-50.8z m95.9 444.7c-26.7 25.3-68.6 25.3-95.3 0-26.3-26.3-26.3-69 0.1-95.2 26.3-26.3 69-26.3 95.2 0.1 26.3 26.2 26.3 68.8 0 95.1z"
              p-id="2051"
              fill="#F56C6C"
            ></path>
          </svg>
          请确认是否{{
            rowData.recommend == 1 ? "取消" : "给予"
          }}该稿件官方推荐</span
        >
      </div>

      <p style="color: #909399">
        请认真确认, 给予官方推荐的稿件名为:
        <span style="color: #f56c6c">{{ rowData.title || "" }}</span>
      </p>

      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="recommendDialog = false"
          >取 消</el-button
        >
        <el-button
          size="mini"
          type="primary"
          @click="setRecommend"
          :loading="btnLoading"
          >{{ rowData.recommend == 1 ? "确 定" : "给 予" }}</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import mrzzapi from "@/api/mrzzapi";
import XtTablePage from "_c/XtTablePage/index";
//设置头衔
import XtTitleTag from "_c/SetTitleTag/index";
import ContributeDialog from "../../todoList/contributeDetail";
import { IssueStatus, VideoStatus } from "@/utils/formatterConfig";
import { formatDateTime, copyUsername } from "@/utils/utils.js";
export default {
  name: "content_contribute",
  components: { XtTablePage, ContributeDialog, XtTitleTag },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "content_contribute_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      approveOptions: [
        {
          value: 1,
          label: "发布中",
        },
        {
          value: 3,
          label: "未发布",
        },
        {
          value: 2,
          label: "审核未通过",
        },
      ],
      recommendOptions: [
        {
          value: 1,
          label: "是",
        },
        {
          value: 0,
          label: "否",
        },
      ],
      recommend: "",
      reviewDialog: false, //审核弹窗
      supriseEggDialog: false, //积分变动
      recommendDialog: false, //官方推荐
      manuscriptStatus: "",
      approveStatus: "", //发布状态
      selectedList: [],
      ColoredEggs: {
        score: "",
        type: "",
      }, //彩蛋form
      userData: {}, //投稿的用户数据
      rowData: {}, //点击行数据
      btnLoading: false,
      rules: {
        score: [
          { required: true, message: "数量不能为空" },
          { min: 0, type: "number", message: "数量必须为数字值且不能小于0" },
        ],
        type: [{ required: true, message: "请选择给予或删除" }],
      },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "稿件标题",
          key: "title",
          align: "center",
          minWidth: 260,
          searchable: true,
          link: true,
          showOverflowTooltip: true,
          eventHandler: (e) => {
            // this.id = e.id;
            this.$refs.conDialog.openDialog(e.id);
          },
        },
        {
          title: "状态",
          key: "manuscriptStatus",
          align: "center",
          width: 110,
          searchable: false,
          textColor: function (row) {
            // 发布中
            if (row.manuscriptStatus == 1) {
              return "#59C23A";
            } else if (row.manuscriptStatus == 3) {
              //未发布
              return "#E6A23C";
            } else {
              return "#F56C6C";
            }
          },
          formatter: function (row) {
            return IssueStatus[row.manuscriptStatus];
          },
        },
        {
          title: "是否带视频",
          key: "hasVideo",
          width: 110,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return VideoStatus[row.hasVideo];
          },
        },
        {
          title: "投稿时间",
          key: "createAt",
          width: 160,
          sortable: true,
          align: "center",
          searchable: true,
          searchtype: "daterange",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "发稿用户",
          key: "nickName",
          width: 150,
          align: "center",
          searchable: true,
          formatter: function (row) {
            if (row.fans) {
              return decodeURIComponent(row.fans.nickName);
            } else {
              return "暂无";
            }
          },
        },
        {
          title: "所属门店",
          key: "storeName",
          width: 150,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return row.fans ? row.fans.csStore : "暂无";
          },
        },
        {
          title: "投稿头衔",
          key: "titleTag",
          width: 130,
          align: "center",
          formatter: function (row) {
            if (row.titleTag) {
              return row.titleTag.name;
            } else {
              return "暂无";
            }
          },
        },
        {
          title: "点赞量",
          key: "praise",
          width: 100,
          align: "center",
          searchable: true,
          searchtype: "numRange",
        },
        {
          title: "阅读量",
          key: "clickCount",
          width: 100,
          searchable: true,
          searchtype: "numRange",
          align: "center",
        },
        {
          title: "是否为官方推荐",
          key: "recommend",
          width: 130,
          align: "center",
          searchable: false,
          formatter: function (row) {
            if (row.recommend == 1) {
              return "是";
            } else {
              return "否";
            }
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 350,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn0 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.recommendDialog = true;
                    this.rowData = params.row;
                  },
                },
              },
              params.row.recommend == 1 ? "取消推荐" : "官方推荐"
            );
            let btn1 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.setManuscript(params.row);
                  },
                },
              },
              this.formatBtnName(params.row.manuscriptStatus) //处理按钮名
            );
            let btn2 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$confirm(
                      `是否${
                        params.row.fans.accountStatus == 1 ? "封禁" : "解封"
                      }用户?`,
                      "提示",
                      {
                        confirmButtonText: `${
                          params.row.fans.accountStatus == 1 ? "封禁" : "解封"
                        }`,
                        // confirmButtonClass: "enablingBtn",
                        cancelButtonText: "取消",
                        type: "warning",
                        center: true,
                      }
                    )
                      .then(() => {
                        this.doEnabling(params.row);
                      })
                      .catch(() => {
                        this.$message({
                          type: "info",
                          message: "已取消",
                        });
                      });
                  },
                },
              },
              params.row.fans.accountStatus == 1 ? "封禁" : "解封"
            );
            let btn3 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$refs.titleTagRef.openDialog(params.row);
                  },
                },
              },
              "头衔"
            );
            let btn4 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.supriseEggDialog = true;
                    this.userData = params.row.fans;
                  },
                },
              },
              "积分变动"
            );
            let btn5 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    let str = `/pages/home/detail?id=${params.row.id}`;
                    this.copyUsername(str);
                  },
                },
              },
              "复制链接"
            );
            let btn6 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$router.push({
                      name: "monitorReport_manuscriptMonitor_index",
                      params: { id: params.row.id },
                    });
                  },
                },
              },
              "监测"
            );
            btns = [btn0, btn1, btn2, btn3, btn4, btn5, btn6];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {},
  methods: {
    //分页获取投稿列表
    getDatas() {
      if (!this.approveStatus) delete this.pageOpitons.manuscriptStatus;
      if (this.recommend != 0 && this.recommend != 1)
        delete this.pageOpitons.recommend;
      this.$store.commit("user/SET_TABLELOADING", true);
      mrzzapi._z.contents.getContributes(this.pageOpitons).then((res) => {
        if (res.code === 200) {
          this.datas = res.data.list;
          this.total = res.data.total;
        }
      }).catch(() => {
        this.$message.error("获取投稿列表失败");
      }).finally(() => {
        this.$store.commit("user/SET_TABLELOADING", false);
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.manuscriptStatus = this.approveStatus;
        this.pageOpitons.recommend = this.recommend;
        this.getDatas();
      }
    },
    // 封禁用户/解封用户
    doEnabling(row) {
      let obj = {},
        func;
      if (row.fans.accountStatus == 1) {
        // 封禁
        obj.openidList = [row.userId];
        func = "setBanByIdList";
      } else {
        // 解封
        obj.openid = row.fans.openid;
        func = "setUnblock";
      }
      subapi._w.contents[func](obj).then((res) => {
        if (res.err === 0) {
          this.getDatas();
          this.$message.success(res.msg);
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    // 稿件状态操作
    setManuscript(row) {
      this.id = row.id;
      if (row.manuscriptStatus == 2) {
        //审核逻辑
        this.reviewDialog = true;
      } else if (row.manuscriptStatus == 1) {
        //下线逻辑
        this.$confirm("确定下线该稿件?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            this.setManuscriptStatus(row);
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消",
            });
          });
      } else if (row.manuscriptStatus == 3) {
        //发布逻辑
        this.$confirm("确定发布该稿件?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            let obj = {
              idList: [row.id],
              manuscriptStatus: 1,
            };
            this.manuscriptPass(obj);
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消",
            });
          });
      }
    },
    //设置官方推荐
    setRecommend() {
      let obj = {
        id: this.rowData.id,
        recommend: this.rowData.recommend == 0 ? 1 : 0,
      };
      this.btnLoading = true;
      subapi._w.contents.setOfficialRecommend(obj).then((res) => {
        if (res.err === 0) {
          this.btnLoading = false;
          this.recommendDialog = false;
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    // 设置稿件下线
    setManuscriptStatus(row) {
      let obj = {
        idList: [row.id],
        manuscriptStatus: 3,
      };
      subapi._w.contents.setManuscriptRefuse(obj).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    // 提交审核结果
    saveReview() {
      let obj = {
        idList: this.id ? [this.id] : [...this.selectedList],
        manuscriptStatus: this.manuscriptStatus,
      };
      if (this.manuscriptStatus) {
        this.manuscriptPass(obj);
      } else {
        this.$message({
          message: "请选择任意一项审核结果",
          type: "warning",
        });
      }
      this.reviewDialog = false;
    },
    // 设置稿件通过
    manuscriptPass(val) {
      subapi._w.contents.setManuscriptPass(val).then((res) => {
        if (res.err === 0) {
          this.getDatas();
          this.$message.success(res.msg);
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    // 设置积分变动
    setSurpriseEgg() {
      let obj = JSON.parse(JSON.stringify(this.ColoredEggs));
      if (this.ColoredEggs.type == 3) {
        if (this.ColoredEggs.score > this.userData.integral) {
          obj.type = 1;
          obj.score = this.ColoredEggs.score - this.userData.integral;
        } else if (this.ColoredEggs.score == this.userData.integral) {
          return this.$message.warning(
            "调整积分和当前积分相同,请输入不同积分或取消调整"
          );
        } else {
          obj.type = 2;
          obj.score = this.userData.integral - this.ColoredEggs.score;
        }
      }
      this.$refs.supriseEggRef.validate((valid) => {
        if (valid) {
          this.btnLoading = true;
          obj.openid = this.userData.openid;
          subapi._w.contents.setSurpriseEggs(obj).then((res) => {
            if (res.err === 0) {
              this.getDatas();
              this.btnLoading = false;
              this.supriseEggDialog = false;
              this.$message.success(res.msg);
            } else {
              this.$message.error(res.msg);
            }
            this.ColoredEggs = {};
          });
        } else {
          this.$message.error("请正确填写表单项");
        }
      });
    },
    // 发布状态筛选
    approveChange() {
      this.pageOpitons.currpage = 1;
      this.pageOpitons.pagesize = 10;
      this.pageOpitons.manuscriptStatus = this.approveStatus;
      this.getDatas();
    },
    // 是否是官方推荐
    recommendChange() {
      this.pageOpitons.currpage = 1;
      this.pageOpitons.pagesize = 10;
      this.pageOpitons.recommend = this.recommend;
      this.getDatas();
    },
    selectChange(val) {
      let arr = [];
      if (val.length > 0) {
        val.forEach((ele) => {
          if (ele.manuscriptStatus != 1) {
            arr.push(ele.id);
          }
        });
      }
      this.selectedList = arr;
    },
    //处理按钮名
    formatBtnName(val) {
      if (val === 2) {
        return "审核";
      } else if (val === 1) {
        return "下线";
      } else if (val === 3) {
        return "发布";
      }
    },
    // 复制
    copyUsername,
    // 关闭审核弹窗
    closeDialog() {
      this.id = "";
      this.btnLoading = false;
      this.manuscriptStatus = "";
      this.$refs.supriseEggRef.resetFields();
    },
  },
};
</script>

<style lang="scss" scoped>
.userContribute_main {
  padding: 0 14px;
}
</style>
