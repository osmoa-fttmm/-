<template>
    <div class="goods_main">
        <div class="title">开单助手门店清单配置</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消新增，返回开单助手门店清单列表</el-button>
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="门店" prop="storeId">
                            <el-col :span="8">
                                <el-select filterable size="small" class="w100" clearable v-model="form.storeId" placeholder="请选择门店">
                                    <el-option v-for="ele in storeList" :key="ele.id" :label="ele.name" :value="ele.id">
                                    </el-option>
                                </el-select>
                            </el-col>
                            <!-- <el-col :span="2" :offset="1">
                                <el-button type="primary" size="mini" plain round icon="el-icon-search"
                                    @click="seeTemConfig">门店详情</el-button>
                            </el-col> -->
                        </el-form-item>
                    </el-col>
                </el-row>
                <div class="footer">
                    <el-button type="success" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">{{
                        loading ? "提交中 ..." :
                        "确 认 新 增" }}</el-button>
                </div>
            </el-form>
            <el-dialog :visible.sync="imgDialog" custom-class="imgDialog" width="450px">
                <img style="width: 375px; height: 812px; margin: 0 auto" src="../../../assets/imgs/example.png" alt="" />
            </el-dialog>
        </div>
        <TemDialog ref="temDialogRef" />
        <CourseDialog ref="courseDialogRef" />
    </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import xEditor from "@/xtcomponents/xtComps/xEditor";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";
import CourseDialog from "@/xtcomponents/DrawDialog/courseDialog.vue";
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
                storeId: '',
            },
            loading: false,
            boxLoading: false,
            storeList: [], //门店展示数据
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                storeId: [{ required: true, message: "请选择门店" }],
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
            this.getStoreList();
        },
        // 提交表单
        submitForm() {
            this.$refs.submitForm.validate((valid) => {
                if (valid) {
   

                    let obj = {}
                    obj.storeId = this.form.storeId;

                    this.loading = true;

                    subapi._w.diyCRMManage.addOrUpStoreList(obj).then((res) => {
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
        getStoreList() {
            subapi._w.storeManage
                .getStoreSelectList({ currpage: 1, name, pagesize: 500 })
                .then((res) => {
                    if (res.err === 0) {
                        let rs = res.data.list;
                        rs.forEach((ele) => {
                            this.storeList.push({
                                name: ele.name,
                                id: ele.id,
                            });
                        });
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
        TemDialog,
        CourseDialog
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
  