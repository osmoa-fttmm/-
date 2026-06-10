<template>
    <div class="goods_main">
        <div class="title">课程分类配置</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button plain size="medium " @click="closeForm" icon="el-icon-back"
                    type="primary">取消新增，返回课程分类列表</el-button>
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="13">
                        <el-form-item label="名称" prop="title">
                            <el-input size="small" v-model="form.title" class="form_input"
                                placeholder="请输入课程分类名称">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="请上传封面图" required>
                            <UpAvatar :action="action" @input="upAvatarSuccess($event)" :value="form.coverImage" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="备注" prop="remark">
                            <el-input type="textarea" :rows="2" size="small" v-model="form.remark" class="form_input"
                                placeholder="请输入备注">
                            </el-input>
                        </el-form-item>
                    </el-col>
                </el-row>
                <div class="footer">
                    <el-button type="primary" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">{{
                        loading ? "提交中 ..." :
                        "确 认 新 增" }}</el-button>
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
                type: 'image',
                title: "",
                remark: "",
                fileUrl: "",
                coverImage: "",
                
            },
            action: "",
            loading: false,
            boxLoading: false,
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                title: [{ required: true, message: "请输入课程分类名称" }],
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
            this.form.title = "";
        },

        upAvatarSuccess(e) {
            console.log(e);
            this.form.coverImage = e;
            console.log(this.form.coverImage);
        },
        // 提交表单
        submitForm() {

            this.$refs.submitForm.validate((valid) => {
                if (valid) {
                    // 检查封面图是否上传
                    if (!this.form.coverImage) {
                        this.$message.error("请上传封面图");
                        return;
                    }
                    let obj = {}
                    obj.title = this.form.title
                    obj.remark = this.form.remark
                    obj.coverImage = this.form.coverImage
                    console.log(obj);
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
  