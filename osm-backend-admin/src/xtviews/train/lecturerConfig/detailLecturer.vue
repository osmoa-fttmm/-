<template slot-scope="scope">
    <div class="goods_main">
        <div class="title">讲师详情</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button plain size="medium " @click="closeForm" icon="el-icon-back"
                    type="primary">返回讲师列表</el-button>
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="13">
                        <el-form-item label="姓名" prop="name">
                            <el-input disabled required size="small" v-model="form.name" class="form_input" placeholder="请输入讲师姓名">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="手机号" prop="phone">
                            <el-input disabled required size="small" v-model="form.phone" class="form_input"
                                placeholder="请输入讲师手机号">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" >
                        <el-form-item label="讲师图片" required>
                            <UpAvatar :action="action" @input="upAvatarSuccess($event)" :value="form.coverImage" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="职称" prop="academicTitle">
                            <el-input disabled required size="small" v-model="form.academicTitle" class="form_input"
                                placeholder="请输入讲师职称">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="主讲课程" prop="courseInfo">
                            <el-input disabled required size="small" v-model="form.courseInfo" class="form_input"
                                placeholder="请输入主讲课程">
                            </el-input>
                        </el-form-item>
                    </el-col>
        
                        <el-col :span="20">
                            <el-form-item label="培训风格" >
                                <div v-for="(item, index) in styleInfo" :key="index" style="margin-bottom: 10px;display: inline-block;margin-top: 10px;
                                    box-shadow: rgba(0, 0, 0, 0.15) 1.95px 1.95px 2.6px;
                                    padding: 10px;">
                                    <span style="color: #606266">第
                                        <el-input disabled style="width: 50px" size="small" v-model.styleInfo="item.number"
                                            ></el-input><span style="margin: 0 10px">条</span>
                                    </span>
                                    <span style="margin: 0 10px">请输入培训风格：</span>
                                    <el-input disabled placeholder="请输入培训风格：" style="width: 500px" size="small"
                                        v-model.styleInfo="item.content" required></el-input>
                                   </div>

                                <div>
                                </div>
                            </el-form-item>
                        </el-col>

                        <el-col :span="20">
                            <el-form-item label="个人经历" >
                                <div v-for="(item, index) in experienceInfo" :key="index" style="margin-bottom: 10px;display: inline-block;margin-top: 20px;
                                    box-shadow: rgba(0, 0, 0, 0.15) 1.95px 1.95px 2.6px;
                                    padding: 10px;">
                                    <span style="color: #606266">第
                                        <el-input disabled style="width: 50px" size="small" v-model.experienceInfo="item.number"
                                            ></el-input><span style="margin: 0 10px">条</span>
                                    </span>
                                    <span style="margin: 0 10px">请输入个人经历：</span>
                                    <el-input disabled placeholder="请输入个人经历：" style="width: 500px" size="small"
                                        v-model.experienceInfo="item.content" required></el-input>
                
                                </div>

            
                            </el-form-item>
                        </el-col>
                        <el-col :span="20">

                        <el-form-item label="关联课程" >
                            <div v-for="(item, index) in relationCourseIds" :key="index" style="margin-bottom: 10px;display: inline-block;margin-top: 20px;
                                   box-shadow: rgba(0, 0, 0, 0.15) 1.95px 1.95px 2.6px;
                                    padding: 10px;
                                    width: 60%;
                                   ">
                                <el-col :span="12">
                                    <el-select disabled size="small" class="w100" clearable
                                        v-model.relationCourseIds="item.courseId" placeholder="请选择关联课程">
                                        <el-option v-for="ele in courseList" :key="ele.id" :label="ele.name"
                                            :value="ele.id">
                                        </el-option>
                                    </el-select>
                                </el-col>
                                <el-col :span="4" :offset="1">
                                    <el-button type="primary" size="mini" plain round icon="el-icon-search"
                                        @click="seeCourseConfig(item.courseId)">查看课程详情</el-button>
                                </el-col>


                            </div>

                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
        </div>
        <CourseDialog ref="courseDialogRef" />
    </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import CourseDialog from "@/xtcomponents/DrawDialog/courseDialog.vue";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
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
                name: "",
                academicTitle: "",
                courseInfo: "",
                coverImage: "",
                phone: "",
            },
            id: "",
            action: "",
            loading: false,
            boxLoading: false,
            styleInfo: [],
            experienceInfo: [],
            relationCourseIds: [],
            courseList: [],
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                name: [{ required: true, message: "请输入讲师姓名" }],
                academicTitle: [{ required: true, message: "请输入讲师职称" }],
                courseInfo: [{ required: true, message: "请输入主讲课程" }],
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
                this.getLecturerDetail();
            }
            this.action = this.$baseUrl + "core/sys/upload";
            this.getCourseList();
        },
        // 获取讲师
        getLecturerDetail() {
            this.boxLoading = true;
            subapi._w.trainManage
                .getLecturerDetail({ id: this.form.id })
                .then((res) => {
                    if (res.err === 0) {

                        let rs = res.data;
                        console.log('讲师详情');
                        console.log(rs);

                        this.form.name = rs.name;
                        this.form.academicTitle = rs.academicTitle;
                        this.form.courseInfo = rs.courseInfo;
                        this.form.coverImage = rs.coverImage;
                        this.form.phone = rs.phone;
                        this.styleInfo = rs.styleInfo.split(";").map((ele, index) => {
                            return {
                                content: ele,
                                number: index+1,
                                id: new Date().getTime(),
                            };
                        });

                        this.experienceInfo = rs.experienceInfo.split(";").map((ele, index) => {
                            return {
                                content: ele,
                                number: index+1,
                                id: new Date().getTime(),
                            };
                        });

                        this.relationCourseIds = rs.relationCourseIds.split(";").map((ele, index) => {
                            return {
                                courseId: ele,
                                id: new Date().getTime(),
                            };
                        });
                        this.boxLoading = false;
                    }
                });
        },
      
        closeForm() {
            this.form.name = "";
            this.form.academicTitle = "";
            this.form.courseInfo = "";
            this.form.coverImage = "";
            this.$emit("closeForm", true);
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
        seeCourseConfig(courseId) {
            if (courseId) {
                this.$refs.courseDialogRef.openDialog(courseId);
            } else {
                this.$message.error("请先选择课程");
            }
        },

    },
    components: {
        CourseDialog,
        UpAvatar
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
  