<template>
  <div class="goods_main">
    <div class="title">门店活动配置</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消编辑，点此返回</el-button>
      </div>
      <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
        <el-row>
          <el-col :span="13">
            <el-form-item label="活动名称" required>
              <el-input size="small" v-model="form.title" class="form_input" placeholder="请输入活动名称" @chaneg="changeTitle()">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="活动类型" prop="type" required>
              <el-radio-group v-model="form.type">
                <el-radio :label="1">消费者扫码领取礼品</el-radio>
                <el-radio :label="2">消费者扫码去抽奖</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="是否为长期活动" prop="isLongTerm" required>
              <el-radio-group v-model="form.isLongTerm">
                <el-radio :label="1">是</el-radio>
                <el-radio :label="2">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="13" v-if="form.isLongTerm == 2">
            <el-form-item label="活动开始 - 结束时间" prop="activityRange" required>
              <el-date-picker v-model="form.activityRange" @change="changeTimeRange($event)" type="datetimerange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="设置可见层级范围" prop="isApplicableLevel" required>
              <el-radio-group v-model="form.isApplicableLevel">
                <el-radio :label="1">部分</el-radio>
                <el-radio :label="2">全部</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="请选择组织架构层级" required v-if="form.isApplicableLevel == 1">
              <el-select :multiple-limit=1 multiple @change="selectSortLayer($event)" size="small" class="w100" clearable v-model="form.canParticipateLevelList" placeholder="请选择组织架构层级">
                <el-option v-for="ele in sortPickList" :key="ele.id" :label="ele.name" :value="ele.id">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="设置可见部门" prop="isApplicableDepartment" v-if="form.isApplicableLevel == 1 && form.canParticipateLevelList.length > 0" required>
              <el-radio-group v-model="form.isApplicableDepartment">
                <el-radio :label="1">部分</el-radio>
                <el-radio :label="2">全部</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="请选择部门" required v-if="form.isApplicableDepartment == 1 && form.isApplicableLevel == 1 && form.canParticipateLevelList.length > 0">
              <el-select multiple size="small" class="w100" clearable v-model="form.canParticipateDepartmentList" placeholder="请选择部门">
                <el-option v-for="ele in currentSelectList" :key="ele.id" :label="ele.name" :value="ele.id">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="设置可见角色（部分角色暂未支持）" prop="isApplicableRole"
              v-if="form.isApplicableLevel == 1 && form.isApplicableDepartment == 1 && form.canParticipateLevelList.length > 0 && form.canParticipateDepartmentList.length > 0"
              @change="selectiApplicableRole($event)" required>
              <el-radio-group v-model="form.isApplicableRole">
                <el-radio disabled :label="1">部分</el-radio>
                <el-radio :label="2">全部</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <!-- 先不做了，因为需要查询当前及以下全部角色 -->
          <!-- <el-col :span="13">
            <el-form-item label="请选择角色" required
              v-if="form.isApplicableRole == 1 && form.isApplicableLevel == 1 && form.isApplicableDepartment == 1 && form.canParticipateLevelList.length > 0 && form.canParticipateDepartmentList.length > 0">
              <el-cascader
                :options="options"
                :props="props"
                clearable></el-cascader>
            </el-form-item>
          </el-col> -->

          <el-col :span="13">
            <el-form-item label="消费者可参与范围类型" prop="customerType" required>
              <el-radio-group v-model="form.customerType">
                <el-radio :label="1">全部消费者</el-radio>
                <el-radio :label="2">百货会员</el-radio>
                <el-radio :label="3">小程序注册粉丝</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="消费者加入时间限制" prop="timeLimitType" v-if="form.customerType != 1" required>
              <el-radio-group v-model="form.timeLimitType">
                <el-radio :label="1">不限制时间</el-radio>
                <el-radio :label="2">绝对时间内</el-radio>
                <el-radio :label="3">相对时间内</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="13" v-if="form.customerType != 1 && form.timeLimitType == 2" required>
            <el-form-item label="最早 - 最晚时间" required>
              <el-date-picker v-model="form.timeLimitTimeRange" @change="changeTimeLimitTimeRange($event)" type="datetimerange" range-separator="至" start-placeholder="最早日期" end-placeholder="最晚日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="相对时间" prop="timeLimitDay" v-if="form.customerType != 1 && form.timeLimitType == 3">
              <el-input size="small" v-model="form.timeLimitDay" class="form_input" placeholder="请输入相对时间限制" type="number">
                <template slot="append">天内（例如1天内就是今天，2天内就是今天和昨天）</template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="关联礼品" v-if="form.type == 1" required>
              <el-select filterable multiple size="small" class="w100" clearable v-model="form.customerGetList" placeholder="请选择关联礼品">
                <el-option v-for="ele in prizeList" :key="ele.id" :label="ele.name" :value="ele.id">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="关联抽奖活动" required v-if="form.type == 2">
              <el-select filterable :multiple-limit=1 multiple size="small" class="w100" clearable v-model="form.activityId" placeholder="请选择关联抽奖活动">
                <el-option v-for="ele in activitySelectList" :key="ele.id" :label="ele.name" :value="ele.id">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="活动规则" prop="rule" required>
              <template>
                <x-editor editorClass="multimediaRichText" v-model="form.rule" :isClear="isClear"></x-editor>
              </template>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="备注" prop="remark">
              <el-input type="textarea" :rows="2" size="small" v-model="form.remark" class="form_input" placeholder="请输入备注">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="footer">
          <el-button type="success" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">
            {{ loading ? "提交中 ..." : "确 认 保 存" }}
          </el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import xEditor from "@/xtcomponents/xtComps/xEditor";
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
      action: "",
      form: {
        id: "", // 活动id
        title: "", // 活动名称
        activityRange: [], // 活动开始 - 结束时间
        startTime: "", // 活动开始时间
        endTime: "", // 活动结束时间
        remark: "", // 备注
        type: 1, // 活动类型
        isLongTerm: 1, // 是否为长期活动
        currentLayer: 0, // 当前层级
        isApplicableLevel: 2, // 是否为设置可见层级范围
        canParticipateLevelList: [], // 可参与层级列表
        isApplicableDepartment: 2, // 是否为设置可见部门
        canParticipateDepartmentList: [], // 可参与部门列表
        isApplicableRole: 2, // 是否为设置可见角色
        canParticipateRoleList: [], // 可参与角色列表
        customerType: 1, // 消费者可参与范围类型
        timeLimitType: 1, // 消费者加入时间限制
        timeLimitStartTime: "", // 消费者加入时间限制开始时间
        timeLimitEndTime: "", // 消费者加入时间限制结束时间
        rule: "", // 活动规则
        customerGetList: [], // 关联礼品
        activityId: [], // 活动id
      },
      isClear: false,
      loading: false,
      boxLoading: false,
      sortPickList: [
        { id: 1, name: "总部" },
        { id: 2, name: "品牌" },
        { id: 3, name: "渠道" },
        { id: 10, name: "战区/销售部" },
        { id: 4, name: "大区" },
        { id: 5, name: "省份" },
        { id: 6, name: "城市组/代理商" },
        { id: 7, name: "城市" },
        { id: 8, name: "门店组/代理商销售部" },
        { id: 11, name: "总店" },
        { id: 12, name: "分店组" },
        { id: 9, name: "门店/专柜/分店" },
      ], //层级列表
      UserRole: [], //角色列表
      currentSelectList: [], //当前选择的部门列表
      prizeList: [], //奖品列表
      props: { multiple: true },
      activitySelectList: [], //活动选择列表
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
        this.form.id = this.actParams.id;
        this.getStoreActivityDetail();
      }
      this.action = this.$baseUrl + "core/sys/upload";
      this.getPrizeSelectList();
      this.getActivitySelectList();
    },

    changeTitle() {
      this.isClear = true;
    },
    // 获取抽奖活动选择列表
    // getActivitySelectList
    getActivitySelectList() {
      subapi._w.storeManage.getActivitySelectList({}).then((res) => {
        if (res.err === 0) {
          console.log(res);
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              name: ele.name,
              id: ele.id,
            });
          });
          this.activitySelectList = arr;
        }
      });
    },

    getStoreActivityDetail() {
      subapi._w.storeManage
        .getStoreActivityDetail({ id: this.form.id })
        .then((res) => {
          if (res.err === 0) {
            let rs = res.data;
            this.form.id = rs.id; // 活动id
            this.form.title = rs.title; // 活动名称
            this.form.type = parseInt(rs.type); // 活动类型
            this.form.isLongTerm = parseInt(rs.isLongTerm); // 是否为长期活动
            if (this.form.isLongTerm == 2) {
              this.form.activityRange = [rs.startTime, rs.endTime]; // 活动开始时间
            }
            this.form.remark = rs.remark; // 备注
            this.form.isApplicableLevel = parseInt(rs.isApplicableLevel); // 是否为设置可见层级范围
            if (this.form.isApplicableLevel == 1) {
              // 先把数组里面的字符串转为数字
              let arr = rs.canParticipateLevelList.split(",");
              let newArr = [];
              arr.forEach((ele) => {
                newArr.push(parseInt(ele));
              });
              this.form.canParticipateLevelList = newArr; // 可参与层级列表
            }
            this.form.isApplicableDepartment = parseInt(
              rs.isApplicableDepartment
            ); // 是否为设置可见部门
            if (this.form.isApplicableDepartment == 1) {
              this.form.canParticipateDepartmentList =
                rs.canParticipateDepartmentList.split(","); // 可参与部门列表
            }
            this.form.isApplicableRole = parseInt(rs.isApplicableRole); // 是否为设置可见角色
            if (this.form.isApplicableRole == 1) {
              this.form.canParticipateRoleList =
                rs.canParticipateRoleList.split(","); // 可参与角色列表
            }
            this.form.customerType = parseInt(rs.customerType); // 消费者可参与范围类型
            this.form.timeLimitType = parseInt(rs.timeLimitType); // 消费者加入时间限制
            if (this.form.timeLimitType == 2) {
              this.form.timeLimitTimeRange = [
                rs.timeLimitStartTime,
                rs.timeLimitEndTime,
              ]; // 消费者加入时间限制开始时间
            }
            if (this.form.timeLimitType == 3) {
              this.form.timeLimitDay = parseInt(rs.timeLimitDay); // 相对时间
            }
            this.form.rule = rs.rule; //
            if (this.form.type == 2) {
              this.form.activityId = rs.activityId.split(","); // 活动id
            }
            if (this.form.type == 1) {
              this.form.customerGetList = rs.customerGetList.split(","); // 关联礼品
            }

            // 获取当前层级
            let type = this.form.canParticipateLevelList[0];
            this.form.currentLayer = type;
            if (type == 9) {
              this.getStoreSelectList();
            } else {
              this.getStoreSortSelectList();
            }
            this.getRoleSortSelectList();
          }
        });
    },

    //获取奖品信息
    getPrizeSelectList() {
      let giftType = "1";
      subapi._w.giftManage.getmyGiftSelectList({ giftType }).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              name: ele.name,
              id: ele.id,
            });
          });
          this.prizeList = arr;
        }
      });
    },

    // 改变活动时间范围
    changeTimeRange(e) {
      this.form.startTime = formatDateTime(e[0]);
      // 结束时间将 00:00:00 变更为23:59:59
      this.form.endTime = formatDateTime(e[1]).split(" ")[0] + " 23:59:59";
    },

    // 改变消费者加入时间限制
    changeTimeLimitTimeRange(e) {
      this.form.timeLimitStartTime = formatDateTime(e[0]);
      // 结束时间将 00:00:00 变更为23:59:59
      this.form.timeLimitEndTime =
        formatDateTime(e[1]).split(" ")[0] + " 23:59:59";
    },

    // 变更层级
    selectSortLayer(e) {
      // 如果e和当前选择的层级相同，则不做任何操作
      if (e[0] == this.form.currentLayer) {
        console.log("相同");
        return;
      } else {
        this.form.canParticipateDepartmentList = [];
        this.form.canParticipateRoleList = [];
        this.form.currentLayer = e[0];
      }
      let type = this.form.canParticipateLevelList[0];
      if (type == 9) {
        this.getStoreSelectList();
      } else {
        this.getStoreSortSelectList();
      }
      this.getRoleSortSelectList();
    },

    //获取门店列表
    getStoreSelectList() {
      subapi._w.storeManage.getStoreSelectList({}).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          let arr = [];
          rs.forEach((ele) => {
            arr.push({
              name: ele.name,
              id: ele.id,
            });
          });
          this.currentSelectList = arr;
        }
      });
    },

    //获取组织架构列表
    getStoreSortSelectList() {
      let type = this.form.canParticipateLevelList[0];
      subapi._w.storeManage.getStoreSortSelectList({ type }).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          let arr = [];
          rs.forEach((ele) => {
            arr.push({
              name: ele.sortName,
              id: ele.id,
            });
          });
          this.currentSelectList = arr;
        }
      });
    },

    //获取角色列表
    getRoleSortSelectList() {
      let dataValue = this.form.canParticipateLevelList[0];
      subapi._w.storeManage.getRoleSortSelectList({ dataValue }).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          let arr = [];
          rs.forEach((ele) => {
            arr.push({
              name: ele.roleName,
              id: ele.roleCode,
            });
          });
          this.UserRole = arr;
        }
      });
    },

    // 变更角色范围选择
    selectiApplicableRole(e) {
      if (e == 1) {
        this.getRoleSortSelectList();
      }
    },

    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          // 检查title
          if (this.form.title == "") {
            this.$message.error("请输入活动名称");
            return;
          }
          console.log(this.form.startTime);
            console.log(this.form.endTime);
          // 检查开始时间和结束时间 当为非长期活动时
          if (this.form.isLongTerm == 2) {
 
            if(this.form.startTime != "" && this.form.startTime != ""){
              this.$message.error("请选择开始结束时间1");
            }
          }
          // 检查可参与层级列表
          if (this.form.isApplicableLevel == 1) {
            if (this.form.canParticipateLevelList.length == 0) {
              this.$message.error("请选择组织架构层级");
              return;
            }
          }
          // 检查可参与部门列表
          if (this.form.isApplicableDepartment == 1) {
            if (this.form.canParticipateDepartmentList.length == 0) {
              this.$message.error("请选择部门");
              return;
            }
          }
          // 检查可参与角色列表
          if (this.form.isApplicableRole == 1) {
            if (this.form.canParticipateRoleList.length == 0) {
              this.$message.error("请选择角色");
              return;
            }
          }
          // 检查消费者加入时间限制
          if (this.form.customerType != 1) {
            if (this.form.timeLimitType == 2) {
              if (
                this.form.timeLimitStartTime != "" && this.form.timeLimitEndTime != ""
              ) {
                this.$message.error("请选择最早时间和最晚时间");
                return;
              }
            }
            if (this.form.timeLimitType == 3) {
              if (!this.form.timeLimitDay) {
                this.$message.error("请输入相对时间");
                return;
              }
            }
          }
          // 检查关联礼品
          if (this.form.type == 1 && this.form.customerGetList.length == 0) {
            this.$message.error("请选择关联礼品");
            return;
          }
          // 检查关联抽奖活动
          if (this.form.type == 2 && !this.form.activityId) {
            this.$message.error("请选择关联抽奖活动");
            return;
          }

          let obj = {};
          obj.id = this.form.id; // 活动id
          obj.title = this.form.title; // 活动名称
          obj.type = this.form.type; // 活动类型
          obj.isLongTerm = this.form.isLongTerm; // 是否为长期活动
          if (this.form.isLongTerm == 2) {
            obj.startTime = this.form.startTime; // 活动开始时间
            obj.endTime = this.form.endTime; // 活动结束时间
          }
          obj.remark = this.form.remark; // 备注
          obj.isApplicableLevel = this.form.isApplicableLevel; // 是否为设置可见层级范围
          if (this.form.isApplicableLevel == 1) {
            obj.canParticipateLevelList =
              this.form.canParticipateLevelList.join(","); // 可参与层级列表
          }
          obj.isApplicableDepartment = this.form.isApplicableDepartment; // 是否为设置可见部门
          if (this.form.isApplicableDepartment == 1) {
            obj.canParticipateDepartmentList =
              this.form.canParticipateDepartmentList.join(","); // 可参与部门列表
          }
          obj.isApplicableRole = this.form.isApplicableRole; // 是否为设置可见角色
          if (this.form.isApplicableRole == 1) {
            obj.canParticipateRoleList =
              this.form.canParticipateRoleList.join(","); // 可参与角色列表
          }
          obj.customerType = this.form.customerType; // 消费者可参与范围类型
          obj.timeLimitType = this.form.timeLimitType; // 消费者加入时间限制
          if (this.form.timeLimitType == 2) {
            obj.timeLimitStartTime = this.form.timeLimitStartTime; // 消费者加入时间限制开始时间
            obj.timeLimitEndTime = this.form.timeLimitEndTime; // 消费者加入时间限制结束时间
          }
          if (this.form.timeLimitType == 3) {
            obj.timeLimitDay = this.form.timeLimitDay; // 相对时间
          }
          obj.rule = this.form.rule; // 活动规则
          if (this.form.type == 2) {
            obj.activityId = this.form.activityId.join(","); // 活动id
          }
          if (this.form.type == 1) {
            obj.customerGetList = this.form.customerGetList.join(","); // 关联礼品
          }

          console.log(obj);
          this.loading = true;

          subapi._w.storeManage.addOrUpStoreActivity(obj).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.$emit("closeForm", true);
            } else {
              this.$message.error(res.msg);
            }
            this.loading = false;
          });
        } else {
          this.loading = false;
          this.$message.error("请填写必填项!");
        }
      });
    },

    closeForm() {
      this.$emit("closeForm", true);
    },
  },
  components: {
    formatDateTime,
    xEditor,
  },
};
</script>
  
<style scoped lang="scss">
.goods_main {
  padding: 0 28px;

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
    height: calc(100vh - 130px);
    position: relative;

    .form_input {
      width: 80%;
    }

    .head {
      text-align: left;
      padding-right: 30px;
      margin-top: 20px;
      width: 100%;
      height: 80px;
      line-height: 64px;
      border-top: 1px solid #dcdfe6;
    }

    .footer {
      text-align: right;
      padding-right: 30px;
      margin-top: 20px;
      width: 100%;
      height: 80px;
      line-height: 64px;
      border-top: 1px solid #dcdfe6;
    }
  }
}
</style>
  