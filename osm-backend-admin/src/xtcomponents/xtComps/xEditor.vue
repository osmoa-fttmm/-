<template>
  <div class="x-editor">
    <div :id="editorClass"></div>
  </div>
</template>

<script>
import { getToken } from "@/utils/auth";
import actions from "@/utils/up-cfg";
import E from "wangeditor";

export default {
  name: "x-editor",
  props: {
    value: {
      type: String,
      default: "",
    },
    editorClass: {
      type: String,
      default: "editor",
    },
    isClear: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      headers: {
        Authorization: "Bearer " + getToken(),
      },
      editor: null,
      info_: null,
    };
  },
  model: {
    prop: "value",
    event: "change",
  },
  watch: {
    isClear() {
      this.editor.txt.clear();
      this.info_ = null;
    },
    // isClear(val) {
    //   // 触发清除文本域内容
    //   if (val) {
    //     this.editor.txt.clear();
    //     this.info_ = null;
    //   }
    // },
    value: function (value) {
      if (value !== this.editor.txt.html()) {
        this.editor.txt.html(this.value);
      }
    },
    //value为编辑框输入的内容，这里我监听了一下值，当父组件调用得时候，如果给value赋值了，子组件将会显示父组件赋给的值
  },
  methods: {
    init() {
      let vm = this;
    },
    seteditor() {
      let vm = this;
      this.editor = new E(`#${this.editorClass}`);
      this.editor.config.uploadImgShowBase64 = true; // base 64 存储图片
      this.editor.config.uploadImgServer = actions.actionPic; // 配置服务器端地址
      this.editor.config.uploadImgHeaders = vm.headers; // 自定义 header
      this.editor.config.uploadFileName = "file"; // 后端接受上传文件的参数名
      this.editor.config.height = 400;
      this.editor.config.uploadImgMaxSize = 20 * 1024 * 1024; // 将图片大小限制为 20M
      this.editor.config.uploadImgMaxLength = 1; // 限制一次最多上传 3 张图片
      this.editor.config.uploadImgTimeout = 3 * 60 * 1000; // 设置超时时间
      // 配置菜单
      this.editor.config.menus = [
        "head", // 标题
        "bold", // 粗体
        "fontSize", // 字号
        "fontName", // 字体
        "italic", // 斜体
        "underline", // 下划线
        "strikeThrough", // 删除线
        "foreColor", // 文字颜色
        "backColor", // 背景颜色
        "link", // 插入链接
        "list", // 列表
        "justify", // 对齐方式
        "quote", // 引用
        "emoticon", // 表情
        "image", // 插入图片
        "table", // 表格
        "video", // 插入视频
        "code", // 插入代码
        "undo", // 撤销
        "redo", // 重复
        "fullscreen", // 全屏
      ];
      /* this.editor.config.colors = [
        '#000000',
        '#eeece0',
        '#1c487f',
        '#4d80bf',
        '#c24f4a',
        '#8baa4a',
        '#7b5ba1',
        '#46acc8',
        '#f9963b',
        '#ffffff'
      ] */

      this.editor.config.uploadImgHooks = {
        fail: (xhr, editor, result) => {
          // 插入图片失败回调
          console.log(xhr, editor, result);
        },
        success: (xhr, editor, result) => {
          // 图片上传成功回调
        },
        timeout: (xhr, editor) => {
          // 网络超时的回调
        },
        error: (xhr, editor) => {
          // 图片上传错误的回调
        },
        customInsert: (insertImg, res, editor) => {
          // 图片上传成功，插入图片的回调
          //res为上传图片成功的时候返回的数据，这里我打印了一下发现后台返回的是data：[{url:"路径的形式"},...]
          // console.log(res.data[0].url)
          //insertImg()为插入图片的函数
          //循环插入图片
          //for (let i = 0; i < 1; i++) {
          // let url = res.data.url;
          // insertImg(url)
          // }
          if (res.err === 0) {
            // let url = actions.prefixPic + res.data[0];
            let url = res.data;
            insertImg(url);
          }
        },
      };
      this.editor.config.onchange = (html) => {
        this.info_ = html; // 绑定当前逐渐地值
        this.$emit("change", this.info_); // 将内容同步到父组件中
      };
      this.editor.config.zIndex = 100;
      // 创建富文本编辑器
      this.editor.create();
    },
  },
  mounted() {
    let vm = this;
    vm.seteditor();
    vm.editor.txt.html(this.value);
  },
  created() {
    this.init();
  },
};
</script>

<style lang="scss" scoped>
// .x-editor {
//   height: 400px;
// }
.x-upAvatar {
  width: 100%;
  display: flex;
  justify-content: center;
  .x-upAvatar-uploader {
    display: inline-block;
    ::v-deep .el-upload {
      border: 1px dashed #d9d9d9;
      border-radius: 6px;
      cursor: pointer;
      position: relative;
      overflow: hidden;
      &:hover {
        border-color: #409eff;
      }
    }
    .el-upload__tip {
      text-align: center;
      color: #68c4d1;
      margin-top: 5px;
      height: 20px;
    }
  }
  .x-upAvatar-uploader-icon {
    font-size: 28px;
    color: #8c939d;
    width: 120px;
    height: 120px;
    line-height: 120px;
    text-align: center;
  }
  .x-upAvatar-img {
    width: 120px;
    height: 120px;
    display: block;
    object-fit: cover;
    object-position: center;
  }
  &.small {
    .x-upAvatar-uploader-icon {
      font-size: 24px;
      width: 80px;
      height: 80px;
      line-height: 80px;
    }
    .x-upAvatar-img {
      width: 80px;
      height: 80px;
    }
  }
  &.large {
    .x-upAvatar-uploader-icon {
      font-size: 24px;
      width: 170px;
      height: 170px;
      line-height: 170px;
    }
    .x-upAvatar-img {
      width: 170px;
      height: 170px;
    }
  }
  &.left {
    justify-content: left;
  }
  &.right {
    justify-content: right;
  }
}
</style>