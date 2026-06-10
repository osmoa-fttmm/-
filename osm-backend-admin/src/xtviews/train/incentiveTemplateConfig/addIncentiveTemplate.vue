<template>
    <div class="goods_main">
        <div class="title">激励模板配置</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消新增，返回激励模板列表</el-button>
                <!-- <el-button type="primary" size="small" :loading="loading" @click="submitForm">{{ loading ? "提交中 ..." :
                      "保 存" }}</el-button> -->
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="13">
                        <el-form-item label="激励模板名称" prop="title" required>
                            <el-input required size="small" v-model="form.title" class="form_input" placeholder="请输入激励模板名称">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="激励模板类型" prop="type">
                            <el-radio-group v-model="form.type" @change="selectType($event)">
                                <el-radio :label="1">培训通课程积分</el-radio>
                                <el-radio :label="2">培训通用户头衔</el-radio>
                                <el-radio :label="3">会员小程序珍珠币</el-radio>
                                <el-radio :label="4">会员小程序礼品</el-radio>
                                <el-radio :label="5">口头奖励</el-radio>
                            </el-radio-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13" v-if="form.type == 2">
                        <el-form-item label="请选择头衔"  required>
                            <el-col :span="8">
                                <el-select @change="changeTitle($event)"  size="small" class="w100" clearable
                                    v-model="form.titleId" placeholder="请选择头衔">
                                    <el-option v-for="ele in titleList" :key="ele.id" :label="ele.name" :value="ele.id">
                                    </el-option>
                                </el-select>
                            </el-col>
                            <el-col :span="2" :offset="1">
                                <el-button type="primary" size="mini" plain round icon="el-icon-search"
                                    @click="seeTitileConfig">查看头衔详情</el-button>
                            </el-col>
                        </el-form-item>

                    </el-col>
                    <el-col :span="13" v-if="form.type == 4">
                        <el-form-item label="请选择礼品" required>
                            <el-col :span="8">
                                <el-select size="small" class="w100" clearable
                                    v-model="form.prizeId" placeholder="请选择礼品">
                                    <el-option v-for="ele in prizeList" :key="ele.id" :label="ele.name" :value="ele.id">
                                    </el-option>
                                </el-select>
                            </el-col>
                            <el-col :span="2" :offset="1">
                                <el-button type="primary" size="mini" plain round icon="el-icon-search"
                                    @click="seePrizeConfig">查看礼品详情</el-button>
                            </el-col>
                        </el-form-item>

                    </el-col>
                    <el-col :span="13" v-if="form.type == 1 || form.type == 3">
                        <el-form-item label="请输入数值" required>
                            <el-input required size="small" type="number" v-model="form.number" class="form_input" placeholder="请输入数值">
                            </el-input> 
                        </el-form-item>

                    </el-col>
                    <el-col :span="13" v-if="form.type == 5">
                        <el-form-item label="请输入内容" required>
                            <el-input required size="small" v-model="form.wordPrize" class="form_input" placeholder="请输入内容">
                            </el-input> 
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
        <CourseDialog ref="courseDialogRef" />
    </div>
</template>
  
<script>
import subapi from "@/api/subapi";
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
                type: 1,
                title: "",
                titleId: "",
                prizeId: "",
                number: 0,
                wordPrize: "",
            },
            loading: false,
            boxLoading: false,
            prizeList: [],
            titleList: [],
            currentTitleText : '',
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                title: [{ required: true, message: "请输入激励模板名称" }],
                type: [{ required: true, message: "请选择激励模板类型" }],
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
                
            }
            this.getPrizeSelectList();
            this.getTitleSelectList();
        },

        // 提交表单
        submitForm() {
            this.$refs.submitForm.validate((valid) => {
                if (valid) {
                    let obj = {}
                    obj.title = this.form.title;
                    obj.type = this.form.type;
                    

                    // type = 1或者3 培训通课程积分或者会员小程序珍珠币 大于0 
                    // type = 2或者4 培训通用户头衔或者会员小程序礼品 不能为空
                    // type = 5 口头奖励 不能为空
                    if(this.form.type == 1 || this.form.type == 3){
                        if(this.form.number <= 0){
                            this.$message.error("请输入数值，不能为0!");
                            return;
                        }
                        obj.integralNo = this.form.number;
                        if(this.form.type == 1){
                            obj.info = '培训通课程积分'+this.form.number+'分';
                        }else{
                            obj.info = '会员小程序珍珠币'+this.form.number+'个';
                        }
                    }else if(this.form.type == 2){
                        if(!this.form.titleId){
                            this.$message.error("请选择头衔!");
                            return;
                        }
                        obj.trainTitleId = this.form.titleId;
                        obj.info = '培训通头衔：'+this.currentTitleText;
                    }else if(this.form.type == 4){
                        if(!this.form.prizeId){
                            this.$message.error("请选择礼品!");
                            return;
                        }
                        obj.giftId = this.form.prizeId;
                        obj.info = '会员小程序礼品'+this.prizeList.find((item) => item.id == this.form.prizeId).name;
                    }else if(this.form.type == 5){
                        if(!this.form.wordPrize){
                            this.$message.error("请输入口头奖励内容!");
                            return;
                        }
                        obj.verbalReward = this.form.wordPrize;
                        obj.info = '口头奖励'+this.form.wordPrize;
                    }

                    this.loading = true;
                    // console.log(obj);
                    subapi._w.trainManage.addIncentiveTemplate(obj).then((res) => {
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

        //获取奖品信息
        getPrizeSelectList() {

            let giftType = '1'
            subapi._w.trainManage.getPrizeSelectList({giftType}).then((res) => {
                if (res.err === 0) {
                    let arr = [];
                    let rs = res.data;
                    rs.forEach((ele) => {
                        arr.push({
                            name: ele.prizeName,
                            id: ele.id,
                        });
                    });
                    this.prizeList = arr;
                }
            });
        },

        // 更改头衔选择
        changeTitle(e) {
            console.log(e);
            // this.currentTitleText = e;
            this.currentTitleText = this.titleList.find((item) => item.id == e).name;
        },

        // 查看小程序礼品详情
        seePrizeConfig() {
            if (this.form.templateId) {
                this.$refs.temDialogRef.openDialog(this.form.templateId);
            } else {
                this.$message.error("请先选择模板");
            }
        },

        // 查看头衔
        seeTitileConfig() {
            if (this.form.courseId) {
                this.$refs.courseDialogRef.openDialog(this.form.courseId);
            } else {
                this.$message.error("请先选择课程");
            }
        },

        //获取头衔列表
        getTitleSelectList() {
            subapi._w.trainManage.getTitleSelectList({}).then((res) => {
                if (res.err === 0) {
                    console.log('头衔列表');
                    console.log(res.data);
                    let rs = res.data;
                    rs.forEach((ele) => {
                        this.titleList.push({
                            name: ele.title,
                            id: ele.id,
                        });
                    });
                }
            });
        },

        // selectType
        selectType(e) {
            console.log(e);
        },

        closeForm() {
            this.$emit("closeForm", true);
        },
    },
    components: {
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

    }
}
</style>
  