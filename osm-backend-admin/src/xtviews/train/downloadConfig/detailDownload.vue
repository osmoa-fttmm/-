<template>
    <div class="goods_main">
        <div class="title">下载资源配置详情</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button plain size="medium " @click="closeForm" icon="el-icon-back"
                    type="primary">返回下载列表</el-button>
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="13">
                        <el-form-item label="名称" prop="fileName">
                            <el-input disabled size="small" v-model="form.fileName" class="form_input"
                                placeholder="请输入下载资源名称">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="资源标签" prop="tag">
                            <el-input size="small" v-model="form.tag" class="form_input"
                                placeholder="请输入下载资源标签">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="备注" prop="remark">
                            <el-input disabled type="textarea" :rows="2" size="small" v-model="form.remark" class="form_input"
                                placeholder="请输入备注">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="下载资源类型（小程序端将根据下载资源类型执行对应的下载动作）" prop="type">
                            <el-radio-group disabled v-model="form.type">
                                <el-radio :label="1">图片</el-radio>
                                <el-radio :label="2">ppt文件</el-radio>
                                <el-radio :label="3">百度网盘分享链接</el-radio>
                                <el-radio :label="4">pdf文件</el-radio>
                                <el-radio :label="5">excel文件</el-radio>
                                <el-radio :label="6">word文件</el-radio>
                                <el-radio :label="7">视频</el-radio>
                                <el-radio :label="8">其他</el-radio>
                            </el-radio-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="文件链接" prop="fileUrl">
                            <el-input disabled size="small" v-model="form.fileUrl" class="form_input"
                                placeholder="请输入下载资源链接">
                            </el-input>
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
        </div>
    </div>
</template>
  
<script>
import subapi from "@/api/subapi";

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
                type: 'image',
                fileName: "",
                remark: "",
                fileUrl: "",
                tag: "",
            },
            action: "",
            id: "",
            loading: false,
            boxLoading: false,
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                fileName: [{ required: true, message: "请输入下载资源名称" }],
                fileUrl: [{ required: true, message: "请输入下载资源链接" }],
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
                this.getDownloadDetail();
            }

        },
        // 获取下载资源详情
        getDownloadDetail() {
            this.boxLoading = true;
            subapi._w.trainManage
                .getDownloadDetail({ id: this.form.id })
                .then((res) => {
                    if (res.err === 0) {

                        let rs = res.data;
                        // console.log(rs);
                        this.form.fileName = rs.fileName
                        this.form.remark = rs.remark
                        this.form.fileUrl = rs.fileUrl
                        if(rs.fileType == 'image'){
                            this.form.type = 1
                        }else if(rs.fileType == 'ppt'){
                            this.form.type = 2
                        }else if(rs.fileType == 'baiduwangpan'){
                            this.form.type = 3
                        }else if(rs.fileType == 'pdf'){
                            this.form.type = 4
                        }else if(rs.fileType == 'excel'){
                            this.form.type = 5
                        }else if(rs.fileType == 'word'){
                            this.form.type = 6
                        }else if(rs.fileType == 'video'){
                            this.form.type = 7
                        }else if(rs.fileType == 'other'){
                            this.form.type = 8
                        }
                        this.form.tag = rs.tag
                        this.boxLoading = false;
                    }
                });
        },
        closeForm() {
            this.form.fileName = "";
            this.form.remark = "";
            this.form.fileUrl = "";
            this.$emit("closeForm", true);
        },
    },
    components: {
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
  