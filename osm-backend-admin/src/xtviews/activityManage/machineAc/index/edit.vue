<template>
    <div class="goods_main">
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules"
                :validate-on-rule-change="false" label-position="top" size="mini">
                <el-row :gutter="20">
                    <el-col :span="24">
                        <el-form-item label="名称" prop="name">
                            <el-input v-model="form.name" class="form_input" placeholder="请输入名称">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="机器编号" prop="machine_id">
                            <el-input v-model="form.machine_id" class="form_input" placeholder="请输入机器编号">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="是否上线" prop="status">
                            <el-radio v-model="form.status" label="online" border>上线</el-radio>
                            <el-radio v-model="form.status" label="offline" border>下线</el-radio>
                        </el-form-item>
                    </el-col>
                </el-row>
                <div class="footer">
                    <el-button type="success" size="medium" :loading="loading" @click="submitForm"
                        icon="el-icon-plus">{{
                            loading ? "提交中 ..." :
                                "确 认 保 存" }}</el-button>
                </div>
            </el-form>
        </div>
    </div>
</template>

<script>
import mrzzapi from "@/api/mrzzapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import { formatDateTime } from "@/utils/utils.js";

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
                name: "",
                machine_id: "",
                status: "online",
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
                name: [{ required: true, message: "请输入机器名称" }],
                machine_id: [{ required: true, message: "请输入机器编号" }],
                status: [{ required: true, message: "请选择是否上线" }],
            };
        },
    },
    created() {
        this.init();
    },
    watch: {
        actParams(newVal, oldVal) {
            if (newVal.id !== oldVal.id) {
                this.init();
            }
        }
    },
    methods: {
        init() {
            this.form.id = this.actParams.id;
            this.getDetail();
        },
        // 获得详情
        getDetail() {
            mrzzapi._z.vmcMachineManage.recordDetail({ id: this.actParams.id }).then((res) => {
                if (res.err === 0) {
                    let rs = res.data;
                    this.form.id = rs.id;
                    this.form.name = rs.name;
                    this.form.machine_id = rs.machine_id;
                    this.form.status = rs.status;
                } else {
                    this.$message.error(res.msg);
                }
            });
        },
        // 提交表单
        submitForm() {
            this.$refs.submitForm.validate((valid) => {
                if (valid) {
                    let obj = {}
                    obj.id = this.form.id;
                    obj.name = this.form.name;
                    obj.machine_id = this.form.machine_id;
                    obj.status = this.form.status;
                    this.loading = true;
                    mrzzapi._z.vmcMachineManage.updateRecord(obj).then((res) => {
                        if (res.err === 0) {
                            this.loading = false;
                            this.$message.success(res.msg);
                            this.$emit("closeForm", true);
                        } else {
                            this.loading = false;
                            this.$message.error(res.data);
                        }
                    });
                } else {
                    this.loading = false;
                    this.$message.error("请填写必填项!");
                }
            });

        },

        closeForm() {
            this.$emit("closeForm", true);
        },
        formatDateTime
    },
    components: {
        UpAvatar
    },
};
</script>

<style scoped lang="scss">
.goods_main {
    overflow-y: scroll;

    &::-webkit-scrollbar {
        display: none;
    }

    padding: 0;
    // 等于父元素高度
    height: calc(100vh - 80px);
    max-height: 600px;
    padding-bottom: 50px;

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

        ::v-deep .imgDialog {
            .el-dialog__header {
                background-color: #fff !important;
            }
        }
    }

    .footer {
        text-align: left;
        padding-left: 30px;
        height: 70px;
        line-height: 64px;
        border-top: 1px solid #dcdfe6;
        // 固定底部
        position: fixed;
        bottom: 0;
        left: 0;
        width: 100%;
        background-color: #fff;
        z-index: 999;
    }
}
</style>