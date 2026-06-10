<template>
    <div class="goods_main">
        <div class="title">完课证书配置</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消编辑，返回完课证书列表</el-button>
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="13">
                        <el-form-item label="名称" prop="title">
                            <el-input required size="small" v-model="form.title" class="form_input" placeholder="请输入证书名称">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="请上传证书底稿图片" required>
                            <UpAvatar :action="action" @input="upAvatarSuccess($event)" :value="form.image" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <div class="footer">
                    <el-button type="success" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">{{
                        loading ? "提交中 ..." :
                        "确 认 保 存" }}</el-button>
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
                title: "",
                image: "",
            },
            id:'',
            action:'',
            loading: false,
            boxLoading: false,
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                title: [{ required: true, message: "请输入完课证书内容" }],
                image: [{ required: true, message: "请上传完课证书底稿模板图片" }],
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
                this.getCertificateDetail();
            }
            this.action = this.$baseUrl + "core/sys/upload";

        },
         // 获取证书详情
         getCertificateDetail() {
            this.boxLoading = true;
            subapi._w.trainManage
                .getCertificateDetail({ id: this.form.id })
                .then((res) => {
                    if (res.err === 0) {
                        let rs = res.data;
                        this.form.title = rs.title;
                        this.form.image = rs.image;
                        this.boxLoading = false;
                    }
                });
        },
             

        // 提交表单
        submitForm() {
            this.$refs.submitForm.validate((valid) => {
                if (valid) {
                    let obj = {}
                    obj.id = this.form.id;
                    obj.title = this.form.title;
                    obj.image = this.form.image;
    
                    this.loading = true;

                    subapi._w.trainManage.updateCertificate(obj).then((res) => {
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
        //单图片上传成功
        upAvatarSuccess(e) {
            this.form.image = e;
        },
        closeForm() {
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
            text-align: right;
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
  