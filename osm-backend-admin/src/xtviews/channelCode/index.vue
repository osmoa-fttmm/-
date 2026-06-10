<template>
  <div class="userTitle_main">
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="渠道二维码列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" @click="codeDialog = true"
          >生成二维码</el-button
        >
      </template>
    </xt-table-page>
    <el-dialog
      title="生成二维码"
      width="500px"
      :append-to-body="true"
      :visible.sync="codeDialog"
      @close="closeForm"
    >
      <el-form
        :model="codeForm"
        :rules="codeRule"
        label-width="130px"
        ref="codeRef"
      >
        <el-form-item label="进入的渠道类型">
          <el-radio-group v-model="codeForm.channelType">
            <el-radio
              v-for="ele in channelList"
              :key="ele.value"
              :label="ele.value"
              >{{ ele.name }}</el-radio
            >
          </el-radio-group>
        </el-form-item>
        <el-form-item
          v-if="codeForm.channelType != 0"
          label="注册渠道名称"
          prop="registerChannel"
        >
          <el-input
            size="small"
            placeholder="请输入"
            v-model="codeForm.registerChannel"
          ></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button size="small" @click="codeDialog = false">取 消</el-button>
        <el-button
          :loading="loading"
          size="small"
          type="primary"
          @click="createCode"
          >确 定</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import XtTablePage from "_c/XtTablePage/index";
import { ChannelType } from "@/utils/formatterConfig";
import { formatDateTime } from "@/utils/utils";
export default {
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: "channelCode_index" },
      vars: {},
      codeDialog: false,
      loading: false, //按钮loading
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      isShowFooter: false,
      channelList: [
        { name: "其他", value: "0", type: 0 },
        { name: "公众号", value: "4", type: 15 },
      ],
      codeForm: {
        channelType: "0",
      },
      codeRule: {
        registerChannel: [
          { required: true, message: "请输入注册渠道名称", trigger: "blur" },
        ],
      },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "渠道类型",
          key: "informantOpenid",
          minWidth: 250,
          align: "center",
          formatter: function (row) {
            return ChannelType[row.channelType];
          },
        },
        {
          title: "渠道名称",
          key: "registerChannel",
          minWidth: 200,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return row.registerChannel ? row.registerChannel : "暂无";
          },
        },
        {
          title: "二维码",
          key: "qrCode",
          width: 200,
          align: "center",
          searchable: false,
          formatter: function (row) {
            if (row.channelType == 0) {
              return "小程序码.zip";
            } else {
              return row.qrCode
                ? `<img height='80px' style="display: inline-block;" src="data:image/png;base64,${row.qrCode}" />`
                : "暂无";
            }
          },
        },
        {
          title: "生成时间",
          key: "createAt",
          width: 180,
          align: "center",
          formatter: function (row) {
            return formatDateTime(row.createAt);
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 150,
          align: "center",
          render: (h, params) => {
            return (
              <span>
                <el-button
                  type="text"
                  size="mini"
                  onClick={() => {
                    if (params.row.channelType == 0) {
                      this.download(
                        "https://zfs.osmyxy.com/admin/zip/%E4%BA%8C%E7%BB%B4%E7%A0%81%E5%8F%8A%E5%AE%A3%E4%BC%A0%E7%89%A9%E6%96%99.zip"
                      );
                    } else {
                      this.download(`data:image/png;base64,${params.row.qrCode}`);
                    }
                  }}
                >
                  下载二维码
                </el-button>
                <el-button
                  type="text"
                  size="mini"
                  onClick={() => {
                    this.delChannelQrCode(params.row.id);
                  }}
                >
                  删除
                </el-button>
              </span>
            );
          },
        },
      ];
      return arr;
    },
  },
  created() {},
  methods: {
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.home.getPageListChannelQrCode(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.datas = res.data.list;
          this.total = res.data.total;
        }
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.getDatas();
      }
    },
    delChannelQrCode(id) {
      this.$confirm("是否删除该小程序码?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          subapi._w.home.delChannelQrCode({ id }).then((res) => {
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
    createCode() {
      if (this.codeForm.channelType != 0) {
        this.$refs.codeRef.validate((valid) => {
          if (valid) {
            this.loading = true;
            let item = this.channelList.find(
              (ele) => ele.value == this.codeForm.channelType
            );
            this.codeForm.type = item.type;
            subapi._w.home.getQrCode(this.codeForm).then((res) => {
              this.loading = false;
              if (res.err == 0) {
                this.codeDialog = false;
                this.download(`data:image/png;base64,${res.data}`);
                this.getDatas();
              } else {
                this.$message.error(res.msg);
              }
            });
          } else {
            return false;
          }
        });
      } else {
        this.loading = true;
        subapi._w.home
          .addOrUpChannelQrCode({ channelType: "0" })
          .then((res) => {
            this.loading = false;
            if (res.err == 0) {
              this.codeDialog = false;
              this.getDatas();
              this.download(
                "https://zfs.osmyxy.com/admin/zip/%E4%BA%8C%E7%BB%B4%E7%A0%81%E5%8F%8A%E5%AE%A3%E4%BC%A0%E7%89%A9%E6%96%99.zip"
              );
            } else {
              this.$message.error(res.msg);
            }
          });
      }
    },
    download(url) {
      const link = document.createElement("a");
      link.style.display = "none";
      link.href = url;
      link.download = `小程序二维码`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    closeForm() {
      this.codeForm = this.$options.data().codeForm;
      this.$refs.codeRef.resetFields();
    },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.userTitle_main {
  padding: 14px 14px 0;
}
</style>
