<template>
    <div class="goods_main">
        <div class="title">优惠券配置</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消编辑，返回优惠券配置列表</el-button>
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="13">
                        <el-form-item label="优惠券配置名称" prop="title">
                            <el-input required size="small" v-model="form.title" class="form_input"
                                placeholder="请输入优惠券配置名称">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="优惠券类似" prop="type">
                            <el-radio-group v-model="form.isLimitInventory">
                                <el-radio :label="1">消费券</el-radio>
                                <el-radio :label="2">礼品券</el-radio>
                                <el-radio :label="3">护理服务券</el-radio>
                            </el-radio-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="分组" prop="groupId">
                            <el-col :span="8">
                                <el-select size="small" class="w100" clearable v-model="form.groupId" placeholder="请选择分组">
                                    <el-option v-for="ele in couponGroupList" :key="ele.value" :label="ele.label"
                                        :value="ele.value">
                                    </el-option>
                                </el-select>
                            </el-col>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="是否限制使用期限" prop="isExistValidityTime">
                            <el-radio-group v-model="form.isExistValidityTime">
                                <el-radio :label="1">不限制</el-radio>
                                <el-radio :label="2">限制</el-radio>
                            </el-radio-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13" v-if="form.isExistValidityTime == 2">
                        <el-form-item label="使用期限开始结束时间" required>
                            <el-date-picker v-model="form.courseTimeRange" @change="changeTimeRange($event)"
                                type="datetimerange" range-separator="至" start-placeholder="开始使用日期"
                                end-placeholder="结束使用日期">
                            </el-date-picker>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="是否限制会员可领取数量" prop="isLimitGet" required>
                            <el-radio-group v-model="form.isLimitGet">
                                <el-radio :label="1">不限制</el-radio>
                                <el-radio :label="2">限制</el-radio>
                            </el-radio-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="限制会员可领取数量" prop="limitGet" v-if="form.isLimitGet == 2">
                            <el-input type="number" required size="small" v-model="form.limitGet" class="form_input"
                                placeholder="请输入可领取数量">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="是否限制该券总库存" prop="isLimitInventory" required>
                            <el-radio-group v-model="form.isLimitInventory">
                                <el-radio :label="1">不限制</el-radio>
                                <el-radio :label="2">限制</el-radio>
                            </el-radio-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="限制该券可发放总库存" prop="limitInventory" v-if="form.isLimitInventory == 2">
                            <el-input type="number" required size="small" v-model="form.limitInventory" class="form_input"
                                placeholder="请输入该券可发放总库存数量">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="是否仅限券码领取人使用" prop="isUsedRecipients">
                            <el-radio-group v-model="form.isUsedRecipients">
                                <el-radio :label="1">限制</el-radio>
                                <el-radio :label="2">不限制</el-radio>
                            </el-radio-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="是否仅限发券门店可核销（发券门店为会员所属门店）" prop="isUsedStore">
                            <el-radio-group v-model="form.isUsedStore">
                                <el-radio :label="1">限制</el-radio>
                                <el-radio :label="2">不限制</el-radio>
                            </el-radio-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="权益描述">
                            <el-input type="textarea" :rows="2" size="small" v-model="form.info" class="form_input"
                                placeholder="请输入权益描述">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="请填写使用规则">
                            <template>

                                <x-editor editorClass="multimediaRichText" v-model="form.rule"
                                    :isClear="isClear"></x-editor>
                            </template>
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
                groupId: "",
                isExistValidityTime: 1,
                courseTimeRange: [],
                formattingUseStartTime: "",
                formattingUseEndTime: "",
                isLimitGet: 1,
                isLimitInventory: 1,
                isUsedRecipients: 1,
                isUsedStore: 1,
                limitGet: 1,
                limitInventory: 1,
                info: "",
                rule: '',
                type: 1,
            },
            loading: false,
            isClear: false,
            boxLoading: false,
            couponGroupList: [],
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                title: [{ required: true, message: "请输入优惠券配置名称" }],
                type: [{ required: true, message: "请输入优惠券类型" }],
                isExistValidityTime: [{ required: true, message: "请选择是否限制使用期限" }],
                isLimitInventory: [{ required: true, message: "请选择是否限制该券总库存" }],
                isUsedRecipients: [{ required: true, message: "请选择是否仅限券码领取人使用" }],
                isUsedStore: [{ required: true, message: "请选择是否仅限发券门店可核销" }],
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
                this.getCouponConfigDetail();
            }
            this.getCouponGroupSelectList();
        },
        // getCouponConfigDetail
        getCouponConfigDetail() {
            this.boxLoading = true;
            subapi._w.diyCRMManage
                .getCouponConfigDetail({ id: this.form.id })
                .then((res) => {
                    if (res.err === 0) {
                        let rs = res.data;

                        this.form.title = rs.title;
                        this.form.groupId = rs.groupId;
                        this.form.isExistValidityTime = parseInt(rs.isExistValidityTime);
                        this.form.courseTimeRange = [rs.validityStart, rs.validityEnd];
                        this.form.formattingUseStartTime = rs.validityStart;
                        this.form.formattingUseEndTime = rs.validityEnd;
                        this.form.isLimitGet = parseInt(rs.isLimitGet);
                        this.form.isLimitInventory = parseInt(rs.isLimitInventory);
                        this.form.isUsedRecipients = parseInt(rs.isUsedRecipients);
                        this.form.isUsedStore = parseInt(rs.isUsedStore);
                        this.form.limitGet = rs.limitGet;
                        this.form.limitInventory = rs.limitInventory;
                        this.form.info = rs.info;
                        this.form.rule = rs.rule;
                        this.form.type = rs.type;
                        this.form.remark = rs.remark;

                        this.boxLoading = false;
                    }
                });
        },
        // 提交表单
        submitForm() {
            this.$refs.submitForm.validate((valid) => {
                if (valid) {
                    // 当不限制使用期限时，清空时间范围
                    if (this.form.isExistValidityTime == 1) {
                        this.form.formattingUseStartTime = "";
                        this.form.formattingUseEndTime = "";
                    }else{
                        // 不能为空
                        if(this.form.courseTimeRange.length == 0){
                            this.$message.error("请选择使用期限开始结束时间!");
                            return;
                        }
                    }
                    // 当不限制会员可领取数量时，清空限制会员可领取数量
                    if (this.form.isLimitGet == 1) {
                        this.form.limitGet = 1;
                    }
                    // 当不限制该券总库存时，清空限制该券可发放总库存
                    if (this.form.isLimitInventory == 1) {
                        this.form.limitInventory = 1;
                    }


                    let obj = {}
                    obj.id = this.form.id;
                    obj.groupId = this.form.groupId;
                    obj.info = this.form.info;
                    obj.isExistValidityTime = this.form.isExistValidityTime;
                    obj.isLimitGet = this.form.isLimitGet;
                    obj.limitGet = this.form.limitGet;
                    obj.isLimitInventory = this.form.isLimitInventory;
                    obj.isUsedRecipients = this.form.isUsedRecipients;
                    obj.isUsedStore = this.form.isUsedStore;
                    obj.limitInventory = this.form.limitInventory;
                    obj.remark = this.form.remark;
                    obj.rule = this.form.rule;
                    obj.title = this.form.title;
                    obj.type = this.form.type;
                    obj.validityEnd = this.form.formattingUseEndTime;
                    obj.validityStart = this.form.formattingUseStartTime;
  
                    this.loading = true;

                    subapi._w.diyCRMManage.addOrUpCouponConfig(obj).then((res) => {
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
        //获取分组列表
        getCouponGroupSelectList() {
            subapi._w.diyCRMManage.getCouponGroupSelectList({}).then((res) => {
                if (res.err === 0) {
                    let arr = [];
                    let rs = res.data.list;
                    rs.forEach((ele) => {
                        arr.push({
                            label: ele.title,
                            value: ele.id,
                        });
                    });
                    this.couponGroupList = arr;
                }
            });
        },

        // 改变使用时间范围
        changeTimeRange(e) {
            this.form.formattingUseStartTime = formatDateTime(e[0]);
            this.form.formattingUseEndTime = formatDateTime(e[1]);
        },
        closeForm() {
            this.$emit("closeForm", true);
        },
    },
    components: {
        xEditor,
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
  