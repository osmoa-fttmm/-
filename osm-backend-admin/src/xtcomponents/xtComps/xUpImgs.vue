<template>
  <div class="x-upImgs">
    <div class="img_item">
      <div
        v-for="(ele, index) in imgList"
        :key="ele"
        @mouseover="active = index"
        @mouseout="active = -1"
      >
        <img :src="ele" alt="" />
        <div
          class="img_msk"
          :style="{ display: active == index ? 'block' : '' }"
        >
          <el-button
            class="setBtn"
            type="primary"
            size="mini"
            v-if="isShowDel"
            @click="setCoverImg(ele)"
            >设为封面</el-button
          >
          <el-button
            type="danger"
            size="mini"
            :style="{'top':isShowDel?'65px':'50px'}"
            class="deleteBtn"
            @click="handleRemove(ele)"
            >删除</el-button
          >
        </div>
      </div>
      <el-upload
        class="x-upImgs-upload"
        accept="image/gif,image/jpeg,image/jpg,image/png,image/bmp,image/svg"
        :action="useOss ? dataObj.host : action"
        :data="useOss ? dataObj : null"
        :show-file-list="false"
        :on-success="upSucc"
        :headers="headers"
        multiple
        :before-upload="beforeUpload"
      >
        <i class="el-icon-plus avatar-uploader-icon"></i>
      </el-upload>
    </div>
  </div>
</template>

<script>
// 引入image-conversion图片压缩
const imageConversion = require("image-conversion");
import { getToken } from "@/utils/auth";
import subapi from "@/api/subapi";

export default {
  name: "XUpImgs",
  components: {},
  props: {
    value: Array,
    action: String,
    useOss: false,
    isShowDel:{
      type:Boolean,
      default:true,
    },
    // limit: {
    //   type: Number,
    //   default: 3,
    // },
  },
  data() {
    return {
      active: -1,
      imgList: this.value || [],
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
        vm.imgList = newVal || [];
      },
      immediate: true,
    },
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
      // let _self = this;
      // if(!this.useOss){
      //   //不使用oss不需要获取策略
      //   return true;
      // }
      // return new Promise((resolve, reject) => {
      //   subapi.oss.policy().then(res => {
      //     _self.filenamePrev = new Date().getTime()+'_'+Math.ceil(Math.random()*10000)+"_";
      //     _self.dataObj.policy = res.policy;
      //     _self.dataObj.signature = res.signature;
      //     _self.dataObj.OSSAccessKeyId = res.OSSAccessKeyId;
      //     _self.dataObj.key = res.dir + (_self.filenamePrev)+'${filename}';
      //     _self.dataObj.dir = res.dir;
      //     _self.dataObj.host = res.host;
      //     // _self.dataObj.callback = res.callback;
      //     resolve(true)
      //   }).catch(err => {
      //     console.log(err)
      //     reject(false)
      //   })
      // })
    },
    handleRemove(ele) {
      this.$confirm("确定删除该图?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.imgList = this.imgList.filter((item) => item != ele);
          this.$emit("input", this.imgList);
        })
        .catch(() => {});
    },
    setCoverImg(ele) {
      this.$confirm("确定设置该图为封面?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.$emit("on-setCoverImg", ele);
          this.$message({
            type: "success",
            message: "设置成功!",
          });
        })
        .catch(() => {});
    },
    // handleExceed(files) {
    //   const vm = this;
    //   vm.$message.warning(
    //     `还可以上传个数为${vm.limit - vm.fileList.length}个，本次选择了 ${
    //       files.length
    //     } 个文件，已超出限制个数`
    //   );
    // },
    upSucc(res, file) {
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
      this.imgList.push(url);
      this.$emit("input", this.imgList);
    },
    selectStyle(e) {
      console.log(this.$refs[e]);
    },
  },
};
</script>

<style lang="scss" scoped>
.x-upImgs {
  // display: flex;
  ::v-deep .el-upload {
    border: 1px dashed #d9d9d9;
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
  }
  .img_item {
    display: flex;
    flex-wrap: wrap;
    > div {
      position: relative;
      width: 120px;
      height: 120px;
      margin: 0 8px 8px 0;
      flex-shrink: 0;
    }
    img {
      width: 120px;
      height: 120px;
      display: block;
      object-fit: contain;
    }
    .img_msk {
      position: absolute;
      display: none;
      width: 100%;
      height: 100%;
      top: 0;
      left: 0;
      background-color: rgba(0, 0, 0, 0.3);
    }
  }
  .x-upImgs-upload .el-upload:hover {
    border-color: #409eff;
  }
  .avatar-uploader-icon {
    font-size: 28px;
    color: #8c939d;
    width: 120px;
    height: 120px;
    line-height: 120px;
    text-align: center;
  }
  .avatar {
    width: 120px;
    height: 120px;
    display: block;
  }
  .setBtn {
    position: absolute;
    top: 28px;
    left: 18px;
  }
  .deleteBtn {
    margin-left: 0;
    position: absolute;
    top: 65px;
    left: 32px;
  }
}
</style>
