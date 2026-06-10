/**
  中奖记录
 */
<template>
  <div class="roleManage_main">
    <!-- <div class="title">中奖记录列表</div> -->
    <xt-table-page
      class="xt_table_page"
      :columns="column"
      :data="datas"
      :total="total"
      tableTitle="中奖记录"
      :route-data="routeData"
      :buttons-in-row="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button type="warning" size="mini" icon="el-icon-set-up" @click="openRepairDialog"
          >门店修复</el-button
        >
        <el-button type="primary" size="mini" @click="onExport"
          >导出记录</el-button
        >
      </template>
    </xt-table-page>
    <!-- 查看地址 -->
    <ViewAddress ref="viewAddressRef" />
    <!-- 核销 -->
    <WriteOff ref="writeOffRef" @on-success="getDatas"/>

    <!-- 门店修复弹窗 -->
    <el-dialog
      title="门店修复 - 预览"
      :visible.sync="repairVisible"
      width="900px"
      :close-on-click-modal="false"
      @closed="resetRepair"
    >
      <div v-loading="repairLoading">
        <el-alert
          v-if="!repairLoading && repairData"
          type="info"
          :closable="false"
          show-icon
          style="margin-bottom: 12px;"
        >
          <template slot="title">
            扫描到 <b>{{ repairData.totalEmpty }}</b> 条无门店记录 ·
            <span style="color:#67c23a">来自 osm_fans：{{ repairData.stats.fans }}</span> ·
            <span style="color:#409eff">POS 绑定：{{ repairData.stats.pos }}</span> ·
            <span style="color:#e6a23c">兜底：{{ repairData.stats.fallback }}</span>
            <span v-if="repairData.stats.noPhone" style="color:#999;margin-left:6px;">（其中 {{ repairData.stats.noPhone }} 条无手机号）</span>
          </template>
        </el-alert>

        <el-table
          v-if="repairData && repairData.plan && repairData.plan.length"
          :data="repairData.plan.slice(0, repairPreviewLimit)"
          size="mini"
          border
          stripe
          height="380"
        >
          <el-table-column label="奖品" prop="prizeName" width="120" />
          <el-table-column label="中奖时间" prop="createAt" width="160">
            <template slot-scope="s"><span style="color:#999">{{ s.row.createAt }}</span></template>
          </el-table-column>
          <el-table-column label="手机号" prop="phone" width="120">
            <template slot-scope="s">{{ s.row.phone || '—' }}</template>
          </el-table-column>
          <el-table-column label="数据来源" width="110" align="center">
            <template slot-scope="s">
              <el-tag v-if="s.row.source === 'fans'" type="success" size="mini">osm_fans</el-tag>
              <el-tag v-else-if="s.row.source === 'pos'" type="primary" size="mini">POS 绑定</el-tag>
              <el-tag v-else type="warning" size="mini">兜底</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="目标门店" min-width="200">
            <template slot-scope="s">
              <span>{{ s.row.targetStoreName || s.row.targetStoreId }}</span>
              <el-tag v-if="s.row.willUpdateFans" type="info" size="mini" style="margin-left:6px;">同步更新 fans</el-tag>
            </template>
          </el-table-column>
        </el-table>

        <div
          v-if="repairData && repairData.plan && repairData.plan.length > repairPreviewLimit"
          style="text-align:center; color:#999; font-size:12px; margin-top:6px;"
        >
          仅展示前 {{ repairPreviewLimit }} 条，实际执行将处理全部 {{ repairData.plan.length }} 条
        </div>

        <el-alert
          v-if="repairData && repairData.totalEmpty === 0"
          type="success"
          :closable="false"
          show-icon
          title="当前活动没有需要修复的记录"
        />
      </div>

      <div slot="footer">
        <el-button size="small" @click="repairVisible = false">取消</el-button>
        <el-button
          size="small"
          type="danger"
          :disabled="!repairData || repairData.totalEmpty === 0 || repairExecuting"
          :loading="repairExecuting"
          @click="confirmRepairExecute"
        >
          确认执行修复（{{ repairData ? repairData.totalEmpty : 0 }} 条）
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import mrzzapi from "@/api/mrzzapi";
import XtTablePage from "_c/XtTablePage/index";
import ViewAddress from "../components/viewAddress.vue";
import WriteOff from "@/xtviews/components/writeOff/index.vue"
import { exportData } from "@/utils/utils";
export default {
  components: { XtTablePage, ViewAddress,WriteOff },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: "activityManage_activity_winningRecord" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      activityId: "",
      repairVisible: false,
      repairLoading: false,
      repairExecuting: false,
      repairData: null,
      repairPreviewLimit: 200,
    };
  },
  computed: {
    column() {
      let arr = [
        {
          title: "活动名称",
          key: "activityName",
          align: "center",
          minWidth: 160,
        },
        {
          title: "奖品名称",
          key: "prizeName",
          align: "center",
          width: 150,
        },
        {
          title: "奖品类型",
          key: "giftType",
          align: "center",
          width: 120,
          searchable: true,
          selectlist: [
            {
              value: 1,
              name: "实物",
            },
            {
              value: 2,
              name: "非实物",
            },
            {
              value: 3,
              name: "谢谢参与",
            },
          ],
          formatter: function (row) {
            const base = "display:inline-block;padding:0 8px;height:22px;line-height:20px;border-radius:4px;font-size:12px;border:1px solid;";
            if (row.giftType == 1) {
              return `<span style="${base}color:#67c23a;border-color:#c2e7b0;background:#f0f9eb">实物</span>`;
            } else if (row.giftType == 2) {
              return `<span style="${base}color:#e6a23c;border-color:#f5dab1;background:#fdf6ec">非实物</span>`;
            } else {
              return `<span style="${base}color:#909399;border-color:#d3d4d6;background:#f4f4f5">谢谢参与</span>`;
            }
          },
        },
        {
          title: "昵称",
          key: "nickName",
          align: "center",
          minWidth: 150,
          searchable: true,
          formatter: function (row) {
            return row.fans ? row.fans.nickName : "未知";
          },
        },
        {
          title: "openid",
          key: "openid",
          align: "center",
          searchable: true,
          minWidth: 150,
        },
        {
          title: "手机号",
          key: "phone",
          align: "center",
          searchable: true,
          minWidth: 130,
          formatter: function (row) {
            return row.phone || (row.fans ? row.fans.phone : "") || "";
          },
        },
        // osm_fans POS 会员字段（与导出 23-28 列对齐）
        {
          title: "是否有线下数据",
          key: "isOfflineData",
          align: "center",
          width: 120,
          hideintabel: false,
          formatter: function (row) {
            const v = row.isOfflineData;
            const base = "display:inline-block;padding:0 8px;height:22px;line-height:20px;border-radius:4px;font-size:12px;border:1px solid;";
            if (v === '1' || v === 1) return `<span style="${base}color:#67c23a;border-color:#c2e7b0;background:#f0f9eb">有</span>`;
            if (v === '2' || v === 2) return `<span style="${base}color:#909399;border-color:#d3d4d6;background:#f4f4f5">无</span>`;
            return "";
          },
        },
        {
          title: "线下会员卡号",
          key: "memberCode",
          align: "center",
          minWidth: 130,
        },
        {
          title: "线下会员姓名",
          key: "offlineMemberName",
          align: "center",
          minWidth: 110,
        },
        {
          title: "线下入会日期",
          key: "offlineJoinDate",
          align: "center",
          width: 160,
        },
        {
          title: "线下当前等级",
          key: "offlineLevelName",
          align: "center",
          minWidth: 110,
        },
        {
          title: "线下当前积分",
          key: "offlineCurrentPoint",
          align: "center",
          width: 120,
        },
        {
          title: "门店名称",
          key: "storeName",
          align: "center",
          minWidth: 160,
          searchable: true,
          formatter: function (row) {
            if (row.storeName) return row.storeName;
            return `<span style="color:#f56c6c">无门店</span>`;
          },
        },
        {
          title: "是否有门店",
          key: "hasFansStoreId",
          align: "center",
          width: 110,
          searchable: true,
          hideintabel: true,
          selectlist: [
            { value: "1", name: "有门店" },
            { value: "0", name: "无门店" },
          ],
        },
        {
          title: "是否核销",
          key: "status",
          align: "center",
          width: 110,
          searchable: true,
          selectlist: [
            { value: "1", name: "未核销" },
            { value: "2", name: "已核销" },
          ],
          formatter: function (row) {
            const base = "display:inline-block;padding:0 8px;height:22px;line-height:20px;border-radius:4px;font-size:12px;border:1px solid;";
            if (row.status == 2) return `<span style="${base}color:#67c23a;border-color:#c2e7b0;background:#f0f9eb">已核销</span>`;
            if (row.status == 1) return `<span style="${base}color:#e6a23c;border-color:#f5dab1;background:#fdf6ec">未核销</span>`;
            return row.status || "";
          },
        },
        {
          title: "核销时间",
          key: "receiveTime",
          align: "center",
          width: 170,
          formatter: function (row) {
            if (row.status != 2 || !row.receiveTime) return "";
            return `<span style="color:#909399">${row.receiveTime}</span>`;
          },
        },
        {
          title: "核销二维码",
          key: "qrCode",
          width: 130,
          align: "center",
          searchable: false,
          formatter: (row) => {
            if (row.giftType != 1) return "—";
            if (row.qrCode) {
              return `<img loading="lazy" height="90px" style="display:inline-block;vertical-align:middle;cursor:pointer;" src="data:image/png;base64,${row.qrCode}" title="点击下载" onclick="(function(e){var a=document.createElement('a');a.download='${row.id}.png';a.href=e.src;a.dispatchEvent(new MouseEvent('click'));})(this)" />`;
            }
            return `<span style="color:#bbb">暂无</span>`;
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 200,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled:
                    params.row.giftType == 2 ||
                    params.row.giftType == 3 ||
                    params.row.isSend == 1,
                },
                on: {
                  click: () => {
                    this.$confirm("确定发送到货消息?", "提示", {
                      confirmButtonText: "确定",
                      cancelButtonText: "取消",
                      type: "warning",
                    })
                      .then(() => {
                        if (params.row.isSend == 1) return;
                        this.sendArrivalMsg({
                          recordIdList: [params.row.id],
                          type: 2,
                        });
                      })
                      .catch(() => {});
                  },
                },
              },
              "发送到货消息"
            );
            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled: params.row.status == 2 || params.row.giftType != 1,
                },
                on: {
                  click: () => {
                    this.$refs.writeOffRef.openDialog({ id: params.row.id });
                  },
                },
              },
              "核销"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled: params.row.isFillInAddress == 1 ? false : true,
                },
                on: {
                  click: () => {
                    if (params.row.receivingMessage) {
                      this.$refs.viewAddressRef.openDialog(
                        params.row.receivingMessage
                      );
                    } else {
                      this.$message.warning("暂无地址信息!");
                    }
                  },
                },
              },
              "查看地址"
            );
            btns = [btn1, btn2, btn3];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {
    this.init();
  },
  methods: {
    init() {
      this.activityId = this.$route.params.id;
      if (this.activityId !== "s") {
        this.pageOpitons.activityId = this.activityId;
        this.pageOpitons.type = 1;
      }
    },
    //分页获取奖品列表（PHP 替代 Java，phone 过滤生效 + qrCode 一次返回）
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      mrzzapi.awardedRecord
        .selectPageList(this.pageOpitons)
        .then((res) => {
          this.$store.commit("user/SET_TABLELOADING", false);
          if (res && res.code === 1) {
            this.datas = (res.data && res.data.list) || [];
            this.total = (res.data && res.data.total) || 0;
          } else {
            this.$message.error((res && res.msg) || "获取列表失败");
          }
        })
        .catch((e) => {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.$message.error("获取列表失败");
        });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.activityId = this.activityId;
        this.pageOpitons.type = 1;
        this.getDatas();
      }
    },
    // 发送到货消息
    sendArrivalMsg(obj) {
      subapi._w.giftManage.sendArrivalMsg(obj).then((res) => {
        if (res.err === 0) {
          if (res.data) {
            this.$message.success("发送成功!");
            this.getDatas();
          } else {
            this.$message.error("用户拒绝接收消息,发送失败!");
          }
        }
      });
    },
    openRepairDialog() {
      if (!this.activityId || this.activityId === "s") {
        this.$message.warning("活动 id 为空，无法修复");
        return;
      }
      this.repairVisible = true;
      this.repairData = null;
      this.repairLoading = true;
      mrzzapi.awardedRecord
        .storeRepairPreview({ activityId: this.activityId })
        .then((res) => {
          this.repairLoading = false;
          if (res && res.code === 1) {
            this.repairData = res.data || { totalEmpty: 0, plan: [], stats: { fans: 0, pos: 0, fallback: 0, noPhone: 0 } };
          } else {
            this.$message.error((res && res.msg) || "预览失败");
          }
        })
        .catch(() => {
          this.repairLoading = false;
          this.$message.error("预览失败");
        });
    },
    confirmRepairExecute() {
      if (!this.repairData || this.repairData.totalEmpty === 0) return;
      this.$confirm(
        `确认修复 ${this.repairData.totalEmpty} 条无门店记录？此操作将更新 awarded_record 与 osm_fans 的门店字段。`,
        "二次确认",
        {
          confirmButtonText: "执行",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(() => {
          this.repairExecuting = true;
          mrzzapi.awardedRecord
            .storeRepairExecute({ activityId: this.activityId })
            .then((res) => {
              this.repairExecuting = false;
              if (res && res.code === 1) {
                const d = res.data || {};
                this.$message.success(
                  `修复完成：awarded_record 更新 ${d.updatedRecords || 0} 条，osm_fans 更新 ${d.updatedFans || 0} 条`
                );
                this.repairVisible = false;
                this.getDatas();
              } else {
                this.$message.error((res && res.msg) || "修复失败");
              }
            })
            .catch(() => {
              this.repairExecuting = false;
              this.$message.error("修复失败");
            });
        })
        .catch(() => {});
    },
    resetRepair() {
      this.repairData = null;
      this.repairLoading = false;
      this.repairExecuting = false;
    },
    onExport() {
      let obj = {
        activityId: this.pageOpitons.activityId,
        type: 1,
        giftType: this.pageOpitons.giftType,
        nickName: this.pageOpitons.nickName,
        storeName: this.pageOpitons.storeName,
        openid: this.pageOpitons.openid,
        phone: this.pageOpitons.phone,
        status: this.pageOpitons.status,
        hasFansStoreId: this.pageOpitons.hasFansStoreId,

      };
      this.exportData(
        this,
        "activityManage",
        "exportAwarded",
        obj,
        "中奖记录"
      );
    },
    exportData,
  },
};
</script>
<style lang="scss" scoped>
.roleManage_main {
  padding: 14px 14px 0;
}
</style>
