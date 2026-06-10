<template>
    <div class="goods_main">
        <div class="container" v-loading="boxLoading">
            <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules"
                :validate-on-rule-change="false" label-position="top" size="mini">
                <el-row :gutter="20">
                    <el-col :span="24">
                        <el-form-item label="名称" prop="name">
                            <el-input v-model="form.name" class="form_input" placeholder="请输入名称">
                            </el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="关联礼品" prop="relation_gift">
                            <el-select filterable size="small" class="w100" clearable v-model="form.relation_gift"
                                placeholder="请选择关联礼品">
                                <el-option v-for="ele in myGiftsList" :key="ele.id" :label="ele.name" :value="ele.id">
                                </el-option>
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="关联门店（支持多门店联动，可多选）" prop="relation_store">
                            <el-select filterable multiple collapse-tags size="small" class="w100" clearable v-model="form.relation_store"
                                placeholder="请选择关联门店（可多选）">
                                <el-option v-for="ele in storeList" :key="ele.id" :label="ele.name" :value="ele.id">
                                </el-option>
                            </el-select>
                            <div class="form-tip">用户的归属门店必须在所选门店内才能领取签到礼</div>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="背景图">
                            <UpAvatar :action="uploadAction" v-model="form.bg_image" />
                            <div class="form-tip">建议尺寸 750×1624，留空使用默认背景</div>
                            <!-- 默认背景预览：仅展示，不写入 form.bg_image，保持"留空 → 小程序兜底"契约 -->
                            <div class="default-bg-preview">
                                <span class="label">当前默认背景：</span>
                                <el-image
                                    :src="DEFAULT_BG_URL"
                                    :preview-src-list="[DEFAULT_BG_URL]"
                                    class="preview-img"
                                    fit="contain"
                                />
                            </div>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="按钮文案">
                            <el-input
                                v-model="form.btn_text"
                                class="form_input"
                                maxlength="50"
                                show-word-limit
                                placeholder="不填则显示「领取签到礼」"
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="按钮背景色">
                            <BtnBgPicker v-model="form.btn_bg" :btn-text="form.btn_text" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="开始结束时间" prop="timeHorizon">
                            <el-date-picker v-model="form.timeHorizon" type="datetimerange" range-separator="至"
                                start-placeholder="开始日期" end-placeholder="结束日期">
                            </el-date-picker>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="核销方式" prop="auto_write_off">
                            <el-radio-group v-model="form.auto_write_off">
                                <el-radio label="1">自动核销</el-radio>
                                <el-radio label="0">人工核销（用户到店扫码核销）</el-radio>
                            </el-radio-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="是否上线" prop="status">
                            <el-radio v-model="form.status" label="online" border>上线</el-radio>
                            <el-radio v-model="form.status" label="offline" border>不上线</el-radio>
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
        </div>
        <!-- footer 提到 .goods_main 直接子级，与 .container 平级。
             三段式 flex 布局：.goods_main = flex column 100%；.container = flex:1 + min-height:0 + overflow:auto（唯一滚动区）；.footer = flex-shrink:0 锚定底部
             不再用 position:sticky（双 overflow 嵌套时 sticky 会粘错容器；改为纯 flex 三段式更稳）
             不放在 .container/v-loading 内：避免 loading 蒙层挡住"确认保存"按钮 -->
        <div class="footer">
            <el-button type="success" size="medium" :loading="loading" @click="submitForm"
                icon="el-icon-plus">{{
                    loading ? "提交中 ..." :
                        "确 认 保 存" }}</el-button>
        </div>
    </div>
</template>

<script>
import mrzzapi from "@/api/mrzzapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import BtnBgPicker from "./BtnBgPicker.vue";
import { formatDateTime } from "@/utils/utils.js";

export default {
    props: {
        actParams: {
            type: Object,
            default: () => ({}),
        },
    },
    data() {
        return {
            form: {
                id: "",
                name: "",
                relation_gift: "",
                relation_store: [],
                bg_image: "",
                btn_bg: "",
                btn_text: "",
                timeHorizon: [],
                status: "online",
                auto_write_off: "1",
            },
            myGiftsList: [],
            storeList: [],
            loading: false,
            boxLoading: false,
            uploadAction: this.$baseUrl + "core/sys/upload",
            // SSOT: 与小程序 saleAct/pages/bhftsignin/acmain.js:21 bgUrl 默认值保持一致
            // 后台不上传 bg_image 时，小程序使用此 URL 作为兜底；本字段仅用于表单预览展示，不写入 form.bg_image
            // 已知技术债：未来如更换默认背景，需 grep 全项目同步改 add.vue / edit.vue / acmain.js（待 PHP site_config 接口收敛）
            DEFAULT_BG_URL: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhftsignin/bg.png',
        };
    },
    computed: {
        //表单校验规则
        formRules() {
            return {
                name: [{ required: true, message: "请输入活动名称" }],
                relation_gift: [{ required: true, message: "请选择关联礼品" }],
                relation_store: [{ type: 'array', required: true, min: 1, message: "请至少选择一个关联门店" }],
                timeHorizon: [{ required: true, message: "请选择开始结束时间" }],
                status: [{ required: true, message: "请选择是否上线" }],
            };
        },
    },
    created() {
        this.init();
    },
    watch: {
        // 监听活动id变化
        "actParams.id": function (newVal, oldVal) {
            if (newVal) {
                this.init();
            }
        },
    },
    methods: {
        init() {
            this.form.id = this.actParams.id;
            this.getDetail();
            this.getMyGiftSelectList();
            this.getStoreSelectList();
        },
        getMyGiftSelectList() {
            mrzzapi._z.bhftSigninActivity
                .getMyGiftSelectList({})
                .then((res) => {
                    if (res.err === 0) {
                        let arr = [];
                        let rs = res.data.list;
                        rs.forEach((ele) => {
                            arr.push({
                                name: ele.title,
                                id: ele.id,
                            });
                        });
                        this.myGiftsList = arr;
                    }
                });
        },
        getStoreSelectList() {
            mrzzapi._z.bhftSigninActivity
                .getStoreSelectList({})
                .then((res) => {
                    if (res.err === 0) {
                        let arr = [];
                        let rs = res.data.list;
                        rs.forEach((ele) => {
                            arr.push({
                                name: ele.name,
                                id: ele.id,
                            });
                        });
                        this.storeList = arr;
                    }
                });
        },
        // 获得详情
        getDetail() {
            mrzzapi._z.bhftSigninActivity.recordDetail({ id: this.actParams.id }).then((res) => {
                if (res.err === 0) {
                    let rs = res.data;
                    this.form.id = rs.id;
                    this.form.name = rs.name;
                    this.form.relation_gift = rs.relation_gift;
                    // 多门店改造 2026-05-26：后端返回 CSV string（兼容老活动单 UUID）→ 拆为数组喂给 el-select multiple
                    // 双兜底：优先 rs.relation_store 原始 CSV；缺失时回退 rs.store_info_list 取 id 数组
                    if (rs.relation_store) {
                        this.form.relation_store = String(rs.relation_store).split(',').map(s => s.trim()).filter(Boolean);
                    } else if (Array.isArray(rs.store_info_list)) {
                        this.form.relation_store = rs.store_info_list.map(s => s.id).filter(Boolean);
                    } else {
                        this.form.relation_store = [];
                    }
                    this.form.bg_image = rs.bg_image || '';
                    this.form.btn_bg = rs.btn_bg || '';
                    this.form.btn_text = rs.btn_text || '';
                    this.form.status = rs.status;
                    this.form.remark = rs.remark;
                    // DB 字段 TINYINT(1)，radio label 是字符串；空/null 默认按"自动核销"回填
                    this.form.auto_write_off = rs.auto_write_off != null ? String(rs.auto_write_off) : '1';
                    this.form.timeHorizon = [new Date(rs.start_at), new Date(rs.end_at)];
                }else{
                    this.$message.error(res.msg);
                }
            });
        },
        // 提交表单
        submitForm() {
            this.$refs.submitForm.validate((valid) => {
                if (valid) {
                    let obj = {}
                    obj.id = this.form.id;
                    obj.name = this.form.name;
                    obj.relation_gift = this.form.relation_gift;
                    // 多门店改造 2026-05-26：多选数组 join 为 CSV 提交，后端按 explode(',') 解析
                    obj.relation_store = Array.isArray(this.form.relation_store)
                        ? this.form.relation_store.join(',')
                        : this.form.relation_store;
                    obj.bg_image = this.form.bg_image;
                    obj.btn_bg = this.form.btn_bg;
                    obj.btn_text = this.form.btn_text;
                    obj.status = this.form.status;
                    obj.auto_write_off = this.form.auto_write_off;
                    if (!this.form.timeHorizon || this.form.timeHorizon.length !== 2) {
                        this.$message.error("请选择开始结束时间");
                        return;
                    }
                    obj.start_at = formatDateTime(this.form.timeHorizon[0]);
                    obj.end_at = formatDateTime(this.form.timeHorizon[1]);
                    this.loading = true;
                    mrzzapi._z.bhftSigninActivity.updateRecord(obj).then((res) => {
                        if (res.err === 0) {
                            this.loading = false;
                            this.$message.success(res.msg);

                            this.$emit("closeForm", true);
                        } else {
                            this.loading = false;
                            this.$message.error(res.msg);
                        }
                    });
                } else {
                    this.loading = false;
                    this.$message.error("请填写必填项!");
                }
            });

        },
        resetForm() {
        this.form = {
                id: "",
                name: "",
                relation_gift: "",
                relation_store: [],
                bg_image: "",
                btn_bg: "",
                btn_text: "",
                timeHorizon: [],
                status: "online",
                auto_write_off: "1"
            };
            this.myGiftsList = [];
        },
        closeForm() {
            this.resetForm();
            this.$emit("closeForm", true);
        },
        formatDateTime
    },
    components: {
        UpAvatar,
        BtnBgPicker,
    },
};
</script>

<style scoped lang="scss">
.goods_main {
    // 三段式 flex 容器：自身占满 .el-dialog__body（来自 index.vue 的 dialog-body-wrap），子项 .container=flex:1 滚动区 + .footer=flex-shrink:0 锚底
    // 不再用视口高度限高（错的根源：dialog 高度 != 视口高度，calc(100vh - 180px) 总是溢出 dialog body）
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden; // 滚动唯一来源是子 .container；本层不滚

    padding: 0;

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

    .form-tip {
        margin-top: 6px;
        font-size: 12px;
        line-height: 1.4;
        color: #909399;
    }

    .default-bg-preview {
        margin-top: 8px;
        display: flex;
        align-items: center;
        gap: 8px;

        .label {
            font-size: 12px;
            color: #909399;
        }

        .preview-img {
            width: 60px;
            height: 130px;
            border-radius: 4px;
            border: 1px solid #ebeef5;
            background-color: #f5f7fa;
            cursor: pointer;
            overflow: hidden;
        }
    }

    .container {
        // 唯一滚动区：flex:1 占据 footer 之上的全部高度，溢出时内部滚
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 20px 30px 20px;
        background-color: #fff;
        position: relative;

        &::-webkit-scrollbar {
            display: none;
        }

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

        ::v-deep .imgDialog {
            .el-dialog__header {
                background-color: #fff !important;
            }
        }
    }

    .footer {
        // flex-shrink:0 让 footer 永远保留 70px 高度不被压缩；与 .container 平级，不依赖 sticky
        flex-shrink: 0;
        height: 70px;
        background-color: #fff;
        border-top: 1px solid #dcdfe6;
        // 按钮靠右 + 垂直居中
        display: flex;
        align-items: center;
        justify-content: flex-end;
        padding-right: 30px;
    }
}
</style>