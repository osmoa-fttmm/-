<template>
    <div class="goods_main">
        <div class="title">分析问题配置</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消编辑，返回分析列表</el-button>
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="分析类型" prop="parentId">
                            <el-col :span="8">
                                <el-select size="small" class="w100" clearable v-model="form.parentId"
                                    placeholder="请选择分析类型">
                                    <el-option v-for="ele in skinTestAnalyTopseList" :key="ele.id" :label="ele.name"
                                        :value="ele.id">
                                    </el-option>
                                </el-select>
                            </el-col>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="分析问题名称" prop="titleName">
                            <el-input size="small" v-model="form.titleName" class="form_input" placeholder="请输入分析问题名称">
                            </el-input>
                        </el-form-item>
                    </el-col>

                    <el-col :span="13">
                        <el-form-item label="问题分析">
                            <template>
                                <x-editor editorClass="multimediaRichText" v-model="form.problemAnalysis"
                                    :isClear="isClear1" ref="problemAnalysisRef"></x-editor>
                            </template>
                        </el-form-item>
                        <!-- <el-form-item label="问题分析" prop="problemAnalysis">
                            <el-input type="textarea" :rows="2" size="small" v-model="form.problemAnalysis"
                                class="form_input" placeholder="请输入问题分析">
                            </el-input>
                        </el-form-item> -->
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="护理建议">
                            <template>
                                <xEditorTwo editorClass="multimediaRichText" v-model="form.nursingAdvice"
                                    :isClear="isClear2" ref="nursingAdviceRef"></xEditorTwo>
                            </template>
                        </el-form-item>
                        <!-- <el-form-item label="护理建议" prop="nursingAdvice">
                            <el-input type="textarea" :rows="4" size="small" v-model="form.nursingAdvice" class="form_input"
                                placeholder="请输入护理建议">
                            </el-input>
                        </el-form-item> -->
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="排序" prop="sort">
                            <el-input size="small" type="number" v-model="form.sort" class="form_input" placeholder="请输入排序">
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
                </el-row>
                <div class="footer">
                    <el-button type="success" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">{{
                        loading ? "提交中 ..." :
                        "确 认 保 存" }}</el-button>
                </div>
            </el-form>
        </div>
    </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import xEditor from "@/xtcomponents/xtComps/xEditor";
import xEditorTwo from "@/xtcomponents/xtComps/xEditorTwo.vue";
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
                parentId: "",
                nursingAdvice: '',
                problemAnalysis: "",
                sort: 0,
                remark: '',
                titleName: '',
            },
            exampleImage: {
                coverImage: ''
            },
            isClear1: false,
            isClear2: false,
            action: "",
            imgDialog: false,
            showImage: "",
            loading: false,
            boxLoading: false,
            templateList: [],
            skinTestAnalyTopseList: [],
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                parentId: [{ required: true, message: "请选择分析类型" }],
                nursingAdvice: [{ required: true, message: "请输入护理建议" }],
                problemAnalysis: [{ required: true, message: "请输入问题分析" }],
                sort: [{ required: true, message: "请输入排序" }],
                titleName: [{ required: true, message: "请输入分析问题名称" }],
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
            this.getAnalyseSelectList();

        },
        // 分析详情
        getDetail() {
            this.boxLoading = true;
            subapi._w.skinTestManage
                .getAnalyseDetail({ id: this.form.id })
                .then((res) => {
                    if (res.err === 0) {
                        let rs = res.data;

                        this.form.parentId = rs.parentId;
                        this.form.nursingAdvice = rs.nursingAdvice;
                        this.form.problemAnalysis = rs.problemAnalysis;
                        this.form.sort = parseInt(rs.sort);
                        this.form.remark = rs.remark;
                        this.form.titleName = rs.titleName;
                        this.boxLoading = false;
                    }
                });
        },
        //获取分析类型
        getAnalyseSelectList() {
            subapi._w.skinTestManage.getAnalyseSelectList({}).then((res) => {
                if (res.err === 0) {
                    let arr = [];
                    let rs = res.data.list;
                    rs.forEach((ele) => {
                        arr.push({
                            name: ele.titleName,
                            id: ele.id,
                        });
                    });
                    this.skinTestAnalyTopseList = arr;
                }
            });
        },

        // 提交表单
        submitForm() {
            this.$refs.submitForm.validate((valid) => {
                if (valid) {


                    let obj = {}
                    obj.id = this.form.id;

                    obj.parentId = this.form.parentId;
                    obj.nursingAdvice = this.form.nursingAdvice;
                    obj.problemAnalysis = this.form.problemAnalysis;
                    obj.sort = this.form.sort;
                    obj.remark = this.form.remark;
                    obj.titleName = this.form.titleName;

                    this.loading = true;

                    subapi._w.skinTestManage.addOrUpAnalyse(obj).then((res) => {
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
        xEditor,
        xEditorTwo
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
  