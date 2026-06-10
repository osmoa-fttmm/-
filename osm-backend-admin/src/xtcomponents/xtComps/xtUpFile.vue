<template>
  <div class="x-upFile"><!--  :class="[size,pos]" -->
    <el-upload
      class="upload-demo"
      :class="{disabled:disabled}"
      :action="action"
      :headers="headers"
      :disabled="disabled"
      :before-upload="beforeUpload"
      :on-preview="handlePreview"
      :on-change="handleChange"
      :on-success="uploadSuc"
      multiple>
      <el-button v-if="uploadType == 'img'" size="mini" type="primary">本地上传</el-button>
      <el-button v-else-if="uploadType == 'file'" size="mini" type="primary">上传文件</el-button>
      <el-button v-else-if="uploadType == 'update'" size="mini" type="primary">导入修改</el-button>
      <el-button v-else size="mini" type="primary">批量导入</el-button>
      <!-- <div class="list">
        <div class="item" v-for="(item,idx) in fileList" :key="`file${idx}`">{{item.name}}</div>
      </div> -->
      <!-- <div class="el-upload__tip" slot="tip">只能上传jpg/png文件，且不超过500kb</div> -->
    </el-upload>
  </div>
</template>

<script>

import { mapGetters } from 'vuex'
import { getToken } from '@/utils/auth'

export default {
  name: 'x-upFile',
  props:{
    value: Array,
    action: String,
    pos: { 
      type: String,
      default: 'center',
    },
    limit: {
      type: Number,
      default: 3,
    },
    size :{ 
      type: String,
      default: 'middle',
    },
    uploadType: {
      type: String,
      default: 'export'
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  components: {
    
  },
  data () {
    return {
      headers:{
        'Authorization':"Bearer "+getToken()
      },
      list: this.value || [],
      // disabled: false,
      loading: null
    }
  },
  watch:{
    value(newVal,oldVal){
      let vm = this;
      vm.list = newVal || [];
      vm.init();
    },
  },
  methods: {
    init(){
      let vm =this;
      vm.fileList = [];
      vm.list.forEach((ele,idx) => {
        if(idx < vm.limit){
          if(ele.url){
            vm.fileList.push(ele)
          }
          else{
            vm.fileList.push({
              "url":ele
            })
          }
        }
      });
      this.$forceUpdate()
    },
    beforeUpload(file){
      // if(this.uploadType == 'file' && file.name.indexOf('.pdf') == -1){
      //   this.$message.error('请上传pdf文件');
      //   return false;
      // }
    },
    handlePreview(file){
      let vm = this;
      vm.disabled = true;
    },
    progress(){
      let _text;
      if(this.uploadType == 'export'){
        _text = '导入中…'
      }else{
        _text = '上传中…'
      }
      this.loading = this.$loading({
        lock: true,
        text: _text,
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0, 0.6)'
      });
    },
    handleChange(file, fileList){
      if(file.status === 'ready'){
        // if(this.uploadType == 'file' && file.name.indexOf('.pdf') == -1){
        //   this.$message.error('请上传pdf文件');
        //   return false;
        // }
        let _text;
        if(this.uploadType == 'export'){
          _text = '导入中…'
        }else{
          _text = '上传中…'
        }
        this.loading = this.$loading({
          lock: true,
          text: _text,
          spinner: 'el-icon-loading',
          background: 'rgba(0, 0, 0, 0.6)'
        });
      }else if(file.status === 'success'){
        this.loading.close();
      }
    },
    uploadSuc(res, file){
      let vm = this;
      if(res.err == 0){
        vm.disabled = false;
        vm.$emit('on-success', res,file.response.data.url);
      }
    },
  },
  mounted () {
    
  },
  created () {
    this.init();
  }
}
</script>

<style lang="scss" scoped>
  ::v-deep.el-upload-list{
    display: none;
  }
  ::v-deep.upload-demo{
    .el-button{
      padding: 10px 20px;
    }
    &.disabled{
      .el-button{
        background: #ccc;
        border-color: #ccc;
      }
    }
  }
</style>