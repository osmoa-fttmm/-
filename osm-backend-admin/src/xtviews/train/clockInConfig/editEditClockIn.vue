<template>
    <div class="goods_main">
        <div class="title">打卡活动配置</div>
        <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
            <div class="head">
                <el-button plain size="medium " @click="closeForm" icon="el-icon-back"
                    type="primary">取消编辑，返回打卡活动列表</el-button>
            </div>
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false"
                label-position="top">
                <el-row>
                    <el-col :span="13">
                        <el-form-item label="标题" prop="title">
                            <el-input size="small" v-model="form.title" class="form_input" placeholder="请输入打卡活动名称">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="活动规则" prop="activityRule">
                            <el-input type="textarea" :rows="2" size="small" v-model="form.activityRule" class="form_input"
                                placeholder="请输入备注">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="千人千面模板" prop="templateId" required>
                            <el-col :span="8">
                                <el-select size="small" class="w100" clearable v-model="form.templateId"
                                    placeholder="请选择指定标签">
                                    <el-option v-for="ele in templateList" :key="ele.value" :label="ele.label"
                                        :value="ele.value">
                                    </el-option>
                                </el-select>
                            </el-col>
                            <el-col :span="2" :offset="1">
                                <el-button type="primary" size="mini" plain round icon="el-icon-search"
                                    @click="seeTemConfig()">查看千人千面模板配置</el-button>
                            </el-col>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="请上传封面图" required>
                            <UpAvatar :action="action" @input="upAvatarSuccess($event)" :value="form.coverImage" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="活动开始 - 结束时间" required>
                            <el-date-picker v-model="form.clockInTimeRange" @change="changeTimeRange($event)"
                                type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期">
                            </el-date-picker>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="活动结束拦截文案" prop="interceptTextEnd">
                            <el-input size="small" v-model="form.interceptTextEnd" class="form_input"
                                placeholder="请输入活动结束拦截文案">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="活动未开始拦截文案" prop="interceptTextNotStart">
                            <el-input size="small" v-model="form.interceptTextNotStart" class="form_input"
                                placeholder="请输入活动未开始拦截文案">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="活动下线拦截文案" prop="interceptTextOffline">
                            <el-input size="small" v-model="form.interceptTextOffline" class="form_input"
                                placeholder="请输入活动下线拦截文案">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="备注" prop="remark">
                            <el-input type="textarea" :rows="2" size="small" v-model="form.remark" class="form_input"
                                placeholder="请输入备注">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="是否上线" prop="activityStatus">
                            <el-radio-group v-model="form.activityStatus">
                                <el-radio :label="1">上线</el-radio>
                                <el-radio :label="2">不上线</el-radio>
                            </el-radio-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="13">
                        <el-form-item label="打卡配置项维护" required>
                            <div v-for="(item, index) in form.clockMaterial" :key="index"
                                style="margin-bottom: 10px;display: inline-block;margin-top: 20px;box-shadow: rgba(0, 0, 0, 0.24) 0px 3px 8px;padding: 10px;">
                                <span style="margin: 0 10px">打卡内容项</span><span
                                    style="background-color: red; color: #fff; cursor: pointer; margin-right: 20px;padding: 10px;margin-top: 20px;box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;border-radius: 5px;"
                                    @click="deleteOption(index)"><i></i> 删除此项</span>
                                <el-divider content-position="left"></el-divider>
                                <span style="margin: 0 10px">第</span>

                                <span style="color: #606266">
                                    <el-input style="width: 130px" size="small" v-model="form.clockMaterial[index].number"
                                        disabled></el-input><span style="margin: 0 10px">个</span>
                                </span>
                                <span style="margin: 0 10px"><span style="color: red;">*</span>标题：</span>
                                <el-input placeholder="请输入标题" style="width: 500px" size="small"
                                    v-model="form.clockMaterial[index].title"></el-input>
                                <el-row>
                                    <span style="margin: 0 10px">副标题：</span>
                                    <el-input placeholder="请输入副标题" style="width: 500px" size="small"
                                        v-model="form.clockMaterial[index].label"></el-input>
                                </el-row>
                                <el-row>
                                    <span style="margin: 0 10px">打卡说明：</span>
                                    <el-input type="textarea" :rows="2" placeholder="请输入打卡说明" style="width: 500px"
                                        size="small" v-model="form.clockMaterial[index].content"></el-input>
                                </el-row>
                                <el-row>
                                    <el-divider content-position="left"></el-divider>
                                    <span style="margin: 0 10px"><span style="color: red;">*</span>打卡要求：</span>
                                    <el-radio-group v-model="form.clockMaterial[index].type">
                                        <el-radio :label="1">单图片</el-radio>
                                        <el-radio :label="2">多图片</el-radio>
                                        <el-radio :label="3">视频</el-radio>
                                        <el-radio :label="4">文案</el-radio>
                                    </el-radio-group>
                                </el-row>
                            </div>
                            <div>
                                <span
                                    style="background-color: #409eff; color: #fff; cursor: pointer; margin-right: 20px;padding: 10px;margin-top: 20px;box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;border-radius: 5px;"
                                    @click="addOption()"><i></i> 新增选项</span>
                            </div>
                        </el-form-item>
                    </el-col>
                </el-row>
                <div class="footer">
                    <el-button type="primary" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">{{
                        loading ? "提交中 ..." :
                        "确 认 保 存" }}</el-button>
                </div>
            </el-form>
        </div>
        <TemDialog ref="temDialogRef" />
    </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import { formatDateTime } from "@/utils/utils.js";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";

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
                title: "",              // 主标题
                activityStatus: 1,          // 1上线 2下线
                activityRule: "",           // 活动规则
                coverImage: "",             // 封面图
                interceptTextEnd: "当前打卡活动已结束~",       // 活动结束拦截文案
                interceptTextNotStart: "当前打卡活动未开始~",  // 活动未开始拦截文案
                interceptTextOffline: "当前打开活动已下线~",   // 活动下线拦截文案
                endTime: "",                // 结束时间
                startTime: "",              // 开始时间
                templateId: "",             // 模板id
                type: 10,                   // 活动类型
                clockInTimeRange: [],       // 打卡时间范围
                clockMaterial: [
                    {
                        activityId: '',
                        number: 1,
                        id: new Date().getTime(),
                        content: "",
                        label: "",
                        title: "",
                        type: 1,
                        remark: "",
                        optionId: "",
                    }
                ]                          // 打卡活动配置                         

            },
            action: "",
            templateList: [],               // 千人千面模板列表
            loading: false,
            boxLoading: false,
            activityId:'',
            trainActivityClockId: '',
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                title: [{ required: true, message: "请输入打卡活动名称" }],
                activityStatus: [{ required: true, message: "请选择是否上线" }],
                activityRule: [{ required: true, message: "请输入活动规则" }],
                interceptTextEnd: [{ required: true, message: "请输入活动结束拦截文案" }],
                interceptTextNotStart: [{ required: true, message: "请输入活动未开始拦截文案" }],
                interceptTextOffline: [{ required: true, message: "请输入活动下线拦截文案" }],
                clockInTimeRange: [{ required: true, message: "请选择活动开始计结束时间" }],
                templateId: [{ required: true, message: "请选择千人千面模板" }],
            };
        },
    },
    created() {
        this.init();
    },
    watch: {},
    methods: {
        init() {
            console.log(this.actParams)
            if (this.actParams.id !== "s") {
                this.form.id = this.actParams.id;
                this.getDetail();
            }
            this.action = this.$baseUrl + "core/sys/upload";
            this.form.title = "";
            // 获取千人千面模板
            this.getListTemplate();
        },

        // 查询活动详情
        getDetail() {
            console.log(this.form.id)
            subapi._w.trainManage.loadClockActivityById({ id: this.form.id }).then((res) => {
                this.boxLoading = true;
                if (res.err === 0) {
                    let obj = res.data;
                    this.form.title = obj.title;
                    this.form.activityStatus = parseInt(obj.activityStatus);
                    this.form.activityRule = obj.activityRule;
                    this.form.coverImage = obj.coverImage;
                    this.form.interceptTextEnd = obj.interceptTextEnd;
                    this.form.interceptTextNotStart = obj.interceptTextNotStart;
                    this.form.interceptTextOffline = obj.interceptTextOffline;
                    this.form.endTime = obj.endTime;
                    this.form.startTime = obj.startTime;
                    this.form.templateId = obj.templateId;
                    this.form.type = parseInt(obj.type);
                    this.form.clockInTimeRange = [obj.startTime, obj.endTime];
                    let clockMaterial = obj.trainActivityClock.clockMaterial;
                    this.activityId = obj.trainActivityClock.activityId
                    this.trainActivityClockId = obj.trainActivityClock.id
                    let arr = []
                    clockMaterial.forEach((ele, i) => {
                        arr.push({
                            activityId: '',
                            number: i + 1,
                            id: new Date().getTime(),
                            content: ele.content,
                            label: ele.label,
                            title: ele.title,
                            type: parseInt(ele.type),
                            remark: ele.remark,
                            optionId: ele.id,
                        })
                    })
                    this.form.clockMaterial = arr
                    this.boxLoading = false;
                }
            });
        },

        // 新增配置项
        addOption() {
            // 新增时需要先校验当前每个配置项的title是否填写
            let flag = true
            this.form.clockMaterial.forEach((ele, i) => {
                if (!ele.title) {
                    flag = false
                }
            })
            if (!flag) {
                this.$message.error("请先填写当前配置项的标题");
                return
            }
            let obj = {
                activityId: '',
                number: this.form.clockMaterial.length + 1,
                id: new Date().getTime(),
                content: "",
                label: "",
                title: "",
                type: 1,
                remark: "",
                optionId: "",
            }
            this.form.clockMaterial.push(obj)
        },

        // 删除配置项，重新计算number
        deleteOption(index) {
            this.form.clockMaterial.splice(index, 1)
            this.form.clockMaterial.forEach((ele, i) => {
                ele.number = i + 1
            })
        },

        // 查看千人千面模板配置
        seeTemConfig() {
            if (this.form.templateId) {
                this.$refs.temDialogRef.openDialog(this.form.templateId);
            } else {
                this.$message.error("请先选择模板");
            }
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

        // 改变课程时间范围
        changeTimeRange(e) {
            this.form.startTime = formatDateTime(e[0]);
            // 结束时间将 00:00:00 变更为23:59:59
            this.form.endTime = formatDateTime(e[1]).split(" ")[0] + " 23:59:59";
            console.log(this.form.startTime, this.form.endTime)
        },

        upAvatarSuccess(e) {
            this.form.coverImage = e;
        },
        // 提交表单
        submitForm() {

            this.$refs.submitForm.validate((valid) => {
                if (valid) {
                    // 检查封面图是否上传
                    if (!this.form.coverImage) {
                        this.$message.error("请上传封面图");
                        return;
                    }
                    let flag = true
                    this.form.clockMaterial.forEach((ele, i) => {
                        if (!ele.title) {
                            flag = false
                        }
                    })
                    if (!flag) {
                        this.$message.error("请先填写当前配置项的标题");
                        return
                    }
                    let obj = {}
                    obj.id = this.form.id
                    obj.title = this.form.title
                    obj.activityStatus = this.form.activityStatus
                    obj.activityRule = this.form.activityRule
                    obj.coverImage = this.form.coverImage
                    obj.interceptTextEnd = this.form.interceptTextEnd
                    obj.interceptTextNotStart = this.form.interceptTextNotStart
                    obj.interceptTextOffline = this.form.interceptTextOffline
                    obj.endTime = this.form.endTime
                    obj.startTime = this.form.startTime
                    obj.templateId = this.form.templateId
                    obj.type = this.form.type
                    let trainActivityClock = {}
                    let clockMaterial = []
                    trainActivityClock.id = this.trainActivityClockId
                    trainActivityClock.activityId = this.activityId
                    trainActivityClock.clockMaterial = []
                    this.form.clockMaterial.forEach((ele, i) => {
                        clockMaterial.push({
                            id: ele.optionId,
                            content: ele.content,
                            label: ele.label,
                            title: ele.title,
                            type: ele.type,
                            remark: ele.remark,
                        })
                    })
                    trainActivityClock.clockMaterial = clockMaterial
                    obj.trainActivityClock = trainActivityClock
                    console.log(obj)
                    subapi._w.trainManage.saveOrUpdateClockActivity(obj).then((res) => {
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

        closeForm() {
            this.form.title = "";
            this.$emit("closeForm", true);
        },
    },
    components: {
        UpAvatar,
        formatDateTime,
        TemDialog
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
  