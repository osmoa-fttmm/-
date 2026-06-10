/**
  品牌虚拟用户
 */
<template>
  <div class="virtualUser_main">
    <div class="title">品牌虚拟用户</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="品牌虚拟用户列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
      @selectChange="selectChange"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="addVirtualUser"
          >新增用户</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增/编辑用户 -->
    <el-drawer
      :visible.sync="drawerVisible"
      direction="rtl"
      size="35%"
      :title="formTitle"
      :wrapperClosable="false"
      :destroy-on-close="true"
      custom-class="draw_dialog"
      @close="clearDrawerForm"
    >
      <el-form label-position="top" :model="drawerForm" :rules="dialogOptions.fieldRules" ref="drawerFormRef" class="submitForm" v-loading="drawerLoading">
        <el-form-item label="用户头像" prop="headimgurl">
          <UpAvatar v-model="drawerForm.headimgurl" :action="$baseUrl + '/core/sys/upload'" />
        </el-form-item>
        <el-form-item label="用户昵称" prop="nickName">
          <el-input v-model="drawerForm.nickName" placeholder="请输入用户昵称" size="small" />
        </el-form-item>
        <el-form-item label="用户性别" prop="sex">
          <el-radio-group v-model="drawerForm.sex">
            <el-radio :label="1">男</el-radio>
            <el-radio :label="2">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="个性签名" prop="signature">
          <el-input v-model="drawerForm.signature" placeholder="请输入个性签名" size="small" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="drawerForm.remark" type="textarea" :rows="3" placeholder="请输入备注" size="small" />
        </el-form-item>
        <el-form-item label="初始粉丝数" prop="fansNumber">
          <el-input v-model="drawerForm.fansNumber" placeholder="默认为0" size="small" />
        </el-form-item>
      </el-form>
      <div class="demo_drawer__footer">
        <el-button size="small" @click="drawerVisible = false">取 消</el-button>
        <el-button size="small" type="primary" :loading="drawerSubmitting" @click="submitDrawerForm">
          {{ drawerSubmitting ? '提交中...' : '确 定' }}
        </el-button>
      </div>
    </el-drawer>
    <!-- 发稿记录 -->
    <PublishRecord ref="publishRecordRef" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import mrzzapi from "@/api/mrzzapi_z";
import XtTablePage from "_c/XtTablePage/index";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import PublishRecord from "./publishRecord.vue";
export default {
  name: "userManage_virtualUser",
  components: { XtTablePage, UpAvatar, PublishRecord },
  data() {
    return {
      total: 0,
      id: "",
      datas: [],
      routeData: { name: "userManage_virtualUser_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      formTitle: "新增用户",
      drawerVisible: false,
      drawerLoading: false,
      drawerSubmitting: false,
      drawerForm: {
        headimgurl: '',
        nickName: '',
        sex: '',
        signature: '',
        remark: '',
        fansNumber: '0'
      },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "用户昵称",
          key: "nickName",
          align: "center",
          searchable: true,
          formatter: function (row) {
            return decodeURIComponent(row.nickName);
          },
        },
        {
          title: "粉丝数",
          key: "fansNumber",
          width: 150,
          sortable: true,
          align: "center",
          searchable: false,
        },
        {
          title: "点赞数",
          key: "thumbUpCount",
          width: 150,
          sortable: true,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return row.thumbUpCount ? row.thumbUpCount : 0;
          },
        },
        {
          title: "稿件数",
          key: "recordCount",
          width: 150,
          sortable: true,
          align: "center",
          searchable: false,
        },
        {
          title: "备注",
          key: "remark",
          width: 260,
          align: "center",
          searchable: false,
          formatter: function (row) {
            return row.remark ? row.remark : "暂无";
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 130,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.openDrawerEdit(params.row);
                  },
                },
              },
              "编辑"
            );
            let btn2 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$refs.publishRecordRef.openDialog(params.row);
                  },
                },
              },
              "发稿记录"
            );
            let btn3 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    let str1 =
                      "设置为默认关注后，小程序用户深注册时，会自动关注该品牌虚拟账号，且不会提示。";
                    let str2 =
                      "取消默认关注后，小程序用户深注册时，不会自动关注该品牌虚拟账号。";
                    this.$confirm(
                      params.row.defaultFollow === 0 ? str1 : str2,
                      params.row.defaultFollow === 0
                        ? "设为默认关注"
                        : "取消默认关注",
                      {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        customClass: "virtualMessage",
                      }
                    )
                      .then(() => {
                        let obj = {
                          openid: params.row.openid,
                          defaultFollow: params.row.defaultFollow === 0 ? 1 : 0,
                        };
                        this.setDefaultFollow(obj);
                      })
                      .catch(() => {});
                  },
                },
              },
              params.row.defaultFollow === 0 ? "设为默认关注" : "取消默认关注"
            );
            let btn4 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    let str1 =
                      "设置为官方用户后，该用户的投稿会额外归类到“官方分类”中";
                    let str2 =
                      "取消官方用户后，该用户的投稿不会额外归类到“官方分类”中";
                    this.$confirm(
                      params.row.fictitiousOfficialUser == '1' ? str2 : str1,
                      params.row.fictitiousOfficialUser == '1'
                        ? "取消官方用户"
                        : "设为官方用户",
                      {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        customClass: "virtualMessage",
                      }
                    )
                      .then(() => {
                        let obj = {
                          id: params.row.id,
                          fictitiousOfficialUser: params.row.fictitiousOfficialUser == 1 ? 2 : 1,
                        };
                        this.setVirtualFans(obj);
                      })
                      .catch(() => {});
                  },
                },
              },
              params.row.fictitiousOfficialUser == 2 ? "设为官方用户" : "取消官方用户"
            );
            btns = [btn1, btn2, btn3, btn4];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
    // 弹窗表单配置
    dialogOptions() {
      let obj = {
        width: "800px",
        title: this.formTitle,
        labelPosition: "top",
        fieldList: [
          {
            title: "用户头像",
            fieldType: "pic",
            key: "headimgurl",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "/core/sys/upload",
            },
          },
          {
            title: "用户昵称",
            fieldType: "input",
            key: "nickName",
            defaults: "",
          },
          {
            title: "用户性别",
            fieldType: "radio",
            key: "sex",
            defaults: "",
            radioOptions: [
              { name: "男", label: 1 },
              { name: "女", label: 2 },
            ],
          },
          {
            title: "个性签名",
            fieldType: "input",
            key: "signature",
            defaults: "",
          },
          {
            title: "备注",
            fieldType: "textarea",
            key: "remark",
            defaults: "",
            showOverflowTooltip:true,
          },
          {
            title: "初始粉丝数(默认为0)",
            fieldType: "input",
            key: "fansNumber",
            defaults: "0",
          },
        ],
        //校验字段
        fieldRules: {
          headimgurl: [
            { required: true, message: "请上传用户头像", trigger: "change" },
          ],
          nickName: [
            { required: true, message: "请输入用户昵称", trigger: "blur" },
            { max: 16, message: "长度不能超过 16 个字符", trigger: "blur" }
          ],
          fansNumber: [
            { required: true, message: "请输入初始粉丝数", trigger: "blur" },
          ],
          sex: [{ required: true, message: "请选择性别" }],
          signature: [
            { max: 30, message: "长度不能超过 30 个字符", trigger: "blur" },
          ],
        },
        menuApi: "userManage",
        submitFun: "addFans",
        detailFun: "getFansDetail",
        updateFun: "updateFans",
      };
      return obj;
    },
  },
  created() {},
  methods: {
    //分页获取用户列表（已迁移到 PHP 后端 fans_manage/getPageList）
    getDatas() {
      this.$store.commit('user/SET_TABLELOADING', true)
      // 构建 PHP 端 snake_case 参数
      const params = {
        currpage: this.pageOpitons.currpage,
        pagesize: this.pageOpitons.pagesize,
        virtual_user: 1, // 1为虚拟用户
      }
      // 搜索条件：nickName → nick_name
      if (this.pageOpitons.nickName) {
        params.nick_name = this.pageOpitons.nickName
      }
      mrzzapi._z.userManage.getUserPageList(params).then((res) => {
        if (res.err === 0) {
          this.datas = res.data.list;
          this.total = res.data.total;
        }
      }).catch(() => {
        this.$message.error('获取虚拟用户列表失败')
      }).finally(() => {
        this.$store.commit('user/SET_TABLELOADING', false)
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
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
      if (row.manuscriptStatus == 0) {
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
    // 发布状态筛选
    approveChange() {
      this.pageOpitons.manuscriptStatus = this.approveStatus;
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
    // 新增用户
    addVirtualUser() {
      this.formTitle = '新增用户'
      this.drawerForm = { headimgurl: '', nickName: '', sex: '', signature: '', remark: '', fansNumber: '0' }
      this.drawerVisible = true
      this.$nextTick(() => { this.$refs.drawerFormRef && this.$refs.drawerFormRef.clearValidate() })
    },
    // drawer 编辑 — 调详情接口获取完整数据（Java 用 openid 查）
    openDrawerEdit(row) {
      this.formTitle = '编辑用户'
      this.drawerVisible = true
      this.drawerLoading = true
      subapi._w.userManage.getFansDetail({ id: row.openid }).then(res => {
        this.drawerLoading = false
        if (res.err === 0) {
          this.drawerForm = Object.assign({}, res.data)
        } else {
          this.$message.error(res.msg || '获取详情失败')
        }
        this.$nextTick(() => { this.$refs.drawerFormRef && this.$refs.drawerFormRef.clearValidate() })
      }).catch(() => {
        this.drawerLoading = false
        this.$message.error('获取详情失败')
      })
    },
    submitDrawerForm() {
      this.$refs.drawerFormRef.validate(valid => {
        if (!valid) return
        this.drawerSubmitting = true
        const fun = this.drawerForm.id ? 'updateFans' : 'addFans'
        subapi._w.userManage[fun](this.drawerForm).then(res => {
          this.drawerSubmitting = false
          if (res.err === 0) {
            this.$message.success(res.msg)
            this.drawerVisible = false
            this.getDatas()
          } else {
            this.$message.error(res.msg)
          }
        }).catch(() => { this.drawerSubmitting = false })
      })
    },
    clearDrawerForm() {
      this.drawerForm = { headimgurl: '', nickName: '', sex: '', signature: '', remark: '', fansNumber: '0' }
    },
    //设置默认关注
    setDefaultFollow(val) {
      subapi._w.userManage.setFollow(val).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    setVirtualFans(val){
      subapi._w.userManage.setVirtualFans(val).then((res) => {
        if (res.err === 0) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    // 关闭审核弹窗
    closeDialog() {
      this.id = "";
      this.manuscriptStatus = "";
    },
  },
};
</script>
<style lang="scss">
.virtualUser_main {
  padding: 0 14px;
}
.virtualMessage {
  .el-message-box__header {
    padding: 20px;
    .el-message-box__title {
      font-size: 16px;
      color: rgba(0, 0, 0, 0.85);
    }
  }
  .el-message-box__content {
    color: #909399;
    padding: 30px;
    border-top: 1px solid #ccc;
  }
}
</style>
