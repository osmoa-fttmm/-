<template>
    <div class="goods_main">
        <div class="title">受欢迎课程配置</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消编辑，返回受欢迎课程列表</el-button>
                <!-- <el-button type="primary" size="small" :loading="loading" @click="submitForm">{{ loading ? "提交中 ..." :
                      "保 存" }}</el-button> -->
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="请选择关联课程">
                            <el-col :span="8">
                                <el-select @change="selectCourse()" size="small" class="w100" clearable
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
                    <el-col :span="13">
                        <el-form-item label="排序" prop="indexNo">
                            <el-input type="number" size="small" v-model="form.indexNo" class="form_input"
                                placeholder="请输入受欢迎课程内容">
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
                id : "",
                indexNo: "0",
                courseId: "",
                courseNumber: "",
            },
            loading: false,
            boxLoading: false,
            courseList: [],
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                courseId: [{ required: true, message: "请选择课程" }],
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
                this.form.courseId = this.actParams.courseId;
                this.form.indexNo = this.actParams.indexNo;
            }
            this.getCourseList();
        },

        // 提交表单
        submitForm() {
            this.$refs.submitForm.validate((valid) => {
                if (valid) {

                    let obj = {}
                    obj.id = this.form.id;
                    obj.indexNo = this.form.indexNo;
                    obj.courseId = this.form.courseId;
                    obj.courseNumber = this.form.courseNumber;

                    this.loading = true;

                    subapi._w.trainManage.saveOrUpPopularCourse(obj).then((res) => {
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

        //获取课程列表
        getCourseList() {
            subapi._w.trainManage.getCourseSelectList({}).then((res) => {
                if (res.err === 0) {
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

        // 查看课程详情
        seeCourseConfig() {
            // 提示待完成
            this.$message.error("此功能待完成");
            // if (this.form.courseId) {
            //     this.$refs.courseDialogRef.openDialog(this.form.courseId);
            // } else {
            //     this.$message.error("请先选择课程");
            // }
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

    }
}
</style>
  