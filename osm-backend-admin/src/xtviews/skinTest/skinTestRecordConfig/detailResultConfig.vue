<template>
    <div class="goods_main">
        <div class="title">答题记录</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">返回肌肤测试记录列表</el-button>
            </div>
            <div class="head">
                <el-tag>{{ '肤龄：' + skinTestSkinResult.skinAge }}</el-tag>
                <el-tag type="success">{{ '肤色：' + skinTestSkinResult.skinColor }}</el-tag>
                <el-tag type="info">{{ '肤质：' + skinTestSkinResult.skinType }}</el-tag>
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-tabs v-model="activeName">
                        <el-tab-pane label="答题记录" name="first">
                            <el-card class="box-card">
                                <div v-for="(item, index) in testQuestionList" :key="index"
                                    style="margin-bottom: 10px;display: block;margin-top: 20px;">
                                    <el-col :span="13">
                                        <el-form-item :label="item.questionSort + '.' + item.questionName" prop="name">
                                            <el-input disabled size="small" v-model="item.optionName" class="form_input">
                                            </el-input>
                                        </el-form-item>
                                    </el-col>
                                </div>
                            </el-card>
                        </el-tab-pane>
                        <el-tab-pane label="分类得分" name="second">
                            <div v-for="(item, index) in skinTestTypeResultList" :key="index"
                                style="margin-bottom: 10px;display: block;margin-top: 20px;">
                                <el-card class="box-card" v-if="item.name != '总分'">

                                    <el-col :span="13">
                                        <el-form-item :label="item.name + ' 总分：' + item.topScore">
                                            <el-input disabled size="small" v-model="item.score" class="form_input">
                                            </el-input>
                                        </el-form-item>
                                    </el-col>

                                </el-card>

                            </div>
                        </el-tab-pane>
                        <el-tab-pane label="结果分析" name="third">
                            <div v-for="(item, index) in skinTestAnalyseResultList" :key="index"
                                style="margin-bottom: 10px;display: block;margin-top: 20px;">
                                <el-card class="box-card">
                                    <div slot="header" class="clearfix">
                                        <span>{{ item.topTitleName + ' 问题：' + item.titleName }}</span>
                                    </div>
                                    <el-col :span="13">
                                        <div v-html="sanitizeHtml(item.problemAnalyse)" style="border-radius: 20px; padding: 10px; box-shadow: rgba(50, 50, 105, 0.15) 0px 2px 5px 0px, rgba(0, 0, 0, 0.05) 0px 1px 1px 0px;">
                                            </div>
                                        <div v-html="sanitizeHtml(item.nursingAdvice)" style="border-radius: 20px;margin-top: 20px; margin-bottom: 10px; padding: 10px;box-shadow: rgba(50, 50, 105, 0.15) 0px 2px 5px 0px, rgba(0, 0, 0, 0.05) 0px 1px 1px 0px;">
                                           </div>
                                    </el-col>

                                </el-card>

                            </div>
                        </el-tab-pane>
                        <el-tab-pane label="产品推荐" name="fourth">
                            <div v-for="(item, index) in skinTestProductResultList" :key="index"
                                style="width: max-content;margin-left: 10px; margin-bottom: 10px;display: block;margin-top: 20px;border-radius: 20px; padding: 10px; box-shadow: rgba(50, 50, 105, 0.15) 0px 2px 5px 0px, rgba(0, 0, 0, 0.05) 0px 1px 1px 0px;">
                                <el-card class="box-card">
                                    <!-- <div style=""> -->
                                    <el-col :span="13">
                                        <el-form-item :label="item.productName">
                                            <el-tag>{{ item.productSubName }}</el-tag>
                                            <el-divider></el-divider>

                                            <el-image lazy :preview-src-list="item.pictureList" style="max-width: 100px; height: 150px; " :src="item.productPicture"
                                                fit="contain"></el-image>
                                        </el-form-item>
                                    </el-col>
                                <!-- </div> -->
                                </el-card>

                            </div>
                        </el-tab-pane>
                    </el-tabs>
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
                resultId: "",           // 结果id

            },
            testQuestionList: [],    // 问题列表
            skinTestAnalyseResultList: [],   // 分析结果列表
            skinTestProductResultList: [],   // 产品推荐列表
            skinTestSkinResult: [],          // 分类得分
            skinTestTypeResultList: [],      // 分类得分列表
            loading: false,
            boxLoading: false,
            activeName: 'first'
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {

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
                this.form.resultId = this.actParams.id;
                // 获取分类详情
                this.getDetail1();
                this.getDetail2();
            }
        },
        // 分类详情
        getDetail1() {
            this.boxLoading = true;
            subapi._w.skinTestManage
                .getResultInfo({ resultId: this.form.resultId })
                .then((res) => {
                    if (res.err === 0) {
                        let rs = res.data.list;
                        console.log("getResultInfo");
                        console.log(rs);
                        let testQuestionList = [];
                        rs.forEach((item) => {
                            let testQuestion = {};
                            testQuestion.optionName = item.optionName;
                            testQuestion.questionName = item.questionName;
                            testQuestion.questionSort = parseInt(item.questionSort);
                            testQuestionList.push(testQuestion);
                        });
                        // 根据questionSort正向排序
                        testQuestionList.sort(function (a, b) {
                            return a.questionSort - b.questionSort;
                        });
                        this.testQuestionList = testQuestionList;
                        this.boxLoading = false;
                    }
                });
        },
        getDetail2() {
            this.boxLoading = true;
            subapi._w.skinTestManage
                .getResultDetail({ resultId: this.form.resultId })
                .then((res) => {
                    if (res.err === 0) {
                        let rs = res.data;
                        this.skinTestAnalyseResultList = rs.skinTestAnalyseResultList;
                        this.skinTestProductResultList = rs.skinTestProductResultList;
                        this.skinTestProductResultList.forEach((item) => {
                            item.pictureList = [item.productPicture];
                        });
                        this.skinTestSkinResult = rs.skinTestSkinResult;

                        this.skinTestTypeResultList = rs.skinTestTypeResultList;
                        console.log(skinTestTypeResultList);
                        this.boxLoading = false;
                    }
                });
        },
        sanitizeHtml(html) {
            if (!html) return ''
            // 移除 script/iframe/object/embed 标签及事件属性，保留常规富文本标签
            return html
                .replace(/<script[\s\S]*?<\/script>/gi, '')
                .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
                .replace(/<object[\s\S]*?<\/object>/gi, '')
                .replace(/<embed[\s\S]*?>/gi, '')
                .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
                .replace(/on\w+\s*=\s*\S+/gi, '')
                .replace(/javascript\s*:/gi, '')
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

    .text {
        font-size: 14px;
    }

    .item {
        margin-bottom: 18px;
    }

    .clearfix:before,
    .clearfix:after {
        display: table;
        content: "";
    }

    .clearfix:after {
        clear: both
    }

    .box-card {
        width: 1000px;
    }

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
  