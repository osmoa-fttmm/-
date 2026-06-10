<template>
    <div class="goods_main">
        <div class="title">课程分类详情</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button plain size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消编辑，返回课程分类列表</el-button>
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="13">
                        <el-form-item label="课程分类名称" prop="title">
                            <el-input size="small" v-model="form.title" class="form_input" placeholder="请输入课程分类名称">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="请上传课程分类封面图(218rpx*210px或者同比例大小图片)" required prop="coverImage">
                            <UpAvatar :action="action" @input="upImgSuccess($event)" :value="form.coverImage" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="备注" prop="remark">
                            <el-input type="textarea" :rows="2" size="small" v-model="form.remark"
                                class="form_input" placeholder="请输入备注">
                            </el-input>
                        </el-form-item>
                    </el-col>
                </el-row>
                <div class="footer">
                    <el-button type="primary" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">{{
                        loading ? "提交中 ..." :
                        "确 认 保 存" }}</el-button>
                </div>
            </el-form>
        </div>
    </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";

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
                id: "",
                title: "",
                remark: "",
                coverImage: "",
            },
            loading: false,
            boxLoading: false,
            action:""
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                title: [{ required: true, message: "请输入课程分类名称" }],
                coverImage: [{ required: true, message: "请上传封面图" }],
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
                this.getCourseClassificationDetail();
            }
            this.action = this.$baseUrl + "core/sys/upload";
        },

        
        // 图片上传
        upImgSuccess(e) {
            this.form.coverImage = e;
        },

        // 获取课程详情
        getCourseClassificationDetail() {
            this.boxLoading = true;
            subapi._w.trainManage
                .getCourseClassificationDetail({ id: this.form.id })
                .then((res) => {
                    if (res.err === 0) {
                        let rs = res.data;
                        this.form.title = rs.title
                        this.form.coverImage = rs.coverImage
                        this.form.remark = rs.remark
                        this.boxLoading = false;
                    }
                });
        },
        // 提交表单
        submitForm() {

            this.$refs.submitForm.validate((valid) => {
                if (valid) {
                    let obj = {}
                    obj.id = this.form.id
                    obj.title = this.form.title
                    obj.coverImage = this.form.coverImage
                    obj.remark = this.form.remark
                    subapi._w.trainManage.addOrUpCourseClassification(obj).then((res) => {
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

        closeForm() {
            this.form.title = "";
            this.$emit("closeForm", true);
        },
    },
    components: {
        UpAvatar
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
  