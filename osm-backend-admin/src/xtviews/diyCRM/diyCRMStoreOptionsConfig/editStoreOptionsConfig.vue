<template>
    <div class="goods_main">
        <div class="title">门店配置</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消新增，返回门店配置列表</el-button>
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="门店" prop="storeId">
                            <el-col :span="8">
                                <el-select size="small" class="w100" clearable v-model="form.storeId"
                                    placeholder="请选择门店">
                                    <el-option v-for="ele in storeList" :key="ele.id" :label="ele.name"
                                        :value="ele.id">
                                    </el-option>
                                </el-select>
                            </el-col>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="配置类型" prop="type">
                            <el-radio-group v-model="form.type">
                                <el-radio :label="1">新用户注册短信提醒</el-radio>
                                <el-radio :label="2">新用户注册公众号提醒（公众号：欧诗漫美如珍珠）</el-radio>
                                <el-radio :label="3">用户积分变动短信提醒</el-radio>
                                <el-radio :label="4">用户积分变动公众号提醒（公众号：欧诗漫美如珍珠） </el-radio>
                                <el-radio :label="5">消费者积分功能（实收1:1） </el-radio>
                                <el-radio :label="6">积分商城</el-radio>
                                <el-radio :label="7">积分商城自配置</el-radio>
                                <el-radio :label="8">门店商品自配置</el-radio>
                            </el-radio-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="是否启用" prop="value">
                            <el-radio-group v-model="form.value">
                                <el-radio :label="1">启用</el-radio>
                                <el-radio :label="2">不启用</el-radio>
                            </el-radio-group>
                        </el-form-item>
                    </el-col>
                </el-row>
                <div class="footer">
                    <el-button type="success" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">{{
                        loading ? "提交中 ..." :
                        "确 认 新 增" }}</el-button>
                </div>
            </el-form>
        </div>
    </div>
</template>
  
<script>
import subapi from "@/api/subapi";
export default {
    props: {
        actParams: {
            type: Object,
            default: {},
        },
    },
    data() {
        return {
            id: "",
            form: {
                type: 1,
                storeId : '',
                value: 1,
            },
            storeList: [],
            loading: false,
            isFooter: false,
            imgDialog: false,
            isClear: false,
            boxLoading: false,
            storeOptions: [], //门店总数据
            tagList: [], //自定义标签列表
            productBaseList: [],
            initialRmgTagList: [], //初始rfm标签值
            templateList: [],
            courseList: [],
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                storeId: [{ required: true, message: "请选择门店" }],
                type: [{ required: true, message: "请选择配置类型" }],
                value: [{ required: true, message: "请选择配置是否启用" }],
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
                this.getStoreListDetails()
            }
            this.getdiyCRMStoreList();
        },
        getStoreListDetails(){
            subapi._w.diyCRMManage
                .getStoreConfigDetails({id:this.form.id})
                .then((res) => {
                    if (res.err === 0) {
                        let rs = res.data;
                        this.form.storeId = rs.storeId;
                        this.form.type = parseInt(rs.type);
                        this.form.value = parseInt(rs.value);
                    }
                });
        },

        // 提交表单
        submitForm() {
            this.$refs.submitForm.validate((valid) => {
                if (valid) {
   

                    let obj = {}
                    obj.id = this.form.id;
                    obj.storeId = this.form.storeId;
                    obj.type = this.form.type;
                    obj.value = this.form.value;
 
                    this.loading = true;

                    subapi._w.diyCRMManage.addOrUpStoreConfig(obj).then((res) => {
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
        getdiyCRMStoreList() {

            subapi._w.diyCRMManage.getStoreListSelectList({}).then((res) => {
                if (res.err === 0) {
                    let arr = [];
                    let rs = res.data.list;
                    rs.forEach((ele) => {
                        arr.push({
                            name: ele.storeName,
                            id: ele.storeId,
                        });
                    });
                    this.storeList = arr;
                }
            });
        },

        closeForm() {
            this.$emit("closeForm", true);
        },
    },
    components: {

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
  