<template>
    <div class="goods_main">
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules"
                :validate-on-rule-change="false" label-position="top" size="mini">
                <el-row :gutter="20">
                    <el-col :span="24">
                        <el-form-item label="试卷名称" prop="title">
                            <el-input v-model="form.title" class="form_input" placeholder="请输入名称">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="考试时间" prop="timeHorizon">
                            <el-date-picker v-model="form.timeHorizon" type="datetimerange" range-separator="至"
                                start-placeholder="开始时间" end-placeholder="结束时间"
                                :default-time="['00:00:00', '23:59:59']">
                            </el-date-picker>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="是否上线（上线试卷将自动下线其他试卷，至少需要上线一个试卷）" prop="online_flag">
                            <el-radio v-model="form.online_flag" label="1" border>上线</el-radio>
                            <el-radio v-model="form.online_flag" label="2" border>不上线</el-radio>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="答题模式" prop="questionMode">
                            <el-radio v-model="form.question_mode" :label="1" border>随机模式（题目和选项随机排列）</el-radio>
                            <el-radio v-model="form.question_mode" :label="2" border>顺序模式（按序号排列）</el-radio>
                        </el-form-item>
                        <el-form-item label="考后预览">
                            <el-radio v-model="form.preview_mode" :label="1" border>全部题目</el-radio>
                            <el-radio v-model="form.preview_mode" :label="2" border>仅错题</el-radio>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="考试限制">
                            默认限制考试时间内进入考试，限制时长为<span style="font-size: 20px;font-weight: 500;color: red;">30分钟</span>，考试时间结束后，若未提交系统将自动提交试卷。
                            默认限制提交次数为<span style="font-size: 20px;font-weight: 500;color: red;">1次</span>，若考试超时未提交，系统将自动提交试卷，且不影响提交次数。
                            本设置暂不支持修改，若需修改请联系管理员（张工）。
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
import { formatDateTime } from "@/utils/utils.js";

export default {
    props: {
        actParams: {
            type: Object,
            default: () => ({}),
        },
    },
    data() {
        return {
            form: {
                id: "",
                title: "",
                timeHorizon: [],
                online_flag: "online",
                question_mode: 2,
                preview_mode: 2,
            },
            loading: false,
            boxLoading: false,
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                title: [{ required: true, message: "请输入试卷名称" }],
                timeHorizon: [{ required: true, message: "请选择开始结束时间" }],
                online_flag: [{ required: true, message: "请选择是否上线" }],
            };
        },
    },
    created() {
        this.init();
    },
    watch: {
        // 监听活动id变化
        "actParams.id": function (newVal, oldVal) {
            if (newVal) {
                this.init();
            }
        },
    },
    methods: {
        init() {
            this.form.id = this.actParams.id;
            this.getDetail();
        },
        getDetail() {
            this.boxLoading = true;
            mrzzapi._z.baExamManage.examRecordDetail({ id: this.actParams.id }).then((res) => {
                this.boxLoading = false;
                if (res.err === 0) {
                    let rs = res.data;
                    this.form.id = rs.id;
                    this.form.title = rs.title;
                    this.form.online_flag = rs.online_flag;
                    this.form.question_mode = rs.question_mode ? parseInt(rs.question_mode) : 2;
                    this.form.preview_mode = rs.preview_mode ? parseInt(rs.preview_mode) : 2;
                    this.form.timeHorizon = [new Date(rs.start_at), new Date(rs.end_at)];
                } else {
                    this.$message.error(res.msg);
                }
            }).catch(() => {
                this.boxLoading = false;
            });
        },
        submitForm() {
            this.$refs.submitForm.validate((valid) => {
                if (valid) {
                    let obj = {}
                    obj.id = this.form.id;
                    obj.title = this.form.title;
                    obj.online_flag = this.form.online_flag;
                    obj.question_mode = this.form.question_mode;
                    obj.preview_mode = this.form.preview_mode;
                    if (!this.form.timeHorizon || this.form.timeHorizon.length !== 2) {
                        this.$message.error("请选择考试开始结束时间");
                        return;
                    }
                    obj.start_at = formatDateTime(this.form.timeHorizon[0]);
                    obj.end_at = formatDateTime(this.form.timeHorizon[1]);
                    this.loading = true;
                    mrzzapi._z.baExamManage.examUpdateRecord(obj).then((res) => {
                        if (res.err === 0) {
                            this.loading = false;
                            this.$message.success(res.msg);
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
        resetForm() {
            this.form = {
                id: "",
                title: "",
                timeHorizon: [],
                online_flag: "2",
                question_mode: "2"
            };
        },
        closeForm() {
            this.resetForm();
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