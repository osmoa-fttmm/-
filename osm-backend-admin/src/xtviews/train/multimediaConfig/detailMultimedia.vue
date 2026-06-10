<template>
    <div class="goods_main">
        <div class="title">多媒体资源配置</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button plain size="medium " @click="closeForm" icon="el-icon-back"
                    type="primary">返回多媒体列表</el-button>
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="13">
                        <el-form-item label="名称" prop="multimediatitle">
                            <el-input disabled size="small" v-model="form.multimediatitle" class="form_input"
                                placeholder="暂无名称">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="备注" prop="remark">
                            <el-input disabled type="textarea" :rows="2" size="small" v-model="form.remark" class="form_input"
                                placeholder="暂无备注">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="多媒体资源类型" prop="type">
                            <el-radio-group disabled v-model="form.type">
                                <el-radio :label="1">视频</el-radio>
                                <el-radio :label="2">直播</el-radio>
                                <el-radio :label="3">图片</el-radio>
                                <el-radio :label="4">富文本</el-radio>
                                <el-radio :label="5">多图片</el-radio>
                            </el-radio-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" v-if="form.type == 1">
                        <el-form-item label="视频">
                            <!-- <SingleVideo :isShowDel="false" :action="action" @input="upSingleVideoSuccess($event)" :value="form.videoUrl" /> -->
                            <video :src="form.videoUrl" controls width="750" height="500"></video>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" v-if="form.type == 2">
                        <el-form-item label="直播地址">
                            <el-input disabled size="small" v-model="form.liveUrl" class="form_input" placeholder="请输入直播地址">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" v-if="form.type == 3">
                        <el-form-item label="单图片">
                            <UpAvatar :isShowDel="false" :action="action" @input="upAvatarSuccess($event)" :value="form.imgUrl" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" v-if="form.type == 4">
                        <el-form-item label="富文本">
                            <template>

                                <x-editor editorClass="multimediaRichText" v-model="form.richText"
                                    :isClear="isClear"></x-editor>
                            </template>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" v-if="form.type == 5">
                        <el-form-item label="多图片">
                            <UpImgs  :action="action" limit="9" :isShowDel="true" @input="upImgSuccess($event)"
                                :value="form.imgList" @on-setCoverImg="setCoverImg" />
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
            <el-dialog :visible.sync="imgDialog" custom-class="imgDialog" width="450px">
                <img style="width: 375px; height: 812px; margin: 0 auto" src="../../../assets/imgs/example.png" alt="" />
            </el-dialog>
        </div>
    </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import xEditor from "@/xtcomponents/xtComps/xEditor";
import SingleVideo from "@/xtcomponents/xtComps/SingleVideo";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import UpImgs from "@/xtcomponents/xtComps/xUpImgs";

export default {
    props: {
        actParams: {
            type: Object,
            default: {},
        },
    },
    data() {
        return {
            form: {
                type: 1,
                multimediatitle: "",
                remark: "",
                videoUrl: "",
                liveUrl: "",
                imgUrl: "",
                richText: "",
                imgList: [],
                coverImage: "",
            },
            id: "",
            action: "",
            loading: false,
            isFooter: false,
            imgDialog: false,
            isClear: false,
            boxLoading: false,
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                multimediatitle: [{ required: true, message: "请输入多媒体资源名称" }],
                type: [{ required: true, message: "请选择资源类型" }],
                empty: [],
            };
        },
    },
    created() {
        this.init();
    },
    watch: {},
    methods: {
        init() {
            if (this.actParams.id !== "s") {
                this.form.id = this.actParams.id;
                this.getMultimediaDetail();
            }
            this.action = this.$baseUrl + "core/sys/upload";
        },
        // 获取多媒体资源详情
        getMultimediaDetail() {
            this.boxLoading = true;
            subapi._w.trainManage
                .getMultimediaDetail({ id: this.form.id })
                .then((res) => {
                    if (res.err === 0) {
                        let rs = res.data;
       
                        this.form.multimediatitle = rs.title;
                        this.form.remark = rs.remark;
                        this.form.type = parseInt(rs.type);
                        if (rs.type == '1') {
                            this.form.videoUrl = rs.content;
                        }
                        if (rs.type == '2') {
                            this.form.liveUrl = rs.content;
                        }
                        if (rs.type == '3') {
                            this.form.imgUrl = rs.content;
                        }
                        if (rs.type == '4') {
                            this.form.richText = rs.content;
                        }
                        if (rs.type == '5') {
                            this.form.imgList = rs.content.split(",");
                            this.form.coverImage = rs.coverImage;
                        }

                        this.boxLoading = false;
                    }
       

                });

        },

        // 单视频上传
        upSingleVideoSuccess(e) {
            this.form.videoUrl = e;
        },
        //单图片上传成功
        upAvatarSuccess(e) {
            this.form.imgUrl = e;
        },
        // 多图片上传成功
        upImgSuccess(e) {
            this.form.imgList = e;
            if (!e.includes(this.form.coverImage)) {
                this.form.coverImage = "";
            }
        },
        //设置封面
        setCoverImg(url) {
            this.form.coverImage = url;
        },
        closeForm() {
            // 清除视频、直播、图片、富文本
            this.form.videoUrl = "";
            this.form.liveUrl = "";
            this.form.imgUrl = "";
            this.form.richText = "";
            this.form.imgList = [];
            this.$emit("closeForm", true);
        },
    },
    components: {
        xEditor,
        SingleVideo,
        UpAvatar,
        UpImgs
    },
};
</script>
  
<style scoped lang="scss">
.goods_main {
    padding: 0 28px;

    .title {
        padding: 10px 0;
    }

    .tab_header {
        padding-bottom: 15px;
        margin-bottom: 10px;
        border-bottom: 1px solid #dcdfe6;
    }

    .el-form-item {
        margin-bottom: 10px;
    }

    .container {
        padding: 20px 30px 0;
        background-color: #fff;
        height: calc(100vh - 130px);
        position: relative;

        .form_input {
            width: 80%;
        }

        .head {
            text-align: left;
            padding-right: 30px;
            margin-top: 20px;
            width: 100%;
            height: 80px;
            line-height: 64px;
            border-top: 1px solid #dcdfe6;
        }

        .footer {
            text-align: left;
            padding-right: 30px;
            margin-top: 20px;
            width: 100%;
            height: 80px;
            line-height: 64px;
            border-top: 1px solid #dcdfe6;
        }

        ::v-deep .imgDialog {
            .el-dialog__header {
                background-color: #fff !important;
            }
        }
    }
}
</style>
  