<template>
  <div class="goods_main">
    <div class="title">动态详情</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button plain size="medium " @click="closeForm" icon="el-icon-back" type="primary">返回朋友圈动态</el-button>
      </div>
      <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
        <el-row>
          <el-col :span="13">
            <el-form-item label="内容">
              <el-input disabled type="textarea" :rows="4" size="small" v-model="form.content" class="form_input" placeholder="">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="是否带图片">
              <el-radio-group disabled v-model="form.havePic">
                <el-radio :label="1">带图片</el-radio>
                <el-radio :label="0">不带图片</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="配图">
              <el-image lazy v-for="(item, index) in form.coverPictures" :key="index" style="width: 100px;" :src="item" fit="fill"></el-image>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="点赞数">
              <el-input disabled size="small" v-model="form.praise" class="form_input" placeholder="">
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="13">
            <el-form-item label="是否有评论">
              <el-radio-group disabled v-model="form.isHaveComment">
                <el-radio :label="1">有评论</el-radio>
                <el-radio :label="0">无评论</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-col :span="13" v-for="(item, index) in form.friendShareCommentList" :key="index">
            <el-form-item :label="item.name+' 在 '+item.createAt+' 评论： '" v-if="item.type == '1'">
              <el-input disabled type="textarea" :rows="4" size="small" v-model="item.content" class="form_input" placeholder="">
              </el-input>
            </el-form-item>
            <el-form-item :label="item.name+' 在 '+item.createAt+' 回复： '+item.named" v-if="item.type == '2'">
              <el-input disabled type="textarea" :rows="4" size="small" v-model="item.content" class="form_input" placeholder="">
              </el-input>
            </el-form-item>
          </el-col>
      </el-form>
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
        content: "",
        coverPictures: [],
        createAt: "",
        phone: "",
        fans: {},
        havePic: 0,
        praise: 0,
        friendSharePraiseList: [],
        friendShareCommentList: [],
        isHaveComment: 0,
      },
      loading: false,
      boxLoading: false,
      id: "",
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
        this.getFriendShareDetail();
      }
      this.form.title = "";
    },
    formatDateTime,

    getFriendShareDetail() {
      this.boxLoading = true;
      subapi._w.trainManage
        .getFriendShareDetail({ id: this.form.id })
        .then((res) => {
          if (res.err === 0) {
            let rs = res.data;
            this.form.content = rs.content;
            if (rs.havePic == "1") {
              // xx,xx,xx => [xx,xx,xx]
              this.form.coverPictures = rs.coverPictures.split(",");
            }
            this.form.createAt = this.formatDateTime(rs.createAt);
            this.form.phone = rs.phone;
            this.form.fans = rs.fans;
            this.form.praise = rs.praise ? parseInt(rs.praise) : 0;
            if (
              rs.friendSharePraiseList !== null &&
              rs.friendSharePraiseList.length > 0
            ) {
              this.form.friendSharePraiseList = rs.friendSharePraiseList;
            }
            this.form.havePic = rs.havePic ? parseInt(rs.havePic) : 0;
            if (
              rs.friendShareCommentList !== null &&
              rs.friendShareCommentList.length > 0
            ) {
              this.form.friendShareCommentList = rs.friendShareCommentList;
              this.form.friendShareCommentList.forEach((ele) => {
                ele.createAt = this.formatDateTime(ele.createAt);
              });
              this.form.isHaveComment = 1;
            } else {
              this.form.isHaveComment = 0;
            }
            this.boxLoading = false;
          }
        });
    },

    closeForm() {
      this.form.title = "";
      this.$emit("closeForm", true);
    },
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
      text-align: left;
      padding-right: 30px;
      margin-top: 20px;
      width: 100%;
      height: 80px;
      line-height: 64px;
      border-top: 1px solid #dcdfe6;
    }

    ::v-deep .imgDialog {
      .el-dialog__header {
        background-color: #fff !important;
      }
    }
  }
}
</style>
  