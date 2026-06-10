<template>
  <div class="x-upFile"><!--  :class="[size,pos]" -->
    <el-upload
      class="x-upFile-uploader"
      drag
      :action="action"
      :file-list="fileList"
      :headers="headers"
      :limit="limit"
      :multiple="false"
      :on-change="handleChange"
      :on-success="uploadSuc"
      :on-remove="handleRemove"
    >
      <i class="el-icon-upload" />
      <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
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
  name: 'XUpFile',
  components: {

  },
  props: {
    value: Array,
    action: String,
    pos: {
      type: String,
      default: 'center'
    },
    limit: {
      type: Number,
      default: 1
    },
    size: {
      type: String,
      default: 'middle'
    }
  },
  data() {
    return {
      headers: {
        'Authorization': 'Bearer ' + getToken()
      },
      list: this.value || []
    }
  },
  watch: {
    value(newVal, oldVal) {
      const vm = this
      vm.list = newVal || []
      vm.init()
    }
  },
  mounted() {

  },
  created() {
    this.init()
  },
  methods: {
    init() {
      const vm = this
      vm.fileList = []
      vm.list.forEach((ele, idx) => {
        if (idx < vm.limit) {
          if (ele.url) {
            vm.fileList.push(ele)
          } else {
            vm.fileList.push({
              'url': ele
            })
          }
        }
      })
      this.$forceUpdate()
    },

    handleChange(file, fileList){
      if(file.status === 'ready'){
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
    uploadSuc(res, file , fileList){
      let vm = this;
      if(res.err == 0){
        vm.disabled = false;
        vm.$emit('on-success', res,file,fileList);
      }
    },

    handleRemove(file, fileList){
      let vm = this;
      vm.$emit('on-remove', file, fileList);
    }

  }
}
</script>

<style lang="scss" scoped>
  .x-upFile{

  }
</style>
