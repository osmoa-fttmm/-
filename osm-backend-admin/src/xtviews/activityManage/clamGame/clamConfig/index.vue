/**
 * 珍珠蚌配置配置
 */
<template>
  <div class="userTag_main">
    <div class="title">游戏基础配置</div>
    <div v-if="isShowAdd">
      <div class="add-button" @click="initAdd">当前无配置，点此初始化</div>
    </div>
    <div v-else>
      <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
        <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
          <el-row>
            <div style="margin-bottom: 10px;display: inline-block;margin-top: 20px;
                  box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px;
                  padding: 10px;
                  width:60%;">
              <el-col :span="13">
                <el-form-item label="每小时产出水藻数量" prop="hourAlgaProduct">
                  <el-input type="number" size="small" v-model="form.hourAlgaProduct" class="form_input" placeholder="请输入每小时产出水藻数量">
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="13">
                <el-form-item label="最多藻类可存在数量" prop="algaProductMax">
                  <el-input type="number" size="small" v-model="form.algaProductMax" class="form_input" placeholder="请输入最多藻类可存在数量">
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="13">
                <el-form-item label="每日藻类最多喂养次数" prop="algaFeedMax">
                  <el-input type="number" size="small" v-model="form.algaFeedMax" class="form_input" placeholder="请输入每日藻类最多喂养次数">
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="13">
                <el-form-item label="每日可助力好友藻类最多喂养次数" prop="friendAlgaFeedMax">
                  <el-input type="number" size="small" v-model="form.friendAlgaFeedMax" class="form_input" placeholder="请输入每日可助力好友藻类最多喂养次数">
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="13">
                <el-form-item label="每日可被好友助力最多藻类喂养次数" prop="canSun">
                  <el-input type="number" size="small" v-model="form.canSun" class="form_input" placeholder="请输入每日可被好友助力最多藻类喂养次数">
                  </el-input>
                </el-form-item>
              </el-col>
            </div>
            <div style="margin-bottom: 10px;display: inline-block;margin-top: 20px;
                  box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px;
                  padding: 10px;
                  width:60%;">
              <el-col :span="13">
                <el-form-item label="每日初始次阳光次数" prop="sunInitNumber">
                  <el-input type="number" size="small" v-model="form.sunInitNumber" class="form_input" placeholder="请输入每日初始次阳光次数">
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="13">
                <el-form-item label="每日阳光最多喂养次数" prop="sunFeedMax">
                  <el-input type="number" size="small" v-model="form.sunFeedMax" class="form_input" placeholder="请输入每日阳光最多喂养次数">
                  </el-input>
                </el-form-item>
              </el-col>

              <el-col :span="13">
                <el-form-item label="每日可助力好友阳光最多喂养次数" prop="friendSunFeedMax">
                  <el-input type="number" size="small" v-model="form.friendSunFeedMax" class="form_input" placeholder="请输入每日可助力好友阳光最多喂养次数">
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="13">
                <el-form-item label="每日可被好友助力最多阳光喂养次数" prop="canFeed">
                  <el-input type="number" size="small" v-model="form.canFeed" class="form_input" placeholder="请输入每日可被好友助力最多阳光喂养次数">
                  </el-input>
                </el-form-item>
              </el-col>
            </div>
            <div style="margin-bottom: 10px;display: inline-block;margin-top: 20px;
                  box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px;
                  padding: 10px;
                  width:60%;">
              <el-col :span="24">
                <el-form-item label="是否开启分享" required>
                  <el-radio-group v-model="form.isOpenShare">
                    <el-radio :label="1">是</el-radio>
                    <el-radio :label="0">否</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <div v-if="form.isOpenShare == 1">
                <el-col :span="12">
                  <el-form-item label="分享标题" required>
                    <el-input size="small" v-model="form.shareTitle" class="form_input" placeholder="请输入分享标题">
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="海报标题" required>
                    <el-input size="small" v-model="form.posterTitle" class="form_input" placeholder="请输入海报标题">
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="分享图" required>
                    <span> <el-button type="primary" size="mini" plain round icon="el-icon-search" @click="seeShareImageConfig()">查看分享图示例图</el-button></span>
                    <UpAvatar :action="action" @input="upShareImageSuccess($event)" :value="form.shareImage" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="海报图" required>
                    <span> <el-button type="primary" size="mini" plain round icon="el-icon-search" @click="seePosterImageConfig()">查看海报图示例图</el-button></span>
                    <UpAvatar :action="action" @input="upPosterImageSuccess($event)" :value="form.posterImage" />
                  </el-form-item>
                </el-col>
              </div>
            </div>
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
    <el-dialog
        :visible.sync="imgDialog"
        custom-class="imgDialog"
        width="450px"
      >
        <div style="width: 360px; height: 600px; margin: 0 auto">
          <img
            style="object-fit: contain; height: 100%; margin: 0 auto"
            :src="imgExample"
            alt=""
          />
        </div>
      </el-dialog>
  </div>

</template>

<script>
import subapi from "@/api/subapi";
import { formatDateTime } from "@/utils/utils.js";

export default {
  components: {},
  data() {
    return {
      total: 0,
      datas: [],
      routeData: { name: "activityManage_clamGame_clamConfig_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      loading: false,
      actParams: {
        id: "",
      },
      isShowAdd: false,
      boxLoading: false,
      loading: false,
      form: {
        id: "",
        hourAlgaProduct: 0,
        algaProductMax: 0,
        algaFeedMax: 0,
        friendAlgaFeedMax: 0,
        sunInitNumber: 0,
        sunFeedMax: 0,
        friendSunFeedMax: 0,
        canSun: 0,
        canFeed: 0,
        remark: "",
        isOpenShare: 0,
        shareTitle: "一起来养蚌~",
        posterTitle: "一起来养蚌~",
        shareImage: "",
        posterImage: "",
      },
      imgDialog: false,
      imgExample:'',
    };
  },
  computed: {
    formRules() {
      return {
        algaFeedMax: [
          {
            required: true,
            message: "请输入每日藻类最多喂养次数",
            trigger: "blur",
          },
        ],
        friendAlgaFeedMax: [
          {
            required: true,
            message: "请输入每日可助力好友藻类最多喂养次数",
            trigger: "blur",
          },
        ],
        friendSunFeedMax: [
          {
            required: true,
            message: "请输入每日可助力好友阳光最多喂养次数",
            trigger: "blur",
          },
        ],
        hourAlgaProduct: [
          {
            required: true,
            message: "请输入每小时产出水藻数量",
            trigger: "blur",
          },
        ],
        sunFeedMax: [
          {
            required: true,
            message: "请输入每日阳光最多喂养次数",
            trigger: "blur",
          },
        ],
        sunInitNumber: [
          {
            required: true,
            message: "请输入每日初始次阳光次数",
            trigger: "blur",
          },
        ],
        algaProductMax: [
          {
            required: true,
            message: "请输入最多藻类可存在数量",
            trigger: "blur",
          },
        ],
        canSun: [
          {
            required: true,
            message: "请输入每日可被好友助力最多阳光喂养次数",
            trigger: "blur",
          },
        ],
        canFeed: [
          {
            required: true,
            message: "请输入每日可被好友助力最多藻类喂养次数",
            trigger: "blur",
          },
        ],
      };
    },
  },
  created() {
    this.getDatas();
  },
  methods: {
    //分页获取规格列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.clamGame.getClamConfigPageList(this.pageOpitons).then((res) => {
        if (res.err === 0) {
          this.$store.commit("user/SET_TABLELOADING", false);
          this.data = res.data.list[0];
          this.total = res.data.total;
          if (this.total > 0) {
            // 存在配置 ，isShowAdd = false
            this.isShowAdd = false;
            this.form.id = this.data.id;
            this.form.hourAlgaProduct = parseInt(this.data.hourAlgaProduct);
            this.form.algaProductMax = parseInt(this.data.algaProductMax);
            this.form.algaFeedMax = parseInt(this.data.algaFeedMax);
            this.form.friendAlgaFeedMax = parseInt(this.data.friendAlgaFeedMax);
            this.form.sunInitNumber = parseInt(this.data.sunInitNumber);
            this.form.sunFeedMax = parseInt(this.data.sunFeedMax);
            this.form.friendSunFeedMax = parseInt(this.data.friendSunFeedMax);
            this.form.canSun = parseInt(this.data.canSun);
            this.form.canFeed = parseInt(this.data.canFeed);
            this.form.remark = this.data.remark;
          } else {
            // 不存在配置 ，isShowAdd = true
            this.isShowAdd = true;
          }
        }
      });
    },
    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          let obj = {};
          if (this.form.id) {
            obj.id = this.form.id;
          }
          obj.hourAlgaProduct = this.form.hourAlgaProduct;
          obj.algaProductMax = this.form.algaProductMax;
          obj.algaFeedMax = this.form.algaFeedMax;
          obj.friendAlgaFeedMax = this.form.friendAlgaFeedMax;
          obj.sunInitNumber = this.form.sunInitNumber;
          obj.sunFeedMax = this.form.sunFeedMax;
          obj.friendSunFeedMax = this.form.friendSunFeedMax;
          obj.canSun = this.form.canSun;
          obj.canFeed = this.form.canFeed;
          obj.remark = this.form.remark;
          //   console.log(obj);
          this.loading = true;

          subapi._w.clamGame.addOrUpClamConfig(obj).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
            } else {
              this.$message.error(res.msg);
            }
            this.loading = false;
            this.getDatas();
          });
        } else {
          this.loading = false;
          this.$message.error("请填写必填项!");
        }
      });
    },
    closeForm(ref) {
      this.$refs[ref].resetFields();
    },
    initAdd() {
      this.$confirm("确定初始化珍珠蚌配置？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.isShowAdd = false;
        })
        .catch(() => {});
    },
    upShareImageSuccess(e) {
      this.form.shareImage = e;
    },
    upPosterImageSuccess(e) {
      this.form.posterImage = e;
    },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
  .add-button {
    width: 30%;
    margin: 0 10px;
    height: 100%;
    background: #fff;
    border: 1px solid #ebeef5;
    border-radius: 4px;
    color: #409eff;
    font-size: 20px;
    padding: 10px 0;
    text-align: center;
    cursor: pointer;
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
      text-align: left;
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
