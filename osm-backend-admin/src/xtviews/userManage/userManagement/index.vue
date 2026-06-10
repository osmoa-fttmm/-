/**
  小程序用户管理
 */
<template>
  <div class="userManage_main">
    <div class="title">小程序用户管理</div>
    <xt-table-page
      ref="tableRef"
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="小程序用户列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      exportUrl="userManage.exportStatistics,用户信息"
      @on-change="getData"
      @selectChange="selectChange"
    >
      <template slot="tableHeaderRight">
        <el-select
          class="approveBox"
          size="mini"
          style="width: 110px; margin-right: 5px"
          clearable
          v-model="queryType"
          @change="userTypeChange"
          placeholder="用户类型"
        >
          <el-option
            v-for="ele in userType"
            :key="ele.value"
            :label="ele.label"
            :value="ele.value"
          >
          </el-option>
        </el-select>
        <el-select
          class="approveBox"
          size="mini"
          style="width: 110px; margin-right: 5px"
          clearable
          v-model="accountStatus"
          @change="accountChange"
          placeholder="状态"
        >
          <el-option
            v-for="ele in accountOptions"
            :key="ele.value"
            :label="ele.label"
            :value="ele.value"
          >
          </el-option>
        </el-select>
        <el-button size="mini" type="primary" @click="goSkinType"
          >皮肤类型管理</el-button
        >
        <el-button size="mini" type="primary" @click="batchChangeStore"
          >是否可更改门店</el-button
        >
        <el-button size="mini" type="primary" @click="batchLableTag"
          >批量打标签</el-button
        >
        <el-button size="mini" type="primary" @click="batchEnabling"
          >批量封禁</el-button
        >
        <el-button :loading="syncLoading" size="mini" type="primary" @click="syncWechatData"
          >同步最新企微用户信息</el-button
        >
      </template>
    </xt-table-page>
    <!-- 头衔弹窗 -->
    <XtTitleTag ref="titleTagRef" @updataTable="getDatas" />
    <!-- 用户详情 -->
    <UsDetail ref="usDetailRef" />
    <!-- 企微资料 -->
    <WeChatDetail ref="weChatRef" />
    <!-- refs ISSUE-XXX 手机号变更弹窗 -->
    <PhoneChangeDialog ref="phoneChangeRef" @refresh="getDatas" />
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
          请确认是否给予 / 删除 / 调整用户积分</span
        >
      </div>
      <el-form
        ref="supriseEggRef"
        label-position="top"
        label-width="110px"
        :model="ColoredEggs"
        :rules="integralRules"
      >
        <p class="text-muted" style="margin-bottom: 10px">
          用户当前的积分为:
          <span class="text-danger">{{ userData.integral }}</span>
        </p>
        <el-form-item label="请选择给予 / 删除 / 调整" prop="type">
          <el-radio-group v-model="ColoredEggs.type">
            <el-radio :label="1">给予</el-radio>
            <el-radio :label="2">删除</el-radio>
            <el-radio :label="3">调整</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="给予 / 删除 / 调整用户珍珠币的数量" prop="remark">
          <el-input
            v-model.number="ColoredEggs.score"
            size="small"
            placeholder="请输入"
          ></el-input>
        </el-form-item>
        <el-form-item label="操作备注" prop="remark">
          <el-input
            v-model="ColoredEggs.remark"
            size="small"
            placeholder="请输入"
          ></el-input>
        </el-form-item>
        <p class="text-muted">
          请认真确认, 给予 / 删除 / 调整珍珠币的用户昵称为:
          <span class="text-danger">{{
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
    <!-- 打标签 -->
    <el-dialog
      :visible.sync="makeTagDialog"
      width="500px"
      title="请选择所要打的标签"
    >
      <el-form
        ref="tagFormRef"
        label-position="top"
        label-width="110px"
        :model="tagForm"
        :rules="rules"
      >
        <el-form-item label="标签" prop="labelIdList">
          <el-select
            size="small"
            clearable
            multiple
            style="width: 100%"
            v-model="tagForm.labelIdList"
            placeholder="请选择标签"
          >
            <el-option
              v-for="ele in tagList"
              :key="ele.value"
              :label="ele.label"
              :value="ele.value"
            >
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="makeTagDialog = false">取 消</el-button>
        <el-button
          size="mini"
          type="primary"
          @click="submitMakeTag"
          :loading="btnLoading"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <!-- 更换门店 -->
    <el-dialog
      :visible.sync="changeStoreDialog"
      width="500px"
      title="更换门店"
      @close="clearStoreForm"
    >
      <el-form
        ref="storeFormRef"
        label-position="top"
        label-width="110px"
        :model="storeForm"
        :rules="storeRules"
      >
        <el-form-item label="选择门店" prop="storeId">
          <!-- <el-select
            size="small"
            style="width: 100%"
            v-model="storeForm.storeId"
            filterable
            clearable
            :filter-method="storeFilter"
            placeholder="请选择门店"
          >
            <el-option
              v-for="ele in storeList"
              :key="ele.id"
              :label="ele.name"
              :value="ele.id"
            >
            </el-option>
          </el-select> -->
          <el-select
            size="small"
            style="width: 100%"
            v-model="storeForm.storeId"
            filterable
            clearable
            remote
            reserve-keyword
            :remote-method="remoteMethod"
            :loading="selectLoading"
            placeholder="请输入门店关键字"
          >
            <el-option
              v-for="ele in storeList"
              :key="ele.id"
              :label="ele.name"
              :value="ele.id"
            >
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="changeStoreDialog = false"
          >取 消</el-button
        >
        <el-button
          size="mini"
          type="primary"
          @click="submitStoreForm"
          :loading="btnLoading"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <!-- 更新角色 -->
    <el-dialog :visible.sync="roleDialog" width="500px" title="角色圈人">
      <el-form
        ref="roleFormRef"
        label-position="top"
        label-width="110px"
        :model="roleForm"
        :rules="roleRules"
      >
        <el-form-item label="选择角色" prop="shoppingGuide">
          <el-select
            size="small"
            style="width: 100%"
            v-model="roleForm.shoppingGuide"
            clearable
            placeholder="请选择一种角色"
          >
            <el-option
              v-for="ele in RoleRange"
              :key="ele.id"
              :label="ele.name"
              :value="ele.id"
            >
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="roleDialog = false">取 消</el-button>
        <el-button
          size="mini"
          type="primary"
          @click="submitRoleForm"
          :loading="btnLoading"
          >确 定</el-button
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
//用户详情
import UsDetail from "./userDetail.vue";
import WeChatDetail from "./weChatDetail.vue";
// refs ISSUE-XXX 手机号变更弹窗
import PhoneChangeDialog from "./phoneChangeDialog.vue";
import { formatDateTime, openPage } from "@/utils/utils.js";
import { UserRole, RoleRange } from "@/utils/formatterConfig";
export default {
  name: "userManage_appletsUser",
  components: { XtTablePage, XtTitleTag, UsDetail, WeChatDetail, PhoneChangeDialog },
  data() {
    return {
      total: 0,
      timer:null,
      RoleRange,
      datas: [],
      syncLoading:true,
      selectLoading: false,
      routeData: { name: "userManage_userManagement_index" },
      selectDatas: [],
      rfmTagList: [],
      isResetPage: false,
      contributeDetailDialog: false, //投稿详情弹窗
      makeTagDialog: false, //打标签弹窗
      changeStoreDialog: false, //换门店弹窗
      roleDialog: false,
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      queryType: "",
      accountOptions: [
        {
          value: 1,
          label: "正常",
        },
        {
          value: 2,
          label: "封禁中",
        },
      ],
      userType: [
        {
          value: 1,
          label: "全部",
        },
        {
          value: 2,
          label: "注册用户",
        },
        {
          value: 3,
          label: "游客",
        },
      ],
      btnLoading: false,
      supriseEggDialog: false, //积分变动
      userData: {}, //用户数据
      ColoredEggs: {
        score: "",
        type: "",
      },
      tagForm: {
        labelIdList: [],
        openidList: [],
      },
      roleForm: {},
      storeForm: {
        storeId: "",
      },
      storeOptions: [], //门店总数据
      storeList: [], //门店展示数据
      rules: {
        labelIdList: [{ required: true, message: "请选择要打的标签" }],
      },
      storeRules: {
        storeId: [{ required: true, message: "请选择门店" }],
      },
      roleRules: {
        shoppingGuide: [{ required: true, message: "请选择角色" }],
      },
      tagList: [], //标签列表
      tagLists: [], //标签列表
      accountStatus: "", //账号状态
      selectedList: [],
      openidList: [], //批量时
      idList: [], //门店开关id集合
      integralRules: {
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
        { title: "", key: "selection", align: "center" },
        {
          title: "用户昵称",
          key: "nickName",
          align: "center",
          minWidth: 150,
          searchable: true,
          //   link: true,
          formatter: function (row) {
            return row.nickName && row.nickName != "null"
              ? decodeURIComponent(row.nickName)
              : "游客";
          },
        },
        {
          title: "状态",
          key: "accountStatus",
          align: "center",
          width: 120,
          searchable: false,
          formatter: function (row) {
            if (row.accountStatus == 1) {
              return '<span class="status-tag status-tag--success">正常</span>';
            } else if (row.accountStatus == 2) {
              return '<span class="status-tag status-tag--danger">封禁中</span>';
            } else {
              return '<span class="status-tag status-tag--warning">未知</span>';
            }
          },
        },
        {
          title: "当前持有积分",
          key: "integral",
          width: 120,
          align: "center",
        },
        {
          title: "小程序所属门店",
          key: "csStore",
          minWidth: 160,
          sortable: true,
          align: "center",
          searchable: true,
          formatter: function (row) {
            if (row.csStore) {
              return row.csStore;
            } else {
              return "暂无";
            }
          },
        },
        {
          title: "是否可更改门店",
          key: "storeSwitch",
          width: 130,
          align: "center",
          searchable: true,
          selectlist: [
            { name: "是", value: "1" },
            { name: "否", value: "2" },
          ],
          formatter: function (row) {
            return row.storeSwitch == 1 ? "是" : "否";
          },
        },
        {
          title: "用户身份",
          key: "shoppingGuide",
          width: 140,
          align: "center",
          searchable: true,
          selectlist: RoleRange,
          formatter: function (row) {
            return row.shoppingGuide ? UserRole[row.shoppingGuide] : "暂无";
          },
        },
        {
          title: "加入时间",
          key: "createAt",
          width: 160,
          sortable: true,
          align: "center",
          searchtype: "daterange",
          searchable: true,
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        // {
        //   title: "投稿头衔",
        //   key: "titleTag",
        //   width: 120,
        //   align: "center",
        //   formatter: function (row) {
        //     if (row.titleTag) {
        //       return row.titleTag.name;
        //     } else {
        //       return "暂无";
        //     }
        //   },
        // },
        // {
        //   title: "用户自定义标签",
        //   key: "tableIdList",
        //   minWidth: 300,
        //   align: "center",
        //   searchable: true,
        //   selectlist: this.tagLists,
        //   selectMultiple: true,
        //   className: "tagList",
        //   formatter: function (row) {
        //     let str = "";
        //     if (row.labelTableList && row.labelTableList.length > 0) {
        //       for (let item of row.labelTableList) {
        //         str += `${item.name}、`;
        //       }
        //       str = str.slice(0, -1);
        //     } else {
        //       return "暂无";
        //     }
        //     return str;
        //   },
        // },
        // {
        //   title: "欧诗漫美如珍珠企微标签",
        //   key: "labelTableListCn",
        //   minWidth: 300,
        //   align: "center",
        //   searchable: true,
        //   selectMultiple: true,
        //   className: "tagList",
        //   formatter: function (row) {
        //     let str = "";
        //     if (row.labelTableListCn && row.labelTableListCn.length > 0) {
        //       for (let item of row.labelTableListCn) {
        //         str += `${item.name}、`;
        //       }
        //       str = str.slice(0, -1);
        //     } else {
        //       return "暂无";
        //     }
        //     return str;
        //   },
        // },
        // {
        //   title: "OSM美如珍珠企微标签",
        //   key: "labelTableListUs",
        //   minWidth: 300,
        //   align: "center",
        //   searchable: true,
        //   selectMultiple: true,
        //   className: "tagList",
        //   formatter: function (row) {
        //     let str = "";
        //     if (row.labelTableListUs && row.labelTableListUs.length > 0) {
        //       for (let item of row.labelTableListUs) {
        //         str += `${item.name}、`;
        //       }
        //       str = str.slice(0, -1);
        //     } else {
        //       return "暂无";
        //     }
        //     return str;
        //   },
        // },
        // {
        //   title: "RFM人群标签",
        //   key: "rfmTagId",
        //   width: 130,
        //   align: "center",
        //   searchable: true,
        //   selectlist: this.rfmTagList,
        //   formatter: function (row) {
        //     if (row.rfmTag) {
        //       return row.rfmTag.name;
        //     } else {
        //       return "暂无";
        //     }
        //   },
        // },
        // {
        //   title: "皮肤类型",
        //   key: "skinTypeName",
        //   width: 130,
        //   align: "center",
        //   formatter: function (row) {
        //     if (row.skinTypeName) {
        //       return row.skinTypeName;
        //     } else {
        //       return "暂无";
        //     }
        //   },
        // },
        {
          title: "openid",
          key: "openid",
          minWidth: 160,
          align: "center",
          searchable: true,
        },
        {
          title: "手机号",
          key: "phone",
          width: 110,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return row.phone ? row.phone : "暂无";
          },
        },
        {
          title: "POS会员号",
          key: "memberCode",
          minWidth: 140,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return row.memberCode || "—";
          },
        },
        {
          title: "线下门店",
          key: "offlineStoreName",
          minWidth: 140,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return row.offlineStoreName || "—";
          },
        },
        {
          title: "线下等级",
          key: "offlineLevelName",
          width: 120,
          align: "center",
          formatter: function (row) {
            return row.offlineLevelName || "—";
          },
        },
        {
          title: "线下积分",
          key: "offlineCurrentPoint",
          width: 100,
          align: "center",
          formatter: function (row) {
            if (row.offlineCurrentPoint !== null && row.offlineCurrentPoint !== undefined && row.offlineCurrentPoint !== '') {
              return Number(row.offlineCurrentPoint).toLocaleString('zh-CN')
            }
            return "—";
          },
        },
        {
          title: "线下加入时间",
          key: "offlineJoinDate",
          width: 140,
          align: "center",
          formatter: function (row) {
            if (row.offlineJoinDate) {
              return row.offlineJoinDate.substring(0, 10)
            }
            return "—";
          },
        },
        // {
        //   title: "欧诗漫美如珍珠",
        //   key: "isEnterpriseUser",
        //   width: 130,
        //   align: "center",
        //   searchable: true,
        //   selectlist: [
        //     { name: "是", value: "1" },
        //     { name: "否", value: "2" },
        //   ],
        //   formatter: function (row) {
        //     return row.isEnterpriseUser == 1 ? "是" : "否";
        //   },
        // },
        // {
        //   title: "OSM美如珍珠",
        //   key: "isEnterpriseUserTwo",
        //   width: 130,
        //   align: "center",
        //   searchable: true,
        //   selectlist: [
        //     { name: "是", value: "1" },
        //     { name: "否", value: "2" },
        //   ],
        //   formatter: function (row) {
        //     return row.isEnterpriseUserTwo == 1 ? "是" : "否";
        //   },
        // },
        {
          title: "操作",
          key: "handleBtn",
          width: 360,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$refs.usDetailRef.openDialog(params.row);
                  },
                },
              },
              "详情"
            );
            let btn2 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$confirm(
                      `是否${
                        params.row.accountStatus == 1 ? "封禁" : "解封"
                      }用户?`,
                      "提示",
                      {
                        confirmButtonText: `${
                          params.row.accountStatus == 1 ? "封禁" : "解封"
                        }`,
                        cancelButtonText: "取消",
                        type: "warning",
                        center: true,
                      }
                    ).then(() => {
                      this.doEnabling(params.row);
                    });
                  },
                },
              },
              params.row.accountStatus == 1 ? "封禁" : "解封"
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
                    this.tagForm.openidList = [params.row.openid];
                    this.makeTagDialog = true;
                  },
                },
              },
              "打标签"
            );
            let btn5 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.supriseEggDialog = true;
                    this.userData = {
                      openid: params.row.openid,
                      nickName: params.row.nickName,
                      integral: params.row.integral,
                    };
                  },
                },
              },
              "积分变动"
            );
            let btn6 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.storeForm.id = params.row.id;
                    this.changeStoreDialog = true;
                  },
                },
              },
              "更换门店"
            );
            // refs ISSUE-XXX 手机号变更：与"更换门店"语义相关，紧随其后放置
            let btnPhoneChange = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$refs.phoneChangeRef.openDialog(params.row);
                  },
                },
              },
              "手机号变更"
            );
            let btn7 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.roleForm.id = params.row.id;
                    this.roleDialog = true;
                  },
                },
              },
              "角色圈人"
            );
            let btn8 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.delFans(params.row.id);
                  },
                },
              },
              "删除"
            );
            let btn9 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                  disabled: params.row.isEnterpriseUser == 2,
                },
                on: {
                  click: () => {
                    if (!params.row.unionid) return;
                    this.$refs.weChatRef.openDialog(params.row.unionid);
                  },
                },
              },
              "企微资料"
            );
            btns = [btn1, btn2, btn3, btn4, btn5, btn6, btnPhoneChange, btn7, btn9];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {
    this.getTagList();
    this.getRfmTagList();
    this.getSyncStatus();
  },
  methods: {
    //分页获取用户列表
    getDatas() {
      if (!this.accountStatus) {
        delete this.pageOpitons.accountStatus;
      }
      this.$store.commit("user/SET_TABLELOADING", true);
      this.pageOpitons.virtualUser = 0; //1为虚拟用户
      const payload = { ...this.pageOpitons };
      if (payload.startTime || payload.endTime) {
        payload.createAt = [
          payload.startTime || '',
          payload.endTime ? payload.endTime.substring(0, 10) : ''
        ];
      }
      delete payload.startTime;
      delete payload.endTime;
      mrzzapi._z.userManage.getUserList(payload).then((res) => {
        if (res.code === 200) {
          this.datas = res.data.list;
          this.total = res.data.total;
        }
      }).catch(() => {
        this.$message.error("获取用户列表失败");
      }).finally(() => {
        this.$store.commit("user/SET_TABLELOADING", false);
      });
    },
    //获取标签列表
    getTagList() {
      subapi._w.tagManage.getAllTagList({}).then((res) => {
        if (res.err === 0) {
          let arr = [],
            arr1 = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.name,
              value: ele.id,
            });
            arr1.push({
              name: ele.name,
              value: ele.id,
            });
          });
          this.tagList = arr;
          this.tagLists = arr1;
          this.tagLists.push({ name: "无标签", value: "0" });
        }
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.queryType = this.queryType;
        this.pageOpitons.accountStatus = this.accountStatus;
        this.getDatas();
      }
    },
    getRfmTagList() {
      subapi._w.activityManage.getRfmTagList({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              name: ele.name,
              value: ele.id,
            });
          });
          this.rfmTagList = arr;
        }
      });
    },
    // 封禁用户/解封用户
    doEnabling(row) {
      let obj = {},
        func;
      if (row.accountStatus == 1) {
        // 封禁
        obj.openidList = [row.openid];
        func = "setBanByIdList";
      } else {
        // 解封
        obj.openid = row.openid;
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
    // 账号状态筛选
    accountChange() {
      this.pageOpitons.currpage = 1;
      this.pageOpitons.pagesize = 10;
      this.pageOpitons.accountStatus = this.accountStatus;
      this.$refs.tableRef.resetPage();
      this.getDatas();
    },
    userTypeChange() {
      this.pageOpitons.currpage = 1;
      this.pageOpitons.pagesize = 10;
      this.pageOpitons.queryType = this.queryType;
      this.$refs.tableRef.resetPage();
      this.getDatas();
    },
    selectChange(val) {
      let arr = [];
      let arr1 = [];
      let arr2 = [];
      if (val.length > 0) {
        val.forEach((ele) => {
          arr1.push(ele.openid);
          arr2.push(ele.id);
          if (ele.accountStatus == 1) {
            arr.push(ele.openid);
          }
        });
      }
      this.openidList = arr1;
      this.idList = arr2;
      this.selectedList = arr;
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
    //打标签提交
    submitMakeTag() {
      this.$refs.tagFormRef.validate((valid) => {
        if (valid) {
          this.btnLoading = true;
          subapi._w.tagManage.addFansTag(this.tagForm).then((res) => {
            if (res.err === 0) {
              this.$refs.tagFormRef.resetFields();
              this.makeTagDialog = false;
              this.getDatas();
              this.$message.success(res.msg);
            } else {
              this.$message.error(res.msg);
            }
            this.btnLoading = false;
          });
        } else {
          this.btnLoading = false;
          this.$message.error("请正确填写表单项");
        }
      });
    },
    //更新角色提交
    submitRoleForm() {
      this.$refs.roleFormRef.validate((valid) => {
        if (valid) {
          this.btnLoading = true;
          subapi._w.userManage.setFansRole(this.roleForm).then((res) => {
            if (res.err === 0) {
              this.roleDialog = false;
              this.$refs.roleFormRef.resetFields();
              this.getDatas();
              this.$message.success(res.msg);
            } else {
              this.$message.error(res.msg);
            }
            this.btnLoading = false;
          });
        } else {
          this.btnLoading = false;
          this.$message.error("请正确填写表单项");
        }
      });
    },
    //批量打标签
    batchLableTag() {
      if (this.selectedList.length > 0) {
        this.tagForm.openidList = this.openidList;
        this.makeTagDialog = true;
      } else {
        this.$message({
          message: "请至少选择一个用户",
          type: "warning",
        });
      }
    },
    //删除用户
    delFans(id) {
      this.$confirm("确定删除该用户 ?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.userManage.delFans({ id }).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.getDatas();
            } else {
              this.$message.error(res.msg);
            }
          });
        })
        .catch(() => {});
    },
    //批量封禁
    batchEnabling() {
      if (this.selectedList.length > 0) {
        let obj = {
          openidList: this.selectedList,
        };
        this.$confirm("确定封禁选中的用户?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          subapi._w.contents.setBanByIdList(obj).then((res) => {
            if (res.err === 0) {
              this.getDatas();
              this.$message.success(res.msg);
            } else {
              this.$message.error(res.msg);
            }
          });
        });
      } else {
        this.$message({
          message: "请至少选择一个要封禁的用户",
          type: "warning",
        });
      }
    },
    //是否可更改门店
    batchChangeStore() {
      if (this.idList.length > 0) {
        let obj = {
          idList: this.idList,
          storeSwitch: 2,
        };
        this.$confirm("更新门店开关状态", "提示", {
          confirmButtonText: "开启门店",
          cancelButtonText: "关闭门店",
          distinguishCancelAndClose: true,
          type: "warning",
        })
          .then(() => {
            obj.storeSwitch = 1;
            this.setBanByIdList(obj);
          })
          .catch((action) => {
            if (action == "cancel") {
              obj.storeSwitch = 2;
              this.setBanByIdList(obj);
            }
          });
      } else {
        this.$message({
          message: "请至少选择一个用户",
          type: "warning",
        });
      }
    },
    //更改门店状态
    setBanByIdList(obj) {
      subapi._w.userManage.setOpenOrShut(obj).then((res) => {
        if (res.err === 0) {
          this.getDatas();
          this.$message.success(res.msg);
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    // 提交更换门店表单
    submitStoreForm() {
      this.$refs.storeFormRef.validate((valid) => {
        if (valid) {
          this.btnLoading = true;
          subapi._w.userManage.updateFansStore(this.storeForm).then((res) => {
            if (res.err === 0) {
              this.changeStoreDialog = false;
              this.getDatas();
              this.storeForm.storeId = "";
              this.$message.success(res.msg);
            } else {
              this.$message.error(res.msg);
            }
            this.btnLoading = false;
          });
        } else {
          this.btnLoading = false;
          this.$message.error("请选择门店");
        }
      });
    },
    remoteMethod(name) {
      if (name != "") {
        this.getStoreList(name);
      } else {
        this.storeList = [];
      }
    },
    // 获取所有门店
    getStoreList(name) {
      this.selectLoading = true;
      subapi._w.activityManage
        .getStoreList({ currpage: 1, name, pagesize: 500 })
        .then((res) => {
          if (res.err === 0) {
            this.storeList = res.data.list;
            this.selectLoading = false;
          }
        });
    },
    getSyncStatus() {
      this.syncLoading = true;
      subapi._w.userManage.getSyncStatus({}).then((res) => {
        if (res.err === 0) {
          if (res.data) {
            this.timer = setTimeout(() => {
              this.getSyncStatus();
            }, 2000);
          } else {
            if(this.timer){
              clearTimeout(this.timer);
            }
            this.getDatas();
            this.syncLoading = false;
          }
        }
      });
    },
    syncWechatData() {
      this.syncLoading = true;
      subapi._w.userManage.syncWechatData({}).then((res) => {
        if (res.err === 0) {
          this.getSyncStatus();
          this.$message.success('数据同步中,请稍后查看...');
        } else {
          this.$message.warning(res.msg);
        }
      });
    },
    closeDialog() {
      this.btnLoading = false;
      this.$refs.supriseEggRef.resetFields();
    },
    clearStoreForm() {
      this.$refs.storeFormRef.resetFields();
    },
    //皮肤类型
    goSkinType() {
      this.$router.push({ name: "userManage_userManagement_skinType" });
    },
  },
};
</script>
<style lang="scss" scoped>
.userManage_main {
  padding: 0 14px;
}
</style>
