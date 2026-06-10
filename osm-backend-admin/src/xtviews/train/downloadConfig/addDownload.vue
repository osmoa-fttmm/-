<template>
    <div class="goods_main">
        <div class="title">下载资源配置</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button plain size="medium " @click="closeForm" icon="el-icon-back"
                    type="primary">取消新增，返回下载列表</el-button>
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="13">
                        <el-form-item label="名称" prop="fileName">
                            <el-input size="small" v-model="form.fileName" class="form_input"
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
                            <el-input type="textarea" :rows="2" size="small" v-model="form.remark" class="form_input"
                                placeholder="请输入备注">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="下载资源类型（小程序端将根据下载资源类型执行对应的下载动作）" prop="type">
                            <el-radio-group v-model="form.type">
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
                        <el-form-item :label="form.type!=3 ? '文件链接' : '百度网盘链接书写格式（链接: https://pan.baidu.com/s/xxxxx 提取码: 55ty）'" prop="fileUrl">
                            <el-input :disabled="form.type!=3" size="small" v-model="form.fileUrl" class="form_input"
                                :placeholder="form.type!=3 ? '请在下方上传文件' : '请输入网盘链接'">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13" v-if="form.type!=3">
                        <el-form-item label="点此上传文件后自动获取文件链接（仅可上传1个文件，如需替换文件，请先删除原文件再上传）" prop="fileUrllist">
                            <xUpFile :multiple="false" :limit="1" :value="form.fileUrllist" :action="action"  @on-remove="removeFile($event)" @on-success="upFile($event)" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <div class="footer">
                    <el-button type="primary" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">{{
                        loading ? "提交中 ..." :
                        "确 认 新 增" }}</el-button>
                </div>
            </el-form>
            <el-dialog :visible.sync="imgDialog" custom-class="imgDialog" width="450px">
                <img style="width: 375px; height: 812px; margin: 0 auto" src="../../../assets/imgs/example.png" alt="" />
            </el-dialog>
        </div>
    </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import xUpFile from "@/xtcomponents/xtComps/xUpFile";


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
                fileUrllist: [],
                tag : ''
            },
            file: {},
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
            }
            this.action = this.$baseUrl + "core/sys/upload";

            this.form.fileName = "";
            this.form.remark = "";
            this.form.fileUrl = "";

        },
        // 提交表单
        submitForm() {

            this.$refs.submitForm.validate((valid) => {
                if (valid) {
                    let obj = {}
                    obj.fileName = this.form.fileName
                    obj.remark = this.form.remark
                    obj.fileUrl = this.form.fileUrl

                    if(this.form.type == 1){
                        obj.fileType = 'image'
                    }
                    if(this.form.type == 2){
                        obj.fileType = 'ppt'
                    }
                    if(this.form.type == 3){
                        obj.fileType = 'baiduwangpan'
                    }
                    if(this.form.type == 4){
                        obj.fileType = 'pdf'
                    }
                    if(this.form.type == 5){
                        obj.fileType = 'excel'
                    }
                    if(this.form.type == 6){
                        obj.fileType = 'word'
                    }
                    if(this.form.type == 7){
                        obj.fileType = 'video'
                    }
                    if(this.form.type == 8){
                        obj.fileType = 'other'
                    }
                    if(this.form.tag != ''){
                        obj.tag = this.form.tag
                    }
                    // obj.fileUrllist = this.form.fileUrllist
                    // console.log(obj);
                    subapi._w.trainManage.addOrUpDownload(obj).then((res) => {
                        if (res.err === 0) {
                            this.$message.success(res.msg);
                            this.$emit("closeForm", true);
                        } else {
                            this.$message.error(res.msg);
                        }
                        this.loading = false;
                    });
                } else {
                    this.loading = false;
                    this.$message.error("请填写必填项!");
                }
            });
        },
        upFile(event) {
            let url = event.data
            this.form.fileUrl = url
            // 打印val
            // console.log(this.form.fileUrllist);
            // let obj = {}
            // obj.name = this.form.fileName
            // obj.url = event.data
            // this.form.fileUrllist.push(obj);
            // console.log(this.form.fileUrllist);
        },

        removeFile(event) {
            console.log(event);
            console.log(event.data);
            this.form.fileUrl = ''
            // 打印val
            // console.log(this.form.fileUrllist);
            // let obj = {}
            // obj.name = this.form.fileName
            // obj.url = event.data
            // this.form.fileUrllist.push(obj);
            // console.log(this.form.fileUrllist);
        },

        closeForm() {
            this.form.fileName = "";
            this.form.remark = "";
            this.form.fileUrl = "";
            this.$emit("closeForm", true);
        },
    },
    components: {
        xUpFile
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
  