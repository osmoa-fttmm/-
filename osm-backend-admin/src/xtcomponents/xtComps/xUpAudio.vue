<template>
  <div class="x-upAudio" :class="[size, addHide ? 'hide' : '']">
    <!-- :on-preview="handlePreview" -->
    <el-upload class="audio-uploader" accept="audio/*" :action="useOss?dataObj.host:action" :data="useOss?dataObj:null" :show-file-list="false" :on-success="upSucc" :headers="headers"
      :before-upload="beforeUpload">
      <audio v-if="imageUrl" controls style='max-width: 300px;'>
        <source :src="imageUrl" type="audio/mpeg">
        您的浏览器不支持audio元素。
      </audio>
      <i v-if="imageUrl" class="el-icon-error deleteAvatar" @click.stop="handleRemove"></i>
      <i v-else class="el-icon-plus avatar-uploader-icon"></i>
    </el-upload>
  </div>
</template>

<script>
import { getToken } from "@/utils/auth";
import subapi from "@/api/subapi";

export default {
  name: "xUpAudio",
  components: {},
  props: {
    value: String,
    action: String,
    useOss: {
      type: Boolean,
      default: false,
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
        policy: "",
        signature: "",
        key: "",
        OSSAccessKeyId: "",
        dir: "",
        host: "",
        // callback:'',
      },
    };
  },
  watch: {
    value: {
      handler(newVal) {
        const vm = this;
        vm.imageUrl = newVal;
      },
      immediate: true,
    },
  },
  mounted() {},
  created() {},
  methods: {
    beforeUpload(file) {
      const isLt20M = file.size / 1024 / 1024 < 1;
      if (!isLt20M) {
        this.$message.error("上传音乐大小不能超过 1MB!");
      }
      return isLt20M;
    },
    handleRemove() {
      this.$confirm("确定删除该音乐?", "提示", {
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
      let url =
        this.dataObj.host +
        "/" +
        this.dataObj.dir +
        this.filenamePrev +
        file.name;
      if (!this.useOss) {
        //不使用oss直接获取音乐路径
        url = res.data;
      }
      this.imageUrl = url;
      this.$emit("input", this.imageUrl);
    },
  },
};
</script>

<style lang="scss" scoped>
.x-upAudio {

  .avatar-uploader-icon {
    font-size: 28px;
    color: #8c939d;
    width: 160px;
    height: 160px;
    line-height: 160px;
    text-align: center;
    border: 1px dashed #d9d9d9;
    border-radius: 6px;
    cursor: pointer;
    transition: color 0.3s ease;
  }

  .avatar {
    width: 160px;
    height: 160px;
    display: block;
  }

  .deleteAvatar {
    position: absolute;
    right: 0;
    top: 0;
    font-size: 20px;
    color: #8c939d;
    cursor: pointer;
    transition: color 0.3s ease;
  }

  .avatar-uploader-icon:hover {
    color: #409eff;
  }

  .deleteAvatar:hover {
    color: #f56c6c;
  }

  .hide {
    display: none;
  }
}
</style>
