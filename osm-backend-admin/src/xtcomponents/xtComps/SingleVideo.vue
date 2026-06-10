<template>
  <div>
    <!-- action必选参数, 上传的地址 -->
    <div class="upVideo_main">
      <el-upload
        class="avatar-uploader"
        accept="video/mp4,video/webm,video/ogg"
        :action="useOss ? dataObj.host : action"
        :data="useOss ? dataObj : null"
        :headers="headers"
        :before-upload="beforeUpload"
        :show-file-list="false"
        :on-success="handleVideoSuccess"
        :on-progress="uploadVideoProcess"
      >
        <div v-if="videoUrl" class="videoBox">
          <video :src="videoUrl" controls></video>
          <i class="el-icon-error deleteVideo" @click.stop="handleRemove"></i>
        </div>
        <div class="loadVideo" v-else>
          <el-progress
            v-if="videoFlag"
            type="circle"
            :percentage="videoUploadPercent"
          ></el-progress>
          <div v-else>
            <i class="el-icon-plus"></i>
            <p>上传视频</p>
          </div>
        </div>
      </el-upload>
    </div>
  </div>
</template>

<script>
import { getToken } from "@/utils/auth";
import subapi from "@/api/subapi";
export default {
  name: "SingleVideo",
  props: {
    value: "",
    action: String,
    useOss: false,
  },
  data() {
    return {
      videoUrl: "",
      videoFlag: false,
      videoUploadPercent: 0,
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
  computed: {},
  created() {},
  mounted() {},
  watch: {
    value: {
      handler(newVal) {
        const vm = this;
        vm.videoUrl = newVal;
      },
      immediate: true,
    },
  },
  methods: {
    beforeUpload(file) {
      let _self = this;
      if (!this.useOss) {
        //不使用oss不需要获取策略
        return true;
      }
      return new Promise((resolve, reject) => {
        subapi.oss
          .policy()
          .then((res) => {
            _self.filenamePrev =
              new Date().getTime() +
              "_" +
              Math.ceil(Math.random() * 10000) +
              "_";
            _self.dataObj.policy = res.policy;
            _self.dataObj.signature = res.signature;
            _self.dataObj.OSSAccessKeyId = res.OSSAccessKeyId;
            _self.dataObj.key = res.dir + _self.filenamePrev + "${filename}";
            _self.dataObj.dir = res.dir;
            _self.dataObj.host = res.host;
            // _self.dataObj.callback = res.callback;
            resolve(true);
          })
          .catch((err) => {
            reject(false);
          });
      });
    },
    handleRemove() {
      this.$confirm("确定删除该视频?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.videoUrl = "";
          this.$emit("input", "");
        })
        .catch(() => {});
    },
    uploadVideoProcess(event, file, fileList) {
      this.videoFlag = true;
      this.videoUploadPercent = Number(file.percentage.toFixed(0));
    },
    handleVideoSuccess(res, file) {
      let url =
        this.dataObj.host +
        "/" +
        this.dataObj.dir +
        this.filenamePrev +
        file.name;
      if (!this.useOss) {
        //不使用oss直接获取图片路径
        url = res.data;
      }
      this.videoFlag = false;
      this.videoUploadPercent = 0;
      this.videoUrl = url;
      this.$emit("input", this.videoUrl);
    },
  },
  components: {},
};
</script>

<style scoped lang="scss">
.upVideo_main {
  display: flex;
  flex-wrap: wrap;
  .videoBox {
    position: relative;
    width: 180px;
    object-fit: contain;
    object-position: center;
    .deleteVideo {
      color: #f56c6c;
      position: absolute;
      font-size: 20px;
      top: -8px;
      right: -8px;
    }
    video {
      width: 100%;
    }
  }
}
.avatar-uploader {
  display: flex;
  align-items: flex-end;
  margin-bottom: 10px;
}
.loadVideo {
  height: 120px;
  width: 120px;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  .el-icon-plus {
    font-size: 22px;
    margin-top: 30px;
  }
  ::v-deep .el-progress-circle {
    height: 110px !important;
    width: 100px !important;
    margin-top: 9px;
  }
}
</style>
