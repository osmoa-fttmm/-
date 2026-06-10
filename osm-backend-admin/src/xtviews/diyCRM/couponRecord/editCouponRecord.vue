<template>
    <div class="goods_main">
        <div class="title">公告编辑</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消编辑，返回公告列表</el-button>
                <!-- <el-button type="primary" size="small" :loading="loading" @click="submitForm">{{ loading ? "提交中 ..." :
                      "保 存" }}</el-button> -->
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="13">
                        <el-form-item label="公告内容" prop="noticeContent">
                            <el-input editNotice type="textarea" :rows="2" size="small" v-model="form.noticeContent"
                                class="form_input" placeholder="请输入公告内容">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="千人千面模板" prop="templateId">
                            <el-col :span="8">
                                <el-select editNotice size="small" class="w100" clearable v-model="form.templateId"
                                    placeholder="请选择指定标签">
                                    <el-option v-for="ele in templateList" :key="ele.value" :label="ele.label"
                                        :value="ele.value">
                                    </el-option>
                                </el-select>
                            </el-col>
                            <el-col :span="2" :offset="1">
                                <el-button type="primary" size="mini" plain round icon="el-icon-search"
                                    @click="seeTemConfig">查看千人千面模板配置</el-button>
                            </el-col>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="公告类型" prop="type">
                            <el-radio-group editNotice v-model="form.type">
                                <el-radio :label="1">首页公告</el-radio>
                                <el-radio :label="2">课程公告</el-radio>
                            </el-radio-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" v-if="form.type == 2">
                        <el-form-item label="请选择关联课程">
                            <el-col :span="8">
                                <el-select editNotice @change="selectCourse()" size="small" class="w100" clearable
                                    v-model="form.courseId" placeholder="请选择关联课程">
                                    <el-option v-for="ele in courseList" :key="ele.id" :label="ele.name" :value="ele.id">
                                    </el-option>
                                </el-select>
                            </el-col>
                            <el-col :span="2" :offset="1">
                                <el-button type="primary" size="mini" plain round icon="el-icon-search"
                                    @click="seeCourseConfig">查看课程详情</el-button>
                            </el-col>
                        </el-form-item>

                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="是否上线" prop="online">
                            <el-radio-group editNotice v-model="form.online">
                                <el-radio :label="1">上线</el-radio>
                                <el-radio :label="0">不上线</el-radio>
                            </el-radio-group>
                        </el-form-item>
                    </el-col>
                </el-row>
                <div class="footer">
                    <el-button type="success" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">{{
                        loading ? "提交中 ..." :
                        "确 认 保 存" }}</el-button>
                </div>
            </el-form>
            <el-dialog :visible.sync="imgDialog" custom-class="imgDialog" width="450px">
                <img style="width: 375px; height: 812px; margin: 0 auto" src="../../../assets/imgs/example.png" alt="" />
            </el-dialog>
        </div>
        <TemDialog ref="temDialogRef" />
        <CourseDialog ref="courseDialogRef" />
    </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import xEditor from "@/xtcomponents/xtComps/xEditor";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";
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
                noticeContent: "",
                templateId: "",
                courseId: "",
                courseNumber: "",
                online: 1,
            },
            loading: false,
            isFooter: false,
            imgDialog: false,
            isClear: false,
            boxLoading: false,
            storeOptions: [], //门店总数据
            storeList: [], //门店展示数据
            tagList: [], //自定义标签列表
            productBaseList: [],
            initialRmgTagList: [], //初始rfm标签值
            templateList: [],
            courseList: [],
            id: "",
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                noticeContent: [{ required: true, message: "请输入公告内容" }],
                templateId: [{ required: true, message: "请选择千人千面模板" }],
                type: [{ required: true, message: "请选择题型" }],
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
                this.getNoticeDetail();
            }
            this.getListTemplate();
            this.getCourseList();
        },
        // 提交表单
        submitForm() {
            this.$refs.submitForm.validate((valid) => {
                if (valid) {
                    // 当type为2时，需要判断是否选择了课程
                    if (this.form.type == 2 && !this.form.courseId) {
                        this.$message.error("请选择关联课程");
                        return;
                    }

                    let obj = {}
                    obj.id = this.form.id;
                    obj.content = this.form.noticeContent;
                    obj.type = this.form.type;
                    obj.scopeTemplateId = this.form.templateId;
                    obj.online = this.form.online;
                    if (this.form.type == 2) {
                        obj.courseId = this.form.courseId;
                        obj.courseNumber = this.form.courseNumber;
                    }
                    this.loading = true;

                    subapi._w.trainManage.updateNotice(obj).then((res) => {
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
        getListTemplate() {
            subapi._w.templateManage.getListTemplate({}).then((res) => {
                if (res.err === 0) {
                    let arr = [];
                    let rs = res.data.list;
                    rs.forEach((ele) => {
                        arr.push({
                            label: ele.templateName,
                            value: ele.id,
                        });
                    });
                    this.templateList = arr;
                }
            });
        },
        // 查看模板详情
        seeTemConfig() {
            if (this.form.templateId) {
                this.$refs.temDialogRef.openDialog(this.form.templateId);
            } else {
                this.$message.error("请先选择模板");
            }
        },
        // 查看课程详情
        seeCourseConfig() {
            if (this.form.courseId) {
                this.$refs.courseDialogRef.openDialog(this.form.courseId);
            } else {
                this.$message.error("请先选择课程");
            }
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
        // 获取公告详情
        getNoticeDetail() {
            this.boxLoading = true;
            subapi._w.trainManage
                .getNoticePageList({ id: this.form.id })
                .then((res) => {
                    if (res.err === 0) {
                        let rs = res.data.list[0];

                        this.form.noticeContent = rs.content;
                        this.form.templateId = rs.scopeTemplateId;
                        this.form.online = parseInt(rs.online);
                        this.form.courseId = rs.courseId;
                        this.form.courseNumber = rs.courseNumber;
                        this.form.type = parseInt(rs.type);
                        this.boxLoading = false;
                    }
                });
        },

        // 选择课程事件
        selectCourse() {
            let obj = this.courseList.find((ele) => ele.id == this.form.courseId);
            this.form.courseNumber = obj.courseNumber;
        },
        closeForm() {
            this.$emit("closeForm", true);
        },
    },
    components: {
        xEditor,
        TemDialog,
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

        ::v-deep .imgDialog {
            .el-dialog__header {
                background-color: #fff !important;
            }
        }
    }
}
</style>
  