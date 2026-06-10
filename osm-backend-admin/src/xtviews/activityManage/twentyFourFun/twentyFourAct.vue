<template>
  <div class="addlive_main">
    <el-drawer
      :visible.sync="drawerDialog"
      direction="rtl"
      width="30"
      :title="title"
      :wrapperClosable="false"
      :destroy-on-close="true"
      :modal="true"
      custom-class="draw_dialog"
      @close="clearForm"
    >
      <el-form
        label-position="top"
        :model="form"
        :rules="fieldRules"
        ref="submitForm"
        class="submitForm"
      >
        <el-form-item label="游戏名称" prop="gameTitle">
          <el-input
            v-model="form.gameTitle"
            placeholder="请输入游戏名称"
            size="small"
          ></el-input>
        </el-form-item>
        <el-form-item label="游戏副标题" prop="subtitle">
          <el-input
            v-model="form.subtitle"
            placeholder="请输入游戏副标题"
            size="small"
          ></el-input>
        </el-form-item>
        <el-form-item label="游戏开放时间" prop="timeType">
          <el-radio-group v-model="form.timeType">
            <el-radio label="1"> 不限时间 </el-radio>
            <el-radio label="2"> 限定开始结束时间 </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          label="开始结束时间"
          prop="activityTime"
          v-if="form.timeType == 2"
        >
          <el-date-picker
            v-model="form.activityTime"
            type="datetimerange"
            size="small"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd HH:mm:ss"
            @change="changeTime"
          >
          </el-date-picker>
        </el-form-item>
        <el-row>
          <div style="margin-bottom: 10px">
            <el-form-item
              label="千人千面模板名称"
              label-width="190px"
              prop="templateId"
            >
              <el-select
                v-model="form.templateId"
                placeholder="请选择千人千面模板"
                size="small"
                clearable
                filterable
                style="width: 100%"
              >
                <el-option
                  v-for="ele in templateList"
                  :key="ele.value"
                  :label="ele.label"
                  :value="ele.value"
                ></el-option>
              </el-select>
            </el-form-item>
          </div>
          <el-col :span="17" style="padding-left: 0">
            <el-form-item label="千人千面模板ID" label-width="190px" required>
              <div class="disableInput empty gray">
                {{ form.templateId }}
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="6" :offset="1" style="margin-top: 47px">
            <el-button type="primary" size="mini" @click="seeTemConfig"
              >查看模板配置</el-button
            >
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
              <el-form-item
                label="不满足参与条件进入是否跳转到企业微信二维码落地页"
                prop="isJumpWechatQrCode"
              >
                <el-col :span="24">
                  <el-radio-group v-model="form.isJumpWechatQrCode">
                    <el-radio label="1"> 是 </el-radio>
                    <el-radio label="2"> 否 </el-radio>
                  </el-radio-group>
                </el-col>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item
                label="企业微信客户群编组名称"
              >
                <el-col :span="16">
                  <el-select
                    size="small"
                    class="w100"
                    clearable
                    v-model="form.customerBaseId"
                    placeholder="请选择企业微信客户群编组名称"
                  >
                    <el-option
                      v-for="ele in chatGroupList"
                      :key="ele.value"
                      :label="ele.label"
                      :value="ele.value"
                    >
                    </el-option>
                  </el-select>
                </el-col>
                <el-col :span="4" :offset="1">
                  <el-button type="primary" size="mini" @click="seeGroupConfig"
                    >编组预览</el-button
                  >
                </el-col>
              </el-form-item>
            </el-col>
        </el-row>
        <el-form-item
          label="24好玩游戏封面图(尺寸176*176)"
          label-width="190px"
          prop="coverImage"
        >
          <UpAvatar
            :action="$baseUrl + 'core/sys/upload'"
            @input="upAvatarSuccess($event, 'coverImage')"
            :value="form.coverImage"
          />
        </el-form-item>
        <el-form-item label="24好玩游戏链接" prop="gameUrl">
          <el-input
            v-model="form.gameUrl"
            type="textarea"
            :rows="4"
            placeholder="请输入24好玩游戏链接"
            size="small"
          ></el-input>
        </el-form-item>
        <el-form-item label="24好玩游戏ID" prop="gameId">
          <el-input
            v-model="form.gameId"
            placeholder="请输入24好玩游戏ID"
            size="small"
          ></el-input>
        </el-form-item>
        <el-form-item label="是否上线" prop="gameStatus">
          <el-radio-group v-model="form.gameStatus">
            <el-radio label="1"> 上线 </el-radio>
            <el-radio label="2"> 下线 </el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div class="demo_drawer__footer">
        <el-button size="small" @click="drawerDialog = false">取 消</el-button>
        <el-button
          size="small"
          type="primary"
          :loading="loading"
          @click="submitForm"
        >
          {{ loading ? "提交中 ..." : "提 交" }}
        </el-button>
      </div>
    </el-drawer>
    <TemDialog ref="temDialogRef" />
    <GroupDialog ref="groupDialogRef" :groupData="groupData" />
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";
import GroupDialog from "@/xtcomponents/DrawDialog/wxGroupDialog.vue";
export default {
  name: "DrawDialog",
  props: {
    // 是否展示底部提交栏(编辑/查看)
    isShowFooter: {
      type: Boolean,
      default: () => false,
    },
    title: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      drawerDialog: false,
      loading: false,
      form: {
        gameTitle: "",
        subtitle: "",
        timeType: "2",
        gameUrl: "",
        coverImage: "",
        gameId: "",
        gameStatus: "",
        activityTime: [],
        templateId:"",
        isJumpWechatQrCode: "",
        customerBaseId: "",
      },
      templateList: [],
      // 时间选择配置
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() < Date.now() - 8.64e7; //当天可选的话-8.64e7
        },
      },
      imgVal: [],
      videoVal: [],
      chatGroupList: [],
      groupData: {},
      isClear: false,
      formLoading: false,
      selectLoading: false,
      //校验字段
      fieldRules: {
        subtitle: [{ required: true, message: "请输入游戏副标题" }],
        isJumpWechatQrCode: [{ required: true, message: "请选择" }],
        templateId: [{ required: true, message: "请选择千人千面模板" }],
        gameTitle: [{ required: true, message: "请输入游戏名称" }],
        timeType: [{ required: true, message: "请选择游戏时间" }],
        gameStatus: [{ required: true, message: "请选择游戏是否上线" }],
        gameUrl: [{ required: true, message: "请输入24好玩游戏链接" }],
        coverImage: [{ required: true, message: "请选择24好玩游戏封面图" }],
        gameId: [{ required: true, message: "请输入24好玩游戏ID" }],
        activityTime: [{ required: true, message: "请选择游戏时间" }],
        empty: [],
      },
    };
  },
  computed: {},
  created() {
    this.getListTemplate();
    this.getListCustomerBaseGroup();
  },
  methods: {
    // 开启弹窗
    openDialog(val) {
      if (val && val.id) {
        this.form.id = val.id;
        this.getDetail(val.id);
      } else {
        delete this.form.id;
      }
      this.drawerDialog = true;
    },
    //提交表单
    submitForm() {
      // 校验表单内容
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          this.loading = true;
          delete this.form.activityTime;
          subapi._w.activityManage
            .addOrUpTwentyFourFun(this.form)
            .then((res) => {
              this.loading = false;
              if (res.err === 0) {
                this.drawerDialog = false;
                this.$message.success(res.msg);
                this.$emit("on-success");
              } else {
                this.$message.error(res.msg);
              }
            });
        } else {
          this.$message.error("请校验表单内容");
        }
      });
    },
    // 获取详情
    getDetail(id) {
      this.formLoading = true;
      subapi._w.activityManage.getDetailsTwentyFourFun({ id }).then((res) => {
        if (res.err === 0) {
          let rs = res.data;
          this.form = rs;
          this.$set(
            this.form,
            "activityTime",
            rs.startTime && rs.endTime ? [rs.startTime, rs.endTime] : []
          );
          this.formLoading = false;
        }
      });
    },
    //获取千人千面模板
    getListTemplate() {
      subapi._w.templateManage.getListTemplate({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.templateName,
              value: ele.id,
            });
          });
          this.templateList = arr;
        }
      });
    },
    seeTemConfig() {
      if (this.form.templateId) {
        this.$refs.temDialogRef.openDialog(this.form.templateId);
      } else {
        this.$message.error("请先选择模板");
      }
    },
    getListCustomerBaseGroup() {
      subapi._w.thirdManage.getListCustomerBaseGroup({}).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          let arr = [];
          rs.forEach((ele) => {
            arr.push({
              label: ele.groupName,
              value: ele.id,
              baseList: ele.baseList,
            });
          });
          this.chatGroupList = arr;
        }
      });
    },
    seeGroupConfig() {
      if (this.form.customerBaseId) {
        let item = this.chatGroupList.find(
          (ele) => ele.value === this.form.customerBaseId
        );
        this.groupData = item;
        this.$refs.groupDialogRef.openDialog();
      } else {
        this.$message.error("请先选择群组");
      }
    },
    changeTime(e) {
      if (e) {
        (this.form.startTime = e[0]), (this.form.endTime = e[1]);
      } else {
        (this.form.startTime = ""), (this.form.endTime = "");
      }
    },
    clearForm() {
      this.form = this.$options.data().form;
      this.$refs.submitForm.resetFields();
    },
    upAvatarSuccess(e, key) {
      this.$set(this.form, key, e);
    },
  },
  components: {
    UpAvatar,
    TemDialog,
    GroupDialog
  },
};
</script>
<style scoped lang="scss">
.addlive_main {
  .submitForm {
    padding-bottom: 70px;
    .disableInput {
      background-color: #eee;
    }
  }
}
</style>
