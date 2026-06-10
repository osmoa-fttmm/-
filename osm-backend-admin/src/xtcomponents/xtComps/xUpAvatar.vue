<template>
  <div class="x-upImgs" :class="[size, addHide ? 'hide' : '']">
    <!-- :on-preview="handlePreview" -->
    <el-upload
      class="avatar-uploader"
      accept="image/gif,image/jpeg,image/jpg,image/png,image/bmp,image/svg"
      :action="useOss?dataObj.host:action"
      :data="useOss?dataObj:null"
      :show-file-list="false"
      :on-success="upSucc"
      :headers="headers"
      :before-upload="beforeUpload"
    >
      <img v-if="imageUrl" :src="imageUrl" class="avatar" />
      <i
        v-if="imageUrl"
        class="el-icon-error deleteAvatar"
        @click.stop="handleRemove"
      ></i>
      <i v-else class="el-icon-plus avatar-uploader-icon"></i>
    </el-upload>
  </div>
</template>

<script>
      // :before-upload="beforeUpload"
// 引入image-conversion图片压缩
const imageConversion = require("image-conversion");
import { getToken } from "@/utils/auth"; 
import subapi from "@/api/subapi";

export default {
  name: "XUpAvatar",
  components: {},
  props: {
    value: String,
    action: String,
    useOss: {
      type:Boolean,
      default:false,
    },
    size: {
      type: String,
      default: "middle",
    },
  },
  data() {
    return {
      imageUrl: "",
      addHide: false,
      headers: {
        Authorization: "Bearer " + getToken(),
      },
      dataObj: {
        policy: '',
        signature: '',
        key: '',
        OSSAccessKeyId: '',
        dir: '',
        host: '',
        // callback:'',
      }
    };
  },
  watch: {
    value:{
      handler(newVal) {
        const vm = this;
        vm.imageUrl = newVal;
      },
      immediate: true,
    }
  },
  mounted() {},
  created() {},
  methods: {
    beforeUpload(file) {
      const isLt20M = file.size / 1024 / 1024 < 20;
      if (!isLt20M) {
        this.$message.error('上传图片大小不能超过 20MB!');
      }
      return isLt20M;
    },
    handleRemove() {
      this.$confirm("确定删除该图?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.imageUrl = "";
          this.$emit("input", "");
        })
        .catch(() => {});
    },
    upSucc(res, file) {
      let url = this.dataObj.host + '/' + this.dataObj.dir + this.filenamePrev + file.name;
      if(!this.useOss){
        //不使用oss直接获取图片路径
        url = res.data;
      }
      this.imageUrl = url;
      this.$emit("input", this.imageUrl);
    }
  },
};
</script>

<style lang="scss" scoped>
.x-upImgs {
  width: 160px;
  height: 160px;
  position: relative;
  .avatar-uploader {
    height: 160px;
    border: 1px dashed #d9d9d9;
    border-radius: 6px;
    cursor: pointer;
    overflow: hidden;
  }
  .deleteAvatar {
    color: #F56C6C;
    position: absolute;
    font-size: 20px;
    top: -8px;
    right: -8px;
  }
  .avatar-uploader .el-upload:hover {
    border-color: #409eff;
  }
  .avatar-uploader-icon {
    font-size: 28px;
    color: #8c939d;
    width: 160px;
    height: 160px;
    line-height: 160px;
    text-align: center;
  }
  .avatar {
    width: 160px;
    height: 160px;
    display: block;
    object-fit: contain;
  }
}
</style>
