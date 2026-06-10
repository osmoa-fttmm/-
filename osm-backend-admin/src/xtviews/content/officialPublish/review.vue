<template>
  <div class="review_main">
    <el-dialog
      :visible.sync="reviewDialog"
      width="800px"
      custom-class="dialog"
      :destroy-on-close="true"
      :close-on-click-modal="false"
      append-to-body
      show-close
      @closed="clearForm"
      title="评论"
    >
      <div class="review_list" v-for="item in reviewList" :key="item.id">
        <div class="review_list_left">
          <img loading="lazy" class="avatar" :src="item.userIdHeadImg" />
        </div>
        <div class="review_list_right">
          <div class="level1">
            <p>{{ item.userName }}:</p>
            <p>{{ item.content }}</p>
            <p class="flex_jsb" style="text-align: right">
              <span>{{ item.time }}</span>
              <el-button type="text" size="small" @click="reply(item)"
                >回复</el-button
              >
            </p>
          </div>
          <div class="level2" v-if="item.childs.length > 0">
            <div v-for="ele in item.childs" :key="ele.id">
              <p class="avatar_box">
                <img loading="lazy" class="avatar" :src="ele.userIdHeadImg" />
                <span class="username">{{ ele.userName }}</span>
                <span style="flex-shrink: 0">回复</span>
                <span class="username">{{ ele.replyUserName }}:</span>
              </p>
              <p style="padding-left: 42px">{{ ele.content }}</p>
              <p class="flex_jsb" style="text-align: right">
                <span>{{ ele.time }}</span>
                <el-button type="text" size="small" @click="reply(ele)"
                  >回复</el-button
                >
              </p>
            </div>
          </div>
        </div>
      </div>
      <div class="demo-drawer__footer demo-drawer__footer1">
        <el-pagination
          @size-change="onSizeChange"
          @current-change="onCurrentChange"
          :current-page="pageOptions.currpage"
          :page-sizes="[5, 10]"
          :page-size="pageOptions.pagesize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          background
        >
        </el-pagination>
      </div>
    </el-dialog>
    <!-- 回复 -->
    <el-dialog
      :visible.sync="replyDialog"
      width="500px"
      title="回复"
      @close="closeForm('replyFormRef')"
    >
      <el-form
        ref="replyFormRef"
        label-position="top"
        label-width="110px"
        :model="replyForm"
        :rules="replyFormRules"
      >
        <el-form-item label="回复内容" prop="content">
          <el-input
            type="textarea"
            rows="6"
            v-model="replyForm.content"
            size="small"
            placeholder="请输入..."
          ></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="replyDialog = false">取 消</el-button>
        <el-button
          size="mini"
          type="primary"
          @click="submitReplyForm"
          :loading="loading"
          >{{ loading ? "提交中 ..." : "确 定" }}</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
var moment = require("moment");
import subapi from "@/api/subapi";
import { formatDateTime } from "@/utils/utils.js";
export default {
  name: "Review",
  data() {
    return {
      id: "", //稿件id
      userId: "", //虚拟用户id
      reviewDialog: false,
      replyDialog: false,
      formLoading: false,
      loading: false,
      replyForm: {},
      reviewList: [],
      allcomms: "",
      childs: [],
      pageOptions: {
        currpage: 1,
        pagesize: 5,
        recordId: "",
      },
      total: 0,
      replyFormRules: {
        content: [{ required: true, message: "请输入回复内容" }],
      },
    };
  },
  computed: {},
  created() {},
  methods: {
    // 开启弹窗
    openDialog(val) {
      if (val && val.id) {
        this.pageOptions.recordId = val.id;
        this.recordId = val.id;
        this.userId = val.userId;
        this.getDetail();
      }
    },
    onSizeChange(val) {
      this.pageOptions.currpage = 1;
      this.pageOptions.pagesize = val;
      this.getDetail();
    },
    onCurrentChange(val) {
      this.pageOptions.currpage = val;
      this.getDetail();
    },
    //提交表单
    submitReplyForm() {
      this.loading = true;
      subapi._w.contents.addManage(this.replyForm).then((res) => {
        if (res.err === 0) {
          this.getDetail();
          this.replyDialog = false;
        } else {
          this.$message.error(res.msg);
        }
        this.loading = false;
      });
    },
    reply(val) {
      this.replyForm.replyType = val.replyType + 1;
      this.replyForm.parentId = val.id;
      this.replyForm.replyOpenid = val.userId;
      this.replyForm.recordId = this.recordId;
      this.replyForm.userId = this.userId;
      this.replyForm.type = 2;
      this.replyDialog = true;
    },
    getDetail() {
      let that = this;
      subapi._w.contents.getReplyPageList(this.pageOptions).then((res) => {
        if (res.err === 0) {
          if (res.data.list.length > 0) {
            that.reviewDialog = true;
            let arr = [];
            for (let i = 0; i < res.data.list.length; i++) {
              that.childs = [];
              arr.push({
                id: res.data.list[i].id,
                userIdHeadImg: res.data.list[i].userIdHeadImg,
                userName: res.data.list[i].userName,
                parentId: res.data.list[i].parentId,
                recordId: res.data.list[i].recordId,
                userId: res.data.list[i].userId,
                replyType: res.data.list[i].replyType,
                replyOpenid: res.data.list[i].replyOpenid,
                replyTime: moment(res.data.list[i].createAt).valueOf(),
                time: this.formatDateTime(res.data.list[i].createAt),
                content: res.data.list[i].content,
                childs:
                  res.data.list[i].childNode &&
                  res.data.list[i].childNode.length > 0
                    ? that.setComms(res.data.list[i])
                    : [],
              });
            }
            that.reviewList = arr;
            that.total = res.data.total;
            that.allcomms = res.data.list.length;
          } else {
            this.$message.warning("暂无评论数据...");
          }
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    //整合二级评论后的评论
    setComms(data) {
      let that = this;
      for (let i = 0; i < data.childNode.length; i++) {
        that.childs.push({
          id: data.childNode[i].id,
          userIdHeadImg: data.childNode[i].userIdHeadImg,
          userName: data.childNode[i].userName,
          parentId: data.childNode[i].parentId,
          recordId: data.childNode[i].recordId,
          userId: data.childNode[i].userId,
          replyOpenid: data.childNode[i].replyOpenid,
          replyUserName: data.childNode[i].replyUserName
            ? data.childNode[i].replyUserName
            : "",
          replyTime: moment(data.childNode[i].createAt).valueOf(),
          replyType: data.childNode[i].replyType,
          time: this.formatDateTime(data.childNode[i].createAt),
          content: data.childNode[i].content,
        });
        that.setComms(data.childNode[i]);
      }
      return that.childs.sort((a, b) => {
        return b.replyTime - a.replyTime;
      });
    },
    closeForm(ref) {
      this.$refs[ref].resetFields();
      this.replyForm = {};
    },
    clearForm() {
      this.pageOptions = this.$options.data().pageOptions;
      this.reviewList = [];
      this.allcomms = "";
      this.childs = [];
    },
    formatDateTime,
  },
  components: {},
};
</script>

<style lang="scss">
.dialog {
  .review_list {
    display: flex;
    .review_list_left {
      width: 40px;
      margin-right: 15px;
    }
    .review_list_right {
      flex: 1;
      line-height: 20px;
      .level2 {
        padding: 10px;
        background-color: #f3f3f3;
        border-radius: 6px;
        margin-bottom: 8px;
        .avatar_box {
          padding-top: 8px;
          display: flex;
          border-top: 1px solid #c1c1c1;
        }
        > div:first-child .avatar_box {
          border-top: none;
        }
        .avatar {
          width: 30px;
          height: 30px;
          margin-right: 8px;
        }
        .username {
          flex-shrink: 0;
          margin: 0 3px;
        }
      }
    }
    .avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
    }
  }
  .demo-drawer__footer1 {
    height: 55px;
    border-top: none;
  }
}
</style>
