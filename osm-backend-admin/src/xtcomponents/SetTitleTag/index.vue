<template>
  <div>
    <!-- 头衔弹窗 -->
    <el-dialog
      title="用户头衔"
      :visible.sync="titleTagDialog"
      width="450px"
      custom-class="reviewDialog"
    >
      <el-row :gutter="20">
        <el-col :span="24" style="margin-bottom: 10px">
          当前用户头衔: <span>{{ userInfo.titleTag ? userInfo.titleTag.name : "无" }}</span> 
        </el-col>
        <el-col :span="6">选择新头衔:</el-col>
        <el-col :span="18">
          <el-radio-group v-model="titleTagId">
            <el-radio :label="tag.id" v-for="(tag,index) in titleTagList" :key="tag.id"
              ><span class="titleItem" :style="{'background-color':colorArr[index]}"
                ><i class="el-icon-star-on"></i>{{ tag.name }}</span
              ></el-radio
            >
          </el-radio-group>
        </el-col>
      </el-row>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="titleTagDialog = false">取 消</el-button>
        <el-button size="mini" type="primary" @click="saveTitleTag"
          >确 定</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
export default {
  props: {},
  data() {
    return {
      userInfo: {}, //当前用户信息
      titleTagDialog: false,
      titleTagList: [],
      titleTagId: "",
      colorArr:["#F7B500","#32C5FF","#E02020","#F7B500","#32C5FF","#E02020","#F7B500","#32C5FF","#E02020"]
    };
  },
  computed: {},
  created() {},
  watch: {},
  methods: {
    // 设置头衔
    saveTitleTag() {
      let obj = {
        openid: this.userInfo.userId || this.userInfo.openid,
        titleTagId: this.titleTagId,
      };
      subapi._w.contents.setTitleTag(obj).then((res) => {
        if (res.err === 0) {
          this.$emit("updataTable");
          this.titleTagDialog = false;
          this.$message.success("设置" + res.msg);
        } else {
          this.$message.error("设置" + res.msg);
        }
      });
    },
    // 获取头衔列表
    openDialog(params) {
      this.userInfo = params;
      subapi._w.contents.getTitleTagList({}).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list.reverse()
          this.titleTagList = rs;
          this.titleTagId = params.titleTag ? params.titleTag.id : "";
          this.titleTagDialog = true;
        } else {
          this.$message.error(res.msg);
        }
      });
    },
  },
  components: {},
};
</script>

<style scoped lang="scss">
.titleItem {
  color: #fff;
  border-radius: 12px;
  padding: 3px 5px;
  background-color: skyblue;
}
</style>
