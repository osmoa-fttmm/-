<template>
    <div class="goods_main">
        <div class="title">产品配置</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消编辑，返回产品列表</el-button>
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="13">
                        <el-form-item label="产品名称" prop="productName">
                            <el-input size="small" v-model="form.productName" class="form_input" placeholder="请输入产品名称">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="产品功效" prop="productSubName">
                            <el-input size="small" v-model="form.productSubName" class="form_input" placeholder="请输入产品功效">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="请上传商品封面图" required>
                            <span> <el-button type="primary" size="mini" plain round icon="el-icon-search"
                                    @click="seeExampleCoverImage()">查看封面图示例图</el-button></span>
                            <UpAvatar :action="action" @input="upAvatarSuccess($event)" :value="form.productPicture" />
                        </el-form-item>

                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="产品链接" prop="productLink">
                            <el-input size="small" v-model="form.productLink" class="form_input" placeholder="请输入产品链接">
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
                        <el-form-item label="千人千面模板" prop="templateId">
                            <el-col :span="8">
                                <el-select size="small" class="w100" clearable v-model="form.templateId"
                                    placeholder="请选择模板">
                                    <el-option v-for="ele in templateList" :key="ele.value" :label="ele.label"
                                        :value="ele.value">
                                    </el-option>
                                </el-select>
                            </el-col>
                            <el-col :span="2" :offset="1">
                                <el-button type="primary" size="mini" plain round icon="el-icon-search"
                                    @click="seeTemConfig">查看千人千面模板配置</el-button>
                            </el-col>
                        </el-form-item>
                    </el-col>
                </el-row>
                <div class="footer">
                    <el-button type="success" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">{{
                        loading ? "提交中 ..." :
                        "确 认 保 存" }}</el-button>
                </div>
                <el-dialog :visible.sync="imgDialog" custom-class="imgDialog" width="450px">
                    <img loading="lazy" style="width: 375px; height: 812px; margin: 0 auto" :src="showImage" alt="" />
                </el-dialog>
            </el-form>
        </div>
        <TemDialog ref="temDialogRef" />
    </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";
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
                productPicture: '',
                productName: "",
                productLink: "",
                templateId: "",
                remark: "",
                productSubName: "",
            },
            exampleImage:{
                coverImage:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/6a44d867-2ff5-4dc0-a51d-926945689e48.png'
            },
            action: "",
            imgDialog: false,
            showImage: "",
            loading: false,
            boxLoading: false,
            templateList: [],
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                productName: [{ required: true, message: "请输入产品名称" }],
                productPicture: [{ required: true, message: "请上传产品图片" }],
                templateId: [{ required: true, message: "请选择千人千面模板" }],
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
                this.getDetail();
            }
            console.log(this.$baseUrl);
            this.action = this.$baseUrl + "core/sys/upload";
            this.getListTemplate();
            
        },
                // 产品详情
                getDetail() {
            this.boxLoading = true;
            subapi._w.skinTestManage
                .getProductDetail({ id: this.form.id })
                .then((res) => {
                    if (res.err === 0) {
                        let rs = res.data;

                        this.form.productPicture = rs.productPicture;
                        this.form.productName = rs.productName;
                        this.form.productLink = rs.productLink;
                        this.form.templateId = rs.templateId;
                        this.form.remark = rs.remark;
                        this.form.productSubName = rs.productSubName;
                        this.boxLoading = false;
                    }
                });
        },
        // 查看封面图示例
        seeExampleCoverImage() {
            this.imgDialog = true;
            this.showImage = this.exampleImage.coverImage;
        },
        //单图片上传成功
        upAvatarSuccess(e) {
            this.form.productPicture = e;
        },

        // 提交表单
        submitForm() {
            this.$refs.submitForm.validate((valid) => {
                if (valid) {


                    let obj = {}
                    obj.id = this.form.id;
                    obj.productName = this.form.productName;
                    obj.productPicture = this.form.productPicture;
                    obj.productLink = this.form.productLink;
                    obj.remark = this.form.remark;
                    obj.isDefault = this.form.isDefault;
                    obj.templateId = this.form.templateId;
                    obj.productSubName = this.form.productSubName;
                    this.loading = true;

                    subapi._w.skinTestManage.addOrUpProduct(obj).then((res) => {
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
        //获取千人千面模板
        getListTemplate() {
            subapi._w.templateManage.getListTemplate({}).then((res) => {
                if (res.err === 0) {
                    let arr = [];
                    let rs = res.data.list;
                    rs.forEach((ele) => {
                        arr.push({
                            label: ele.templateName,
                            value: ele.id,
                        });
                    });
                    this.templateList = arr;
                }
            });
        },
        // 查看模板详情
        seeTemConfig() {
            if (this.form.templateId) {
                this.$refs.temDialogRef.openDialog(this.form.templateId);
            } else {
                this.$message.error("请先选择模板");
            }
        },
        closeForm() {
            this.$emit("closeForm", true);
        },
    },
    components: {
        UpAvatar,
        TemDialog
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
  