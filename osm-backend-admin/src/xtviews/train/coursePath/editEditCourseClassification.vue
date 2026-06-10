<template>
    <div class="goods_main">
        <div class="title">课程路线配置</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button plain size="medium " @click="closeForm" icon="el-icon-back"
                    type="primary">取消新增，返回课程路线列表</el-button>
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="13">
                        <el-form-item label="课程路线名称" prop="title">
                            <el-input size="small" v-model="form.title" class="form_input" placeholder="请输入课程路线名称">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="学习本课程路线预计所需时间" prop="reqNeedLearnTime">
                            <el-input size="small" v-model="form.reqNeedLearnTime" class="form_input"
                                placeholder="请输入学习本课程路线预计所需时间">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item required label="难度评分" prop="difficultyNo">
                            <el-rate v-model="form.difficultyNo" :colors="colors">
                            </el-rate>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="课程路线介绍" prop="info">
                            <el-input type="textarea" :rows="4" size="small" v-model="form.info" class="form_input"
                                placeholder="请输入课程路线介绍">
                            </el-input>
                        </el-form-item>
                    </el-col>

                    <el-col :span="24">
                        <el-form-item required label="课程路线标签（最多3个,可不填）">
                            <el-col :span="13">

                                <div v-for="(item, index) in courseTagList" :key="index" style="margin-bottom: 10px;display: inline-block;margin-top: 10px;
                                        box-shadow: rgba(0, 0, 0, 0.15) 1.95px 1.95px 2.6px;
                                        padding: 10px;">
                                    <span style="margin: 0 10px">请输入标签名：</span>
                                    <el-input placeholder="请输入课程标签：" style="width: 500px" size="small"
                                        v-model.courseTagList="item.content" required></el-input>
                                    <span
                                        style="padding: 10px; margin-top: 20px; box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;margin-left: 10px; background-color: #f56c6c;color: #fff;border-radius: 5px; cursor: pointer"
                                        @click="delcourseTagList(item.id)">删除该条课程路线标签<i
                                            class="el-icon-remove-outline"></i></span>
                                </div>
                            </el-col>
                            <el-col :span="13">
                                <div>
                                    <span style="background-color: #409eff; color: #fff; cursor: pointer; 
                                        margin-right: 20px;padding: 10px;margin-top: 20px;
                                        box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;border-radius: 5px;"
                                        @click="addcourseTagList()"><i></i> 新增一条课程路线标签</span>

                                </div>
                            </el-col>
                        </el-form-item>
                    </el-col>

                    <el-col :span="24">
                        <el-form-item label="完成课程路线是否发放奖励" required>
                            <el-radio-group v-model="form.isSendTrainIncentive">
                                <el-radio :label="1">是</el-radio>
                                <el-radio :label="2">否</el-radio>
                            </el-radio-group>
                        </el-form-item>
                    </el-col>
                    <el-col v-if="form.isSendTrainIncentive == 1" :span="20">
                        <el-form-item label="完成课程路线奖励" required>
                            <el-col :span="13">
                                <div>
                                    <span
                                        style="background-color: #409eff; color: #fff; cursor: pointer; margin-right: 20px;padding: 10px;margin-top: 20px;box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;border-radius: 5px;"
                                        @click="addTrainIncentiveRelations()"><i></i> 新增一个完成路线奖励</span>
                                </div>
                            </el-col>
                            <el-col :span="13">
                                <div v-for="(item, index) in trainIncentiveRelations" :key="index"
                                    style="margin-bottom: 10px;display: inline-block;margin-top: 20px;padding: 10px;">
                                    <span style="margin: 0 10px">选择奖励：</span>
                                    <el-select v-model.trainIncentiveRelations="item.priceId">
                                        <el-option v-for="ele in incentiveTemplateSelectList" :key="ele.id"
                                            :label="ele.name" :value="ele.id">
                                        </el-option>
                                    </el-select>
                                    <el-button type="primary" size="mini" plain round icon="el-icon-search"
                                        @click="seeLecturerConfig()">查看奖励详情</el-button>
                                </div>
                            </el-col>

                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="完成课程路线奖励" required>
                    <div v-for="(item, index) in trainCoursePathStages" :key="index"
                        style="font-weight: 600; margin-bottom: 10px;display: inline-block;margin-top: 20px;margin-left: auto;margin-right: auto; box-shadow: rgba(0, 0, 0, 0.08) 0px 4px 12px;padding: 10px;width: 70%;">
                        <el-col :span="13">
                            <span style="margin: 0 10px">第</span>
                            <span style="color: #606266">
                                <el-input style="width: 130px" size="small" v-model.trainCoursePathStages="item.number"
                                    disabled></el-input><span style="margin: 0 10px">个阶段</span>
                            </span>
                            <span style="margin: 0 10px">请输入阶段名称</span>
                            <el-input size="small" v-model.trainCoursePathStages="item.stageTitle" class="form_input"
                                placeholder="请输入课程路线阶段名称">
                            </el-input>
                        </el-col>
                        <el-col :span="6">
                            <div style="margin-top: 10px;">
                                <span
                                    style="padding: 10px; margin-top: 20px; box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;margin-left: 10px; background-color: #f56c6c;color: #fff;border-radius: 5px; cursor: pointer"
                                    @click="delChoose(index)">
                                    <i class="el-icon-remove-outline"></i>
                                    删除阶段
                                </span>
                            </div>
                        </el-col>
                        <div v-for="(subitem, subindex) in item.courses" :key="subindex"
                        style="font-weight: 600; margin-bottom: 10px;display: inline-block;margin-top: 20px;margin-left: auto;margin-right: auto; box-shadow: rgba(0, 0, 0, 0.08) 0px 4px 12px;padding: 10px;width: 70%;">
                        <el-col :span="20">
                            <div style="margin-top: 10px;"></div>
                            <span style="margin: 0 10px">请选择课程：</span> <span
                                style="padding: 10px;background-color: #409eff;color: #fff;border-radius: 5px;">预览课程</span>
                            <el-select size="small" class="w100" clearable v-model="trainCoursePathStages[index].courses[subindex].id"
                                placeholder="请选择课程">
                                <el-option v-for="ele in courseList" :key="ele.id" :label="ele.name"
                                    :value="ele.id">
                                </el-option>
                            </el-select>

                        </el-col>

                        <el-col :span="6">
                            <div style="margin-top: 10px;">
                                <span
                                    style="padding: 10px; margin-top: 20px; box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;margin-left: 10px; background-color: #f56c6c;color: #fff;border-radius: 5px; cursor: pointer"
                                    @click="delSubChoose(index,subindex,item.id)">
                                    <i class="el-icon-remove-outline"></i>
                                    删除课程
                                </span>
                            </div>
                        </el-col>
                        </div>
                        <el-col :span="13">
                                <div>
                                    <span style="background-color: #409eff; color: #fff; cursor: pointer; 
                                        margin-right: 20px;padding: 10px;margin-top: 20px;
                                        box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;border-radius: 5px;"
                                        @click="addNewCourse(index)"><i></i> 新增一个课程</span>

                                </div>
                            </el-col>
                    </div>
                    <el-col :span="13">
                                <div>
                                    <span style="background-color: #409eff; color: #fff; cursor: pointer; 
                                        margin-right: 20px;padding: 10px;margin-top: 20px;
                                        box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;border-radius: 5px;"
                                        @click="addNewStages()"><i></i> 新增一个阶段</span>

                                </div>
                            </el-col>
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
                    <el-button type="primary" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">{{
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
            form: {
                id: "",
                info: '',
                title: "",
                remark: "",
                difficultyNo: "",
                reqNeedLearnTime: "",
                isSendTrainIncentive: 2,
            },
            trainCoursePathStages: [{
                number: '1',
                indexNo: 1,
                stageTitle: '',
                courses: [
                    {id:''}
                ],
            }],
            courseTagList: [],
            loading: false,
            boxLoading: false,
            trainIncentiveRelations: [],
            courseList: [],
            colors: ['#99A9BF', '#F7BA2A', '#FF9900']
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                title: [{ required: true, message: "请输入课程路线名称" }],
                info: [{ required: true, message: "请输入课程路线介绍" }],
                difficultyNo: [{ required: true, message: "请选择难度评分" }],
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
                this.getCoursePathDetail();
            }
            this.getIncentiveTemplateSelectList();
            this.getCourseList();
        },
        getCoursePathDetail() {
            this.boxLoading = true;
            subapi._w.trainManage.getCoursePathDetail({ id: this.form.id }).then((res) => {
                if (res.err === 0) {
                    let rs = res.data;
                    this.form.title = rs.title;
                    this.form.info = rs.info;
                    this.form.remark = rs.remark;
                    this.form.difficultyNo = parseInt(rs.difficultyNo);
                    this.form.reqNeedLearnTime = rs.reqNeedLearnTime;
                    let isSendTrainIncentive = 2;
                    if(rs.trainIncentiveTemplates.length > 0) {
                        isSendTrainIncentive = 1;
                    }
                    this.form.isSendTrainIncentive =  isSendTrainIncentive;
                    this.trainCoursePathStages = rs.trainCoursePathStages;
                    this.trainCoursePathStages.forEach((ele) => {
                        let courseNumber = 1;
                        ele.courses.forEach((item) => {
                            item.id = item.id;
                            item.indexNo = courseNumber++;
                            item.number = courseNumber++;
                            item.sort = item.indexNo;
                        });
                        ele.coursePathId = this.form.id;
                    });
                    let number = 1;
                    this.trainCoursePathStages.forEach((ele) => {
                        // 按照indexNo排序
                        ele.courses.sort((a, b) => a.indexNo - b.indexNo);
                        ele.number = number++;
                    });
                    this.trainIncentiveRelations = rs.trainIncentiveRelations;
                    this.courseTagList = rs.tag.split(',').map((ele) => {
                        return {
                            content: ele,
                            id: new Date().getTime(),
                        };
                    });
                    this.boxLoading = false;
                }
            });
        },
        //获取课程列表
        getCourseList() {
            subapi._w.trainManage.getCourseSelectList({}).then((res) => {
                if (res.err === 0) {
                    console.log('课程列表');
                    console.log(res.data);
                    let rs = res.data;
                    rs.forEach((ele) => {
                        this.courseList.push({
                            name: ele.title,
                            id: ele.id,
                            courseNumber: ele.courseNumber,
                        });
                    });
                }
            });
        },
        // 新增一个阶段
        addNewStages() {
            let len = this.trainCoursePathStages.length;

            if (len == 0) {
                this.trainCoursePathStages.push({
                    number: '1',
                    indexNo: 1,
                    stageTitle: '',
                    courses: [
                        {id:''}
                    ],
                });
            } else {
                console.log(this.trainCoursePathStages);
                // is full = ele.stageTitle 有值 && ele.course数组内每一个id都不为空
                let isFull = this.trainCoursePathStages.every((ele) => ele.stageTitle && ele.courses.every((item) => item.id) );
                let lastNum = this.trainCoursePathStages[len - 1].number;
                if (isFull) {
                    this.trainCoursePathStages.push({
                        number: parseInt(lastNum) + 1,
                        indexNo: parseInt(lastNum) + 1,
                        stageTitle: '',
                        questionId: '',
                        courses: [
                            {id:''}
                        ],
                    });
                } else {
                    this.$message.error("请先补齐当前的阶段信息!");
                }
            }
        },
        // 提交表单
        submitForm() {

            this.$refs.submitForm.validate((valid) => {
                if (valid) {
                    // 至少要有一个阶段
                    if (this.trainCoursePathStages.length == 0) {
                        this.$message.error("请至少添加一个阶段!");
                        return;
                    }
                    let obj = {}
                    // 先检验每一个阶段的信息是否完整
                    let isFull = this.trainCoursePathStages.every((ele) => ele.stageTitle && ele.courses.every((item) => item.id) );
                    if (isFull) {
                        obj.trainCoursePathStages = this.trainCoursePathStages;
                    } else {
                        this.$message.error("请先补齐当前的阶段信息!");
                        return;
                    }
                    obj.id = this.form.id;
                    obj.title = this.form.title;
                    obj.info = this.form.info;
                    obj.remark = this.form.remark;
                    obj.difficultyNo = this.form.difficultyNo;
                    obj.reqNeedLearnTime = this.form.reqNeedLearnTime;
                    if (this.form.isSendTrainIncentive == 1) {
                        let trainIncentiveRelations = this.trainIncentiveRelations;
                        trainIncentiveRelations.forEach((ele) => {
                            ele.incentiveId = ele.priceId;
                            ele.source = '3';
                        });
                        obj.trainIncentiveRelations = trainIncentiveRelations;
                    }
                
                    //      tag = this.courseTagList 里的每一个content转成字符串;
                    obj.tag = this.courseTagList.map((ele) => ele.content).join(',');
    
                    // this.loading = true;
                    console.log('提交的数据');
                    console.log(obj);
                    subapi._w.trainManage.addOrUpCoursePath(obj).then((res) => {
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
        // 获取完课奖励列表
        getIncentiveTemplateSelectList() {
            subapi._w.trainManage.getIncentiveTemplateSelectList({}).then((res) => {
                if (res.err === 0) {
                    console.log('完课奖励')
                    console.log(res);
                    let arr = [];
                    let rs = res.data;
                    rs.forEach((ele) => {
                        arr.push({
                            name: ele.title,
                            id: ele.id,
                        });
                    });
                    this.incentiveTemplateSelectList = arr;
                }
            });
        },
        // 新增一条完课奖励
        addTrainIncentiveRelations() {

            let len = this.trainIncentiveRelations.length;

            if (len == 0) {
                this.trainIncentiveRelations.push({
                    id: new Date().getTime(),
                    priceId: '',
                    number: '1',
                });
            } else {
                let isFull = this.trainIncentiveRelations.every((ele) => ele.priceId);
                let lastNum = this.trainIncentiveRelations[len - 1].number;
                if (isFull) {
                    this.trainIncentiveRelations.push({
                        id: new Date().getTime(),
                        priceId: '',
                        number: parseInt(lastNum) + 1,
                    });
                } else {
                    this.$message.error("请先补齐当前的完课奖励信息!");
                }
            }
        },
        // 新增一条课程标签
        addcourseTagList() {
            let len = this.courseTagList.length;

            if (len == 0) {
                this.courseTagList.push({
                    content: "",
                    id: new Date().getTime(),
                });
            } else {
                let isFull = this.courseTagList.every((ele) => ele.content);

                if (isFull) {
                    this.courseTagList.push({
                        content: "",
                        id: new Date().getTime(),
                    });
                } else {
                    this.$message.error("请先补齐当前的课程路线标签!");
                }
            }
        },

        // 删除一条课程标签
        delcourseTagList(id) {
            this.courseTagList = this.courseTagList.filter((ele) => ele.id !== id);
        },
        closeForm() {
            this.form.title = "";
            this.$emit("closeForm", true);
        },
        delChoose(index) {
            this.trainCoursePathStages = this.trainCoursePathStages.filter((ele, i) => i !== index);
        },
        delSubChoose(index, subindex, id) {
            this.trainCoursePathStages[index].courses = this.trainCoursePathStages[index].courses.filter((ele, index) => index !== subindex);
            // 重新计算sort
            this.trainCoursePathStages[index].courses.forEach((ele, index) => {
                ele.sort = index + 1;
            });
        },
        addNewCourse(index) {
            let len = this.trainCoursePathStages[index].courses.length;
            if (len == 0) {
                this.trainCoursePathStages[index].courses.push({
                    id: '',
                    sort: 1,
                });
            } else {
                let isFull = this.trainCoursePathStages[index].courses.every((ele) => ele.id);
                if (isFull) {
                    this.trainCoursePathStages[index].courses.push({
                        id: '',
                        sort: len + 1,
                    });
                } else {
                    this.$message.error("请先补齐当前的课程信息!");
                }
            }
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
}
</style>
  