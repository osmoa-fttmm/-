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
                        <el-form-item label="弹窗图(600*638)" prop="imgurl">
                            <template>
                                <UpAvatar :action="action" @input="upAvatarSuccess($event)" :value="form.imgurl" />
                            </template>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="权重（多个弹窗，只展示权重最大）" prop="weight">
                            <el-input-number v-model="form.weight" :min="1" label="权重"></el-input-number>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="跳转路径" prop="path">
                            <el-input v-model="form.path" class="form_input" placeholder="请输入小程序内跳转路径">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="开始结束时间" prop="timeHorizon">
                            <el-date-picker v-model="form.timeHorizon" type="datetimerange" range-separator="至"
                                start-placeholder="开始日期" end-placeholder="结束日期">
                            </el-date-picker>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="是否上线" prop="status">
                            <el-radio v-model="form.status" label="online" border>上线</el-radio>
                            <el-radio v-model="form.status" label="offline" border>不上线</el-radio>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="备注" prop="remark">
                            <el-input type="textarea" v-model="form.remark" class="form_input" placeholder="备注">
                            </el-input>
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
import subapi from "@/api/subapi";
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
                weight: 1,
                imgurl: "",
                path: "",
                timeHorizon: [],
                status: "online",
                remark: ""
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
                name: [{ required: true, message: "请输入名称" }],
                imgurl: [{ required: true, message: "请上传图片" }],
                weight: [{ required: true, message: "请输入权重" }],
                path: [{ required: true, message: "请输入跳转路径" }],
                timeHorizon: [{ required: true, message: "请选择开始结束时间" }],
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
            this.action = this.$baseUrl + "aliyun_oss/uploadFile";
            this.form.id = this.actParams.id;
            this.getDetail();
        },
        // 上传图片
        upAvatarSuccess(e) {
            this.form.imgurl = e;
        },
        // 获得详情
        getDetail() {
            subapi._w.interfacePopupManage.recordDetail({ id: this.actParams.id }).then((res) => {
                if (res.err === 0) {
                    let rs = res.data;
                    this.form.id = rs.id;
                    this.form.name = rs.name;
                    this.form.imgurl = rs.imgurl;
                    this.form.weight = parseInt(rs.weight);
                    this.form.path = rs.path;
                    this.form.status = rs.status;
                    this.form.remark = rs.remark;
                    this.form.timeHorizon = [new Date(rs.start_at), new Date(rs.end_at)];
                }else{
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
                    obj.imgurl = this.form.imgurl;
                    obj.weight = this.form.weight;
                    obj.path = this.form.path;
                    // 检测path的首字符是否为/
                    if (obj.path[0] != "/") {
                        obj.path = "/" + obj.path;
                    }
                    obj.status = this.form.status;
                    if (this.form.timeHorizon.length > 0) {
                        obj.start_at = formatDateTime(this.form.timeHorizon[0]);
                        obj.end_at = formatDateTime(this.form.timeHorizon[1]);
                    } else {
                        this.$message.error("请选择开始结束时间");
                        return;
                    }
                    if (this.form.remark != "") {
                        obj.remark = this.form.remark;
                    }
                    this.loading = true;
                    subapi._w.interfacePopupManage.updateRecord(obj).then((res) => {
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