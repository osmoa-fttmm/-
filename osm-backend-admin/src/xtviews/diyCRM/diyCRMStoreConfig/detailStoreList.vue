<template>
    <div class="goods_main">
        <div class="title">开单助手门店清单配置</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">返回开单助手门店清单列表</el-button>
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="13">
                        <el-form-item label="门店名称">
                            <el-input disabled size="small" v-model="form.name"
                                class="form_input">
                            </el-input>
                        </el-form-item>
                    </el-col> 
                    <el-col :span="13">
                        <el-form-item label="省份">
                            <el-input disabled size="small" v-model="form.province"
                                class="form_input">
                            </el-input>
                        </el-form-item>
                    </el-col> 
                    <el-col :span="13">
                        <el-form-item label="城市">
                            <el-input disabled size="small" v-model="form.city"
                                class="form_input">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="区域">
                            <el-input disabled size="small" v-model="form.area"
                                class="form_input">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="详细地址">
                            <el-input disabled size="small" v-model="form.address"
                                class="form_input">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="联系人">
                            <el-input disabled size="small" v-model="form.linkman"
                                class="form_input">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="联系电话">
                            <el-input disabled size="small" v-model="form.telephone"
                                class="form_input">
                            </el-input>
                        </el-form-item>
                    </el-col>
                </el-row>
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
            form: {
                storeId: '',
                name: '',
                province: '',
                city: '',
                area: '',
                address: '',
                linkman: '',
                telephone: '',
            },
            loading: false,
            boxLoading: false,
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
                this.getStoreListDetail();
            }
        },
        getStoreListDetail(){
            subapi._w.storeManage
                .getStoreDetails({id:this.form.id})
                .then((res) => {
                    if (res.err === 0) {
                        let rs = res.data;
                        this.form.name = rs.name;
                        this.form.province = rs.province;
                        this.form.city = rs.city;
                        this.form.area = rs.area;
                        this.form.address = rs.address;
                        this.form.linkman = rs.linkman;
                        this.form.telephone = rs.telephone;
                    }
                });
        },

        closeForm() {
            this.$emit("closeForm", true);
        },
    },
    components: {},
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
  