/**
  投稿详情
 */
<template>
  <div>
    <!-- 稿件详情 -->
    <el-drawer
      title="稿件详情"
      :visible.sync="contributeDetailDialog"
      direction="rtl"
      size="30%"
      :wrapperClosable="false"
      :destroy-on-close="true"
    >
      <div class="container">
        <el-form ref="ruleForm" label-width="120px" label-position="top" v-loading="formLoading">
          <el-form-item
            v-for="(item, idx) in fieldList"
            :key="'look-' + idx"
            :label="item.name + ' :'"
          >
            <!-- 单图 -->
            <div v-if="item.dataType == 'pic'">
              <el-image
                style="width: 190px; height: 250px"
                :src="manuscriptDetail[item.key]"
                :z-index="9999"
                :preview-src-list="[manuscriptDetail[item.key]]"
              >
              </el-image>
              <!-- <img loading="lazy" :src="manuscriptDetail[item.key]" /> -->
            </div>
            <!-- 多图 -->
            <div v-else-if="item.dataType == 'pics'" class="mediaList">
              <el-image
                v-for="(item2, idx2) in manuscriptDetail[item.key]"
                :key="'itemVid-' + idx2"
                :src="item2"
                :z-index="9999"
                :preview-src-list="manuscriptDetail[item.key]"
              >
              </el-image>
            </div>
            <div v-else-if="item.dataType == 'format'">
              <span v-if="item.showType == 'tag'">
                <el-tag
                  v-for="(ele, index) in item.formatter(
                    manuscriptDetail[item.key]
                  )"
                  :key="index"
                  >{{ ele }}</el-tag
                >
              </span>
              <span v-else>
                {{ item.formatter(manuscriptDetail[item.key]) }}
              </span>
            </div>
            <!-- 视频 -->
            <div v-else-if="item.dataType == 'video'" class="mediaList">
              <div
                class="video_item"
                v-for="item2 in manuscriptDetail[item.key]"
                :key="item2"
              >
                <video
                  v-if="manuscriptDetail[item.key]"
                  controls
                  :src="item2"
                ></video>
              </div>
            </div>
            <div v-else v-html="sanitizeHtml(manuscriptDetail[item.key])"></div>
          </el-form-item>
        </el-form>
      </div>
    </el-drawer>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import { isJsonObj } from "@/utils/utils";
export default {
  props: {},
  components: {},
  data() {
    return {
      manuscriptDetail: {},
      id: "",
      formLoading:false,
      loading: false, //按钮loading
      contributeDetailDialog: false, //投稿详情弹窗
      themeData: {},
      productList: {}, //产品数据
    };
  },
  watch: {
  },
  computed: {
    fieldList() {
      let arr = [
        { name: "标题", key: "title" },
        { name: "封面", key: "coverImage", dataType: "pic" },
        { name: "图片", key: "picture", dataType: "pics" },
        // { name: "小程序分享图", key: "coverPicture", dataType: "pic" },
        // { name: "小程序分享海报标题", key: "posterTitle" },
        // { name: "小程序分享海报图", key: "posterPicture", dataType: "pic" },
        { name: "正文", key: "content" },
        { name: "视频", key: "video", dataType: "video" },
        {
          name: "标签",
          key: "themeIdList",
          dataType: "format",
          showType: "tag",
          formatter: (row) => {
            if (row) {
              let arr = [];
              for (let item of row) {
                if (this.themeData[item]) {
                  arr.push(this.themeData[item]);
                }
              }
              return arr;
            } else {
              return [];
            }
          },
        },
        {
          name: "关联产品",
          key: "productIdList",
          dataType: "format",
          showType: "tag",
          formatter: (row) => {
            if (row) {
              let arr = [];
              for (let item of row) {
                if (item) {
                  arr.push(this.productList[item]);
                }
              }
              return arr;
            } else {
              return [];
            }
          },
        },
        // {
        //   name: "小程序分享图",
        //   key: "coverPicture",
        //   dataType: "pic",
        //   formatter: (row) => {
        //     if (row) {
        //       return row.coverPicture;
        //     } else {
        //       return row.coverImage;
        //     }
        //   },
        // },
        {
          name: "用户昵称",
          key: "fans",
          dataType: "format",
          formatter: (row) => {
            if (row) {
              return decodeURIComponent(row.nickName);
            } else {
              return "无";
            }
          },
        },
        {
          name: "用户头衔",
          key: "titleTag",
          dataType: "format",
          showType: "tag",
          formatter: (row) => {
            if (row) {
              let arr = [row.name];
              return arr;
            } else {
              return ["暂无"];
            }
          },
        },
      ];
      return arr;
    },
  },
  created() {
    this.getThemeList();
    this.getProList();
  },
  methods: {
    // 获取投稿详情
    openDialog(val) {
      this.id = val;
      this.contributeDetailDialog = true;
      this.formLoading = true;
      subapi._w.contents.getContributesDetail({ id: val }).then((res) => {
        if (res.err === 0) {
          this.manuscriptDetail = res.data;
          //视频
          if (this.manuscriptDetail.video) {
            let isJson = this.isJsonObj(this.manuscriptDetail.video);
            if (isJson) {
              let arr = [];
              let video = JSON.parse(this.manuscriptDetail.video);
              for (let item of video) {
                arr.push(item.url);
              }
              this.manuscriptDetail.video = arr;
            } else {
              this.manuscriptDetail.video = this.manuscriptDetail.video.split(
                ","
              );
            }
          }
          //图片
          if (this.manuscriptDetail.picture) {
            this.manuscriptDetail.picture = this.manuscriptDetail.picture.split(
              ","
            );
          }
          if (!this.manuscriptDetail.coverImage) {
            this.manuscriptDetail.coverImage =
              this.manuscriptDetail.picture[0] || "";
          }
          this.formLoading = false;
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    // 获取标签数据
    getThemeList() {
      subapi._w.contents.getTheme({}).then((res) => {
        if (res.err === 0) {
          let obj = {};
          let rs = res.data.list;
          if (res.data.total > 0) {
            rs.forEach((ele) => {
              obj[ele.id] = ele.themeName;
            });
          }
          this.themeData = obj;
        }
      });
    },
    // 获取产品数据
    getProList() {
      subapi._w.contents.getProductList({}).then((res) => {
        if (res.err === 0) {
          let obj = {};
          let rs = res.data.list;
          if (res.data.total > 0) {
            rs.forEach((ele) => {
              obj[ele.id] = ele.title;
            });
          }
          this.productList = obj;
        }
      });
    },
    // 时间处理
    fdTime(date) {
      return formatDateTime(date);
    },
    sanitizeHtml(html) {
      if (!html) return ''
      // 移除 script/iframe/object/embed 标签及事件属性，保留常规富文本标签
      return html
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
        .replace(/<object[\s\S]*?<\/object>/gi, '')
        .replace(/<embed[\s\S]*?>/gi, '')
        .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
        .replace(/on\w+\s*=\s*\S+/gi, '')
        .replace(/javascript\s*:/gi, '')
    },
    isJsonObj,
  },
};
</script>

<style lang="scss" scoped>
.el-tag {
  margin-right: 5px;
}
::v-deep .el-drawer {
  .el-drawer__body {
    height: 100%;
  }
  .el-drawer__header {
    margin-bottom: 20px;
  }
  .footer_box {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 70px;
    background-color: #fff;
    text-align: center;
    border-top: 1px solid rgba(0, 0, 0, 0.09);
    padding-top: 10px;
  }
}
.container {
  height: 100%;
  padding: 20px 24px 70px;
  border-top: 1px solid rgba(0, 0, 0, 0.09);
  overflow: auto;
  .el-select {
    width: 100%;
  }
  .mediaList {
    display: flex;
    flex-wrap: wrap;
    .el-image {
      width: 130px;
      height: 170px;
      margin-right: 6px;
      margin-bottom: 6px;
    }
    .video_item {
      width: 200px;
      video {
        width: 100%;
        height: 100%;
        object-fit: contain;
        object-position: center;
      }
    }
  }
  &::-webkit-scrollbar {
    /*滚动条整体样式*/
    width: 10px; /*高宽分别对应横竖滚动条的尺寸*/
    height: 1px;
  }
  &::-webkit-scrollbar-thumb {
    /*滚动条里面小方块*/
    border-radius: 10px;
    box-shadow: inset 0 0 5px rgba(0, 0, 0, 0.1);
    background: #eee;
  }
  &::-webkit-scrollbar-track {
    /*滚动条里面轨道*/
    box-shadow: inset 0 0 5px rgba(0, 0, 0, 0.1);
    border-radius: 10px;
    background: #fafafa;
  }
}
</style>
