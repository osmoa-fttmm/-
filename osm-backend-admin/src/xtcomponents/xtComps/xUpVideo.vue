<template>
  <div>
    <!-- action必选参数, 上传的地址 -->
    <div class="upVideo_main">
      <template v-if="videoList.length > 0">
        <video
          v-for="(item, index) in videoList"
          :key="index"
          :src="item"
          class="videoBox"
          controls="controls"
        ></video>
      </template>
      <el-upload
        class="avatar-uploader"
        accept="video/mp4,video/webm,video/ogg"
        :action="useOss?dataObj.host:action"
        :data="useOss?dataObj:null"
        :before-upload="beforeUpload"
        multiple
        :limit="limit"
        :headers="headers"
        :show-file-list="false"
        :on-exceed="handleExceed"
        :on-success="handleVideoSuccess"
        :on-progress="uploadVideoProcess"
      >
        <el-progress
          v-if="videoFlag"
          type="circle"
          :percentage="videoUploadPercent"
        ></el-progress>
        <div class="loadVideo" v-else>
          <i class="el-icon-plus"></i>
          <p>上传视频</p>
        </div>
      </el-upload>
    </div>
  </div>
</template>

<script>
import { getToken } from "@/utils/auth";
import subapi from "@/api/subapi";
export default {
  name: "XUpVideo",
  props: {
    value: Array,
    action: String,
    text: String,
    useOss: false,
    limit: {
      type: Number,
      default: 3,
    },
    size: {
      type: String,
      default: "middle",
    },
  },
  data() {
    return {
      videoFlag:false,
      videoUploadPercent:0,
      videoList: [],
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
  computed: {},
  created() {},
  mounted() {},
  watch: {
    value(newVal, oldVal) {
      const vm = this;
      vm.videoList = newVal || [];
      vm.init();
    },
  },
  methods: {
    // 上传前
    beforeUpload(file) {
      if (
        [
          "video/mp4",
          "video/ogg",
          "video/flv",
          "video/avi",
          "video/wmv",
          "video/rmvb",
        ].indexOf(file.type) == -1
      ) {
        this.$message.error("请上传正确的视频格式");
        return false;
      }
      let _self = this;
      if(!this.useOss){
        //不使用oss不需要获取策略
        return true;
      }
      return new Promise((resolve, reject) => {
        subapi.oss.policy().then(res => {
          _self.filenamePrev=new Date().getTime()+'_'+Math.ceil(Math.random()*10000)+"_";
          _self.dataObj.policy = res.policy;
          _self.dataObj.signature = res.signature;
          _self.dataObj.OSSAccessKeyId = res.OSSAccessKeyId;
          _self.dataObj.key = res.dir + (_self.filenamePrev)+'${filename}';
          _self.dataObj.dir = res.dir;
          _self.dataObj.host = res.host;
          // _self.dataObj.callback = res.callback;
          resolve(true)
        }).catch(err => {
          reject(false)
        })
      })
    },
    init() {
      const vm = this;
      vm.fileList = [];
      vm.videoList.forEach((ele, idx) => {
        if (idx < vm.limit) {
          if (ele.url) {
            vm.fileList.push(ele);
          } else {
            vm.fileList.push({
              url: ele,
            });
          }
        }
      });
    },
    uploadVideoProcess(event, file, fileList) {
      this.videoFlag = true;
      this.videoUploadPercent = Math.round(file.percentage);
    },
    // 超限提示
    handleExceed(files) {
      const vm = this;
      vm.$message.warning(
        `还可以上传个数为${vm.limit - vm.fileList.length}个，本次选择了 ${
          files.length
        } 个文件，已超出限制个数`
      );
    },
    handleVideoSuccess(res, file, fileList) {
      const vm = this;
      vm.videoFlag = false;
      vm.videoUploadPercent = 0;
      if(this.useOss){
        let url = this.dataObj.host + '/' + this.dataObj.dir + this.filenamePrev + file.name;
        this.videoList.push(url);
        this.$emit("input", this.videoList);
        this.$emit("success", res, file, this.videoList);
      }else{//不使用oss直接获取图片路径
        if (res.err == 0) {
          vm.fileList = fileList;
          const arr = [];
          vm.fileList.forEach((item, idx) => {
            if (item.response) {
              arr.push(item.response.data.url);
            } else {
              arr.push(item.url);
            }
          });
          this.videoList = arr;
          vm.$emit("input", arr);
          vm.$emit("success", res, file, arr);
        }
      }
    },
  },
  components: {},
};
</script>

<style scoped lang="scss">
// .upVideo_main {
//   display: flex;
//   flex-wrap: wrap;
// }
.videoBox {
  width: 180px;
  margin: 0 10px 10px 0;
  object-fit: contain;
  object-position: center;
}
.avatar-uploader {
  display: flex;
  align-items: flex-end;
  margin-bottom: 10px;
  .el-progress{
    height: 120px;
    width: 120px;
  }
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
}
</style>
