<template>
    <div class="goods_main">
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules"
                :validate-on-rule-change="false" label-position="top" size="mini">
                <el-row :gutter="20">
                    <el-col :span="24">
                        <el-form-item label="名称" prop="name">
                            <el-input v-model="form.name" class="form_input" placeholder="请输入活动名称">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="派样机" prop="m_id">
                            <el-select filterable size="small" class="w100" clearable v-model="form.m_id"
                                placeholder="请选择派样机">
                                <el-option v-for="ele in machineList" :key="ele.id" :label="ele.name" :value="ele.id">
                                </el-option>
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="小程序门店（百货）" prop="store_id">
                            <el-select filterable size="small" class="w100" clearable v-model="form.store_id"
                                placeholder="请选择百货渠道的小程序门店">
                                <el-option v-for="ele in storeList" :key="ele.id" :label="ele.name" :value="ele.id">
                                </el-option>
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="取货码有效期（用户生成，单位为分钟）" prop="limit_time">
                            <el-input-number v-model="form.limit_time" :min="10" :max="1000"
                                label="分钟"></el-input-number>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="取货码有效期（系统生成，单位为分钟）" prop="admin_limit_time">
                            <el-input-number v-model="form.admin_limit_time" :min="10" :max="1000"
                                label="分钟"></el-input-number>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="开始结束时间" prop="timeHorizon">
                            <el-date-picker v-model="form.timeHorizon" type="datetimerange" range-separator="至"
                                start-placeholder="开始时间" end-placeholder="结束时间" :default-time="['00:00:00', '23:59:59']">
                            </el-date-picker>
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
                m_id: "",
                store_id: "",
                status: "online",
                limit_time: 30,
                admin_limit_time: 30,
                timeHorizon: []
            },
            storeList: [],
            machineList: [],
            loading: false,
            boxLoading: false,
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                name: [{ required: true, message: "请输入机器名称" }],
                m_id: [{ required: true, message: "请选择机器" }],
                store_id: [{ required: true, message: "请选择活动门店" }],
                status: [{ required: true, message: "请选择是否上线" }],
                limit_time: [{ required: true, message: "请输入取货码有效期" }],
                admin_limit_time: [{ required: true, message: "请输入取货码有效期" }],
                timeHorizon: [{ required: true, message: "请选择活动时间" }]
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
            this.getMachineSelectList()
            this.getStoreSelectList()
        },
        // 获得详情
        getDetail() {
            mrzzapi._z.vmcAc.recordDetail({ id: this.actParams.id }).then((res) => {
                if (res.err === 0) {
                    let rs = res.data;
                    this.form.id = rs.id;
                    this.form.name = rs.name;
                    this.form.m_id = rs.m_id;
                    this.form.status = rs.status;
                    this.form.store_id = rs.store_id;
                    let start_at = rs.start_at;
                    let end_at = rs.end_at;
                    this.form.timeHorizon = [new Date(start_at), new Date(end_at)];
                    this.form.limit_time = rs.limit_time;
                    this.form.admin_limit_time = rs.admin_limit_time;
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
                    console.log(this.form.id)
                    obj.id = this.form.id;
                    obj.name = this.form.name;
                    obj.m_id = this.form.m_id;
                    obj.machineid = this.machineList.find(ele => ele.id == this.form.m_id).machine_id;
                    obj.status = this.form.status;
                    obj.store_id = this.form.store_id;
                    let start_at = this.form.timeHorizon[0];
                    let end_at = this.form.timeHorizon[1];
                    obj.start_at = this.formatDateTime(start_at);
                    obj.end_at = this.formatDateTime(end_at);
                    obj.limit_time = this.form.limit_time;
                    obj.admin_limit_time = this.form.admin_limit_time;
                    this.loading = true;
                    mrzzapi._z.vmcAc.updateRecord(obj).then((res) => {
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
        getMachineSelectList() {
            mrzzapi._z.vmcMachineManage
                .getSelectList({})
                .then((res) => {
                    if (res.err === 0) {
                        let arr = [];
                        let rs = res.data.list;
                        rs.forEach((ele) => {
                            arr.push({
                                name: ele.name + " - " + ele.machine_id,
                                machine_id: ele.machine_id,
                                id: ele.id,
                            });
                        });
                        this.machineList = arr;
                    }
                });
        },
        getStoreSelectList() {
            mrzzapi._z.vmcMachineManage
                .getStoreSelectList({})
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
                        this.storeList = arr;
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