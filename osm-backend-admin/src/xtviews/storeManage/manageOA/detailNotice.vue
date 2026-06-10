<template>
  <div class="goods_main">
    <div class="title">流程详情</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">返回流程列表</el-button>
      </div>
      <el-row>
        <el-col :span="24">
          <div style="font-size: 24px;font-weight: 600;margin-bottom: 20px;">流程状态</div>
        </el-col>
        <el-col :span="24">
          <el-button disabled v-if="form.oaStatus == '2' || form.oaStatus == '3' || form.oaStatus == '6'" type="primary">
            {{ form.oaStatus == '2' ? "待代理商审核" : "" }}
            {{ form.oaStatus == '3' ? "待品牌审核" : "" }}
            {{ form.oaStatus == '6' ? "待渠道管理员审核" : "" }}
          </el-button>
          <el-button disabled v-if="form.oaStatus == '4'" type="success">审核通过</el-button>
          <el-button disabled v-if="form.oaStatus == '7'" type="warning">审核未通过</el-button>
          <el-button disabled v-if="form.oaStatus == '5'" type="danger">退回申请人</el-button>
        </el-col>
        <el-col :span="24">
          <div style="margin-bottom: 40px;"></div>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-descriptions class="margin-top" title="流程预览" :column="2" border>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-s-order"></i>
                流程名称：
              </template>
              {{ form.name}}
            </el-descriptions-item>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-postcard"></i>
                流程编号：
              </template>
              {{ form.oaCode}}
            </el-descriptions-item>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-user"></i>
                发起人：
              </template>
              {{form.sortLayer}}-{{ form.sortName}}-{{ form.userroleCode}}-{{ form.userroleName}}-{{ form.phone}}
            </el-descriptions-item>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-user"></i>
                当前待处理人：
              </template>
              {{form.handleSortLayer}}-{{ form.handleSortName}}-{{ form.handleUserroleCode}}-{{ form.handleUserroleName}}-{{ form.handlePhone}}
            </el-descriptions-item>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-user"></i>
                当前节点：
              </template>
              {{ form.node}}
            </el-descriptions-item>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-user"></i>
                总节点：
              </template>
              {{ form.nodeNum}}
            </el-descriptions-item>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-user"></i>
                发起时间：
              </template>
              {{  formatDateTime(form.createAt) }}
            </el-descriptions-item>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-user"></i>
                更新时间:
              </template>
              {{  formatDateTime(form.updateAt) }}
            </el-descriptions-item>
          </el-descriptions>

        </el-col>
        <el-col :span="24">
          <div style="margin-bottom: 40px;"></div>
        </el-col>
      </el-row>
      <el-row v-if="form.type == '4'">
        <el-col :span="24">
          <el-descriptions class="margin-top" title="申请详情" :column="2" border>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-s-order"></i>
                组织架构名称:
              </template>
              {{ form.storeSort.sortName}}
            </el-descriptions-item>
            <el-descriptions-item>
              <template slot="label">
                <i class="el-icon-postcard"></i>
                组织架构层级
              </template>
              {{ sortPickList[form.storeSort.type].name}}
            </el-descriptions-item>
          </el-descriptions>
        </el-col>
        <el-col :span="24">
          <div style="margin-bottom: 40px;"></div>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-descriptions class="margin-top" title="审批链路" :column="4" border>
            <template slot="extra" v-if="form.oaStatus == '2' || form.oaStatus == '3' || form.oaStatus == '6'">
              <!-- <el-button type="primary" size="small">审批</el-button> -->
            </template>
          </el-descriptions>
          <div v-for="(item, index) in form.maOaLogList" :key="index">
            <el-descriptions size="medium" class="margin-top" :column="5" border>
              <el-descriptions-item class="descriptions-item" v-if="item.phone == 'system'">
                <template slot="label">
                  <i class="el-icon-s-order"></i>
                  操作人：
                </template>
              {{ item.phone}}
              </el-descriptions-item>
              <el-descriptions-item class="descriptions-item" v-else>
                <template slot="label">
                  <i class="el-icon-s-order"></i>
                  操作人：
                </template>
                {{ item.sortLayer}}-{{ item.sortName}}-{{ item.userroleCode}}-{{ item.userroleName}}-{{ item.phone}}
              </el-descriptions-item>
              <el-descriptions-item class="descriptions-item">

                <template slot="label">
                  <i class="el-icon-postcard"></i>
                  节点：
                </template>
                {{ item.node}}
              </el-descriptions-item>
              <el-descriptions-item class="descriptions-item">

                <template slot="label">
                  <i class="el-icon-user"></i>
                  操作时间
                </template>
                {{ formatDateTime(item.createAt) }}
              </el-descriptions-item>
              <el-descriptions-item class="descriptions-item">

                <template slot="label">
                  <i class="el-icon-user"></i>
                  流程名称：
                </template>
                {{ item.remark}}
              </el-descriptions-item>
              <el-descriptions-item class="descriptions-item">

                <template slot="label">
                  <i class="el-icon-user"></i>
                  操作结果：
                </template>
                {{ 
                item.result == '1' ? '通过' : 
                item.result == '2' ? '不通过' :
                item.result == '3' ? '待操作' :
                item.result == '5' ? '自动跳过' :
                item.result == '4' ? '退回' : '退回'
              }}
              </el-descriptions-item>

            </el-descriptions>
            <el-col :span="24">
              <div style="margin-bottom: 40px;"></div>
            </el-col>
          </div>
        </el-col>
      </el-row>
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
      form: {},
      loading: false,
      isFooter: false,
      boxLoading: false,
      typeTextList: {
        1: "门店人员新增",
        2: "代理商人员新增",
        3: "门店新增",
        4: "组织架构新增",
        5: "品牌职能人员新增",
      },
      sortPickList: [
        { id: '1', name: '总部' },
        { id: '2', name: '品牌' },
        { id: '3', name: '渠道' },
        { id: '10', name: '战区/销售部' },
        { id: '4', name: '大区' },
        { id: '5', name: '省份' },
        { id: '6', name: '城市组/代理商' },
        { id: '7', name: '城市' },
        { id: '8', name: '门店组/代理商销售部' },
        { id: '11', name: '总店' },
        { id: '12', name: '分店组' },
        { id: '9', name: '门店/专柜/分店' },
      ],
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
      console.log(this.actParams);
      if (this.actParams.id !== "s") {
        this.form.id = this.actParams.id;
        this.getMaOaDetails();
      }
    },

    // 获取流程详情
    getMaOaDetails() {
      this.boxLoading = true;
      subapi._w.storeManage.getMaOaDetails({ id: this.form.id }).then((res) => {
        if (res.err === 0) {
          let rs = res.data;
          console.log(rs);
          this.form = rs;
          this.form.name =
            this.typeTextList[rs.type] +
            "-" +
            rs.phone +
            "-" +
            formatDateTime(rs.createAt);
          this.boxLoading = false;
        }
      });
    },
    closeForm() {
      this.$emit("closeForm", true);
    },
    formatDateTime,
  },
  components: {},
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
    .descriptions-item {
      width: 200px; /* 或者你想要的任何宽度 */
    }
  }
}
</style>
  