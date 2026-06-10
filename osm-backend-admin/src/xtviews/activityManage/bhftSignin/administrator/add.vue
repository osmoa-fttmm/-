<template>
    <div class="goods_main">
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules"
                :validate-on-rule-change="false" label-position="top" size="mini">
                <el-row :gutter="20">
                    <el-col :span="24">
                        <el-form-item label="姓名" prop="name">
                            <el-input v-model="form.name" class="form_input" placeholder="请输入姓名">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="手机号" prop="phone">
                            <el-input v-model="form.phone" class="form_input" placeholder="请输入手机号">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="管理范围" prop="scope">
                            <el-radio v-model="form.scope" label="global" border>全局</el-radio>
                            <el-radio v-model="form.scope" label="local" border>局部</el-radio>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" v-if="form.scope == 'local'">
                        <el-form-item label="关联签到礼活动" required>
                            <el-select multiple filterable size="small" class="w100" clearable v-model="form.local_scope"
                                placeholder="请选择签到礼活动">
                                <el-option v-for="ele in activityList" :key="ele.id" :label="ele.name" :value="ele.id">
                                </el-option>
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="是否上线" prop="status">
                            <el-radio v-model="form.status" label="online" border>上线</el-radio>
                            <el-radio v-model="form.status" label="offline" border>不上线</el-radio>
                        </el-form-item>
                    </el-col>
                </el-row>
                <div class="footer">
                    <el-button type="success" size="medium" :loading="loading" @click="submitForm"
                        icon="el-icon-plus">{{
                            loading ? "提交中 ..." :
                                "确 认 新 增" }}</el-button>
                </div>
            </el-form>
        </div>
    </div>
</template>

<script>
import mrzzapi from "@/api/mrzzapi";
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
                name: "",
                phone: "",
                scope: "global", 
                local_scope: "",
                status: "online",
            },
            activityList: [],
            loading: false,
            boxLoading: false,
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                name: [{ required: true, message: "请输入姓名" }],
                phone: [{ required: true, message: "请输入手机号" }],
                scope: [{ required: true, message: "请选择管理范围" }],
                status: [{ required: true, message: "请选择是否上线" }],
            };
        },
    },
    created() {
        this.init();
    },
    watch: {},
    methods: {
        init() {
            this.getSelectList();
        },
        getSelectList() {
            mrzzapi._z.bhftSigninActivity
                .getSelectList({})
                .then((res) => {
                    if (res.err === 0) {
                        let arr = [];
                        let rs = res.data.list;
                        rs.forEach((ele) => {
                            arr.push({
                                name: ele.name,
                                id: ele.id,
                            });
                        });
                        this.activityList = arr;
                    }
                });
        },
        // 提交表单
        submitForm() {
            this.$refs.submitForm.validate((valid) => {
                if (valid) {
                    let obj = {}
                    obj.name = this.form.name;
                    obj.phone = this.form.phone;
                    obj.scope = this.form.scope;
                    if (this.form.scope == "local") {
                        // 检查是否选择了关联签到礼活动
                        if (this.form.local_scope.length == 0) {
                            this.$message.error("请选择关联签到礼活动");
                            return;
                        }
                        obj.local_scope = this.form.local_scope;
                        // [xx,xx] => "xx,xx"
                        obj.local_scope = obj.local_scope.join(",");
                    }
                    obj.status = this.form.status;
                    console.log(obj);
                    this.loading = true;
                    mrzzapi._z.bhftSigninAdministrator.addRecord(obj).then((res) => {
                        if (res.err === 0) {
                            this.loading = false;
                            this.$message.success(res.msg);
                            this.form = {
                                name: "",
                                phone: "",
                                scope: "global",
                                local_scope: "",
                                status: "online",
                            };
                            this.$emit("closeForm", true);
                        } else {
                            this.loading = false;
                            this.$message.error(res.msg);
                        }
                    });
                } else {
                    this.loading = false;
                    this.$message.error("请填写必填项!");
                }
            });

        },

        closeForm() {
            this.form = {
                name: "",
                phone: "",
                scope: "global",
                local_scope: "",
                status: "online",
            };
            this.$emit("closeForm", true);
        },
        formatDateTime
    },
    components: {
    },
};
</script>

<style scoped lang="scss">
.goods_main {
    overflow-y: scroll;
    max-height: calc(100vh - 180px);

    &::-webkit-scrollbar {
        display: none;
    }
    padding: 0;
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