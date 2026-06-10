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
                        <el-form-item label="管理员类型" prop="type">
                            <el-radio v-model="form.type" label="1" border>全局管理员</el-radio>
                            <el-radio v-model="form.type" label="2" border>局部管理员</el-radio>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" v-if="form.type == '2'">
                        <el-form-item label="关联活动" prop="relation_ac" required>
                            <el-select multiple filterable size="small" class="w100" clearable v-model="form.relation_ac"
                                placeholder="请选择局部管理员关联的活动">
                                <el-option v-for="ele in acList" :key="ele.id" :label="ele.name" :value="ele.id">
                                </el-option>
                            </el-select>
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
                name: "",
                phone: "",
                type: "1",
                relation_ac: "",
            },
            acList: [],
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
                type: [{ required: true, message: "请选择管理员类型" }],
            };
        },
    },
    created() {
        this.init();
    },
    watch: {},
    methods: {
        init() {
            this.getAcSelectList()
        },
        submitForm() {
            this.$refs.submitForm.validate((valid) => {
                if (valid) {
                    let obj = {}
                    // 检查当type为局部管理员时，是否选择了关联活动
                    if (this.form.type == '2' && this.form.relation_ac.length == 0) {
                        this.$message.error("请选择关联活动");
                        return;
                    }

                    obj.name = this.form.name;
                    obj.phone = this.form.phone;
                    obj.type = this.form.type;
                    // 数组转字符串

                    obj.relation_ac = this.form.relation_ac.join(",");
                    this.loading = true;
                    mrzzapi._z.vmcAdmin.addRecord(obj).then((res) => {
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
        getAcSelectList() {
            mrzzapi._z.vmcAc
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
                        this.acList = arr;
                    }
                });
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