<template>
    <div class="userDetail_main">
      <el-drawer :visible.sync="recordDetailDialog" direction="rtl" size="600px" @close="closeDrawer"
        :wrapperClosable="false">
        <div slot="title" class="drawer_title flex_alc">
          <span>上传导入excel</span>
        </div>
        <div class="container" v-loading="loadingForm">
          <el-form label-width="120px" label-position="top">
            <el-form-item label="导入excel类型">
                <el-radio-group v-model="form.resource">
                <el-radio label="新增导入"></el-radio>
                <el-radio label="更新导入"></el-radio>
                </el-radio-group>
            </el-form-item>
            <!-- <el-form-item label="上传excel（只能上传一个）">
                <el-upload
                    class="upload-demo"
                    :action="uploadUrl"
                    :on-preview="handlePreview"
                    :on-remove="handleRemove"
                    :before-remove="beforeRemove"
                    
                    multiple
                    :limit="1"
                    :on-exceed="handleExceed"
                    :file-list="fileList">
                    <el-button size="small" type="primary">点击上传</el-button>
                    <div slot="tip" class="el-upload__tip">只能上传excel文件</div>
                </el-upload>
            </el-form-item> -->
          </el-form>
        </div>
      </el-drawer>
    </div>
  </template>
  
  <script>
  import subapi from "@/api/subapi";
  export default {
    props: {},
    components: {},
    data() {
      return {
        recordData: {},
        id: "",
        loadingForm: false,
        recordDetailDialog: false, //用户详情弹窗
        form: {
            resource: '',
        },
        fileList: []
      };
    },
    created() { },
    methods: {
      openDialog() {
        this.recordDetailDialog = true;
        // this.loadingForm = true;
        // subapi._w.activityManage.liveLotteryGetDetail({  }).then((res) => {
        //   this.loadingForm = false;
        //   if (res.err === 0) {
        //     this.recordData = res.data;
        //   } else {
        //     this.$message.error(res.msg);
        //   }
        // });
      },
      closeDrawer() {
        this.recordData = this.$options.data().recordData;
      },
      handleRemove(file, fileList) {
        console.log(file, fileList);
      },
      handlePreview(file) {
        console.log(file);
      },
      handleExceed(files, fileList) {
        this.$message.warning(`当前限制选择 1 个文件，本次选择了 ${files.length} 个文件，共选择了 ${files.length + fileList.length} 个文件`);
      },
      beforeRemove(file, fileList) {
        return this.$confirm(`确定移除 ${ file.name }？`);
      }
    },
  };
  </script>
  
  <style lang="scss" scoped>
  .userDetail_main {
    .drawer_title {
      span {
        font-size: 16px;
        font-weight: 600;
      }
  
      .avatar {
        width: 42px;
        height: 42px;
        margin-left: 20px;
  
        img {
          border-radius: 50%;
        }
      }
    }
  }
  
  ::v-deep .el-drawer {
    .el-drawer__body {
      height: 100%;
    }
  
    .el-drawer__header {
      margin: 0;
      padding: 10px 20px;
    }
  
    .el-form-item {
      margin-bottom: 5px;
    }
  }
  
  .container {
    padding: 20px 24px 70px;
    border-top: 1px solid rgba(0, 0, 0, 0.09);
    overflow: auto;
    height: 100%;
  
    .el-tag {
      margin-right: 5px;
    }
  
    .disableInput {
      width: 100%;
      line-height: 32px;
      border: 1px solid #dcdfe6;
      border-radius: 3px;
      padding: 0 16px;
      font-size: 12px;
      color: #606266;
      word-wrap: break-word;
    }
  }
  </style>
  