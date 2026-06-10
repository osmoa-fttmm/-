<template>
    <div>
        <el-dialog :visible.sync="uploaDdialog" width="800px" custom-class="dialog importDialog" :destroy-on-close="true"
            :close-on-click-modal="false" append-to-body show-close @close="clearForm" :title="stepTitles[currentStep]">
            <!-- 步骤条 -->
            <el-steps :active="currentStep" finish-status="success" align-center style="margin-bottom: 20px;">
                <el-step title="上传文件"></el-step>
                <el-step title="数据校验预览"></el-step>
                <el-step title="导入结果"></el-step>
            </el-steps>

            <!-- 步骤1: 上传文件 -->
            <div v-if="currentStep === 0" class="step-content">
                <el-upload
                    class="upload-area"
                    drag
                    action="#"
                    :auto-upload="false"
                    :on-change="handleFileChange"
                    :file-list="fileList"
                    :limit="1"
                    accept=".xls,.xlsx"
                    :on-exceed="handleExceed">
                    <i class="el-icon-upload"></i>
                    <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
                    <div class="el-upload__tip" slot="tip">只能上传 xls/xlsx 文件，且不超过 20MB，单次最多 500 条</div>
                </el-upload>
                <div style="margin-top: 10px;">
                    <el-link type="primary" @click="downloadTemplate">
                        <i class="el-icon-download"></i> 下载导入模板
                    </el-link>
                </div>
            </div>

            <!-- 步骤2: 数据校验预览 -->
            <div v-if="currentStep === 1" class="step-content">
                <div class="preview-summary">
                    <el-tag type="success">可导入: {{ validRows.length }} 条</el-tag>
                    <el-tag type="danger" style="margin-left: 10px;">异常: {{ errorRows.length }} 条</el-tag>
                    <el-tag style="margin-left: 10px;">共计: {{ parsedRows.length }} 条</el-tag>
                </div>
                <el-table :data="previewTableData" max-height="400" size="mini" style="margin-top: 10px;">
                    <el-table-column prop="rowNum" label="Excel行号" width="80" align="center"></el-table-column>
                    <el-table-column prop="testpaperId" label="试卷编码" width="100" align="center"></el-table-column>
                    <el-table-column prop="title" label="题目" min-width="200" show-overflow-tooltip></el-table-column>
                    <el-table-column prop="typeName" label="题型" width="80" align="center"></el-table-column>
                    <el-table-column prop="optionCount" label="选项数" width="70" align="center"></el-table-column>
                    <el-table-column label="状态" width="200" align="center">
                        <template slot-scope="scope">
                            <el-tag v-if="scope.row.status === 'ok'" type="success" size="mini">正常</el-tag>
                            <el-tooltip v-else :content="scope.row.errors.join('；')" placement="top">
                                <el-tag type="danger" size="mini">有误 - 点击查看</el-tag>
                            </el-tooltip>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <!-- 步骤3: 导入结果 -->
            <div v-if="currentStep === 2" class="step-content">
                <div class="result-summary">
                    <div class="result-item success">
                        <i class="el-icon-circle-check"></i>
                        <span>成功导入 <b>{{ importResult.success_count }}</b> 条</span>
                    </div>
                    <div class="result-item error" v-if="importResult.error_count > 0">
                        <i class="el-icon-circle-close"></i>
                        <span>失败 <b>{{ importResult.error_count }}</b> 条</span>
                    </div>
                </div>
                <el-table v-if="importResult.error_rows && importResult.error_rows.length > 0"
                    :data="importResult.error_rows" max-height="300" size="mini" style="margin-top: 15px;">
                    <el-table-column prop="row" label="行号" width="60" align="center"></el-table-column>
                    <el-table-column prop="title" label="题目" min-width="200" show-overflow-tooltip></el-table-column>
                    <el-table-column label="错误原因" min-width="250">
                        <template slot-scope="scope">
                            <span style="color: #f56c6c;">{{ scope.row.errors.join('；') }}</span>
                        </template>
                    </el-table-column>
                </el-table>
            </div>

            <!-- 底部按钮 -->
            <div class="demo-drawer__footer">
                <el-button v-if="currentStep > 0 && currentStep < 2" size="small" @click="currentStep--">上一步</el-button>
                <el-button size="small" @click="clearForm(); uploaDdialog = false">{{ currentStep === 2 ? '关 闭' : '取 消' }}</el-button>
                <el-button v-if="currentStep === 0" size="small" type="primary" :disabled="fileList.length === 0" @click="parseExcel">
                    下一步：解析校验
                </el-button>
                <el-button v-if="currentStep === 1" size="small" type="primary" :loading="importing" :disabled="validRows.length === 0" @click="doImport">
                    {{ importing ? '导入中...' : '确认导入 ' + validRows.length + ' 条' }}
                </el-button>
                <el-button v-if="currentStep === 2" size="small" type="success" @click="finishImport">
                    完成
                </el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script>
import mrzzapi from "@/api/mrzzapi";
import XLSX from 'xlsx';

export default {
    props: {},
    data() {
        return {
            uploaDdialog: false,
            currentStep: 0,
            stepTitles: ['步骤1：上传文件', '步骤2：数据校验预览', '步骤3：导入结果'],
            fileList: [],
            rawFile: null,
            parsedRows: [],
            validRows: [],
            errorRows: [],
            importing: false,
            importResult: {
                total: 0,
                success_count: 0,
                error_count: 0,
                error_rows: []
            },
        };
    },
    computed: {
        previewTableData() {
            let list = [];
            let typeMap = { '1': '单选题', '2': '多选题', '3': '判断题' };
            this.parsedRows.forEach((row, idx) => {
                list.push({
                    rowNum: idx + 2,
                    title: row.title || '',
                    typeName: typeMap[row.type] || '未知',
                    optionCount: row.options ? row.options.length : 0,
                    testpaperId: row.testpaper_id || '',
                    status: row._errors && row._errors.length > 0 ? 'error' : 'ok',
                    errors: row._errors || [],
                });
            });
            return list;
        }
    },
    methods: {
        openDialog() {
            this.clearForm();
            this.uploaDdialog = true;
        },
        handleFileChange(file) {
            if (!file) return;
            const isLt20M = file.size / 1024 / 1024 < 20;
            if (!isLt20M) {
                this.$message.error("文件大小不能超过 20MB!");
                this.fileList = [];
                return;
            }
            this.rawFile = file.raw;
            this.fileList = [file];
        },
        handleExceed() {
            this.$message.warning('只能上传1个文件，请先移除已选文件');
        },
        downloadTemplate() {
            window.open("https://zfs.osmyxy.com/admin/zip/小程序BA考试试题导入模板V1.0_20250906.xlsx");
        },
        parseExcel() {
            if (!this.rawFile) {
                this.$message.error('请先选择文件');
                return;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = e.target.result;
                    const workbook = XLSX.read(data, { type: 'array' });
                    const sheetName = workbook.SheetNames[0];
                    const sheet = workbook.Sheets[sheetName];
                    const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 });

                    if (jsonData.length < 2) {
                        this.$message.error('文件为空或只有表头');
                        return;
                    }

                    if (jsonData.length > 501) {
                        this.$message.error('数据超过500条限制（共' + (jsonData.length - 1) + '条）');
                        return;
                    }

                    // 校验表头列名
                    // 模板列: 试卷编码 | 序号 | 题目 | 题型(单选题/多选题/判断题) | 分值 | 正确答案(ABCD/对错) | 选项A | 选项B | 选项C | 选项D
                    const headerRow = jsonData[0] || [];
                    const requiredHeaders = ['试卷编码', '题目', '题型'];
                    const headerStr = headerRow.map(h => String(h || '').trim());
                    const missingHeaders = requiredHeaders.filter(h => !headerStr.some(col => col.indexOf(h) > -1));
                    if (missingHeaders.length > 0) {
                        this.$message.error('表头格式不正确，缺少必要列：' + missingHeaders.join('、') + '。请使用标准导入模板。');
                        return;
                    }

                    // 题型文字转数字
                    const typeMap = { '单选题': '1', '多选题': '2', '判断题': '3', '1': '1', '2': '2', '3': '3' };
                    // 选项字母映射
                    const letterIndex = { 'A': 0, 'B': 1, 'C': 2, 'D': 3, 'E': 4, 'F': 5 };

                    let rows = [];
                    let titleSet = {};

                    for (let i = 1; i < jsonData.length; i++) {
                        let row = jsonData[i];
                        if (!row || row.length === 0 || !row[0]) continue;

                        let testpaperId = String(row[0] || '').trim();
                        // row[1] = 序号（跳过）
                        let title = String(row[2] || '').trim();
                        let typeRaw = String(row[3] || '').trim();
                        let type = typeMap[typeRaw] || '';
                        // row[4] = 分值（跳过，后端默认）
                        let answerRaw = String(row[5] || '').trim().toUpperCase();
                        let errors = [];

                        // 解析选项（从第7列/G列开始，连续列）
                        // is_right: 1=正确, 2=错误（数据库约定）
                        let options = [];
                        for (let j = 6; j < row.length; j++) {
                            let optName = row[j] ? String(row[j]).trim() : '';
                            if (optName) {
                                let optLetter = String.fromCharCode(65 + options.length); // A, B, C, D...
                                let isRight = '2';
                                if (type === '3') {
                                    // 判断题：答案是"对"/"错"，选项A=对 选项B=错
                                    isRight = (answerRaw === '对' && optLetter === 'A') || (answerRaw === '错' && optLetter === 'B') ? '1' : '2';
                                } else {
                                    // 单选/多选：答案是字母如 "B" 或 "ABC"
                                    isRight = answerRaw.indexOf(optLetter) > -1 ? '1' : '2';
                                }
                                options.push({
                                    name: optName,
                                    is_right: isRight,
                                    sort: options.length + 1
                                });
                            }
                        }

                        // 前端校验
                        if (!title) errors.push('题目标题为空');
                        if (!type) errors.push('题型无效（应为：单选题/多选题/判断题）');
                        if (!testpaperId) errors.push('试卷编码为空');
                        if (!answerRaw) errors.push('正确答案为空');
                        if (options.length < 2) errors.push('选项不足（至少2个）');

                        let rightCount = options.filter(o => o.is_right == '1').length;
                        if (options.length >= 2 && rightCount === 0) errors.push('正确答案与选项不匹配');
                        if (type === '1' && rightCount > 1) errors.push('单选题只能有1个正确答案');
                        if (type === '2' && rightCount < 2) errors.push('多选题至少2个正确答案');

                        // 文件内去重
                        if (title && titleSet[title] !== undefined) {
                            errors.push('与第' + (titleSet[title] + 2) + '行标题重复');
                        }
                        if (title) titleSet[title] = i - 1;

                        rows.push({
                            title: title,
                            type: type,
                            testpaper_id: testpaperId,
                            options: options,
                            _errors: errors
                        });
                    }

                    this.parsedRows = rows;
                    this.validRows = rows.filter(r => !r._errors || r._errors.length === 0);
                    this.errorRows = rows.filter(r => r._errors && r._errors.length > 0);
                    this.currentStep = 1;
                } catch (err) {
                    this.$message.error('文件解析失败：' + err.message);
                }
            };
            reader.readAsArrayBuffer(this.rawFile);
        },
        doImport() {
            if (this.validRows.length === 0) {
                this.$message.warning('没有可导入的数据');
                return;
            }
            this.importing = true;
            // 只发送校验通过的行
            let sendRows = this.validRows.map(r => ({
                title: r.title,
                type: r.type,
                testpaper_id: r.testpaper_id,
                options: r.options
            }));
            mrzzapi._z.baExamManage.importQuestions({ rows: sendRows }).then(res => {
                this.importing = false;
                if (res.err === 0) {
                    this.importResult = res.data;
                    // 合并前端异常行
                    if (this.errorRows.length > 0) {
                        let frontErrors = this.errorRows.map((r, idx) => ({
                            row: idx + 2,
                            title: r.title,
                            errors: r._errors
                        }));
                        this.importResult.error_count += this.errorRows.length;
                        this.importResult.error_rows = [...(this.importResult.error_rows || []), ...frontErrors];
                    }
                    this.currentStep = 2;
                } else {
                    this.$message.error(res.msg || '导入失败');
                }
            }).catch(() => {
                this.importing = false;
                this.$message.error('网络错误');
            });
        },
        finishImport() {
            this.$emit('on-success');
            this.clearForm();
            this.uploaDdialog = false;
        },
        clearForm() {
            this.currentStep = 0;
            this.fileList = [];
            this.rawFile = null;
            this.parsedRows = [];
            this.validRows = [];
            this.errorRows = [];
            this.importing = false;
            this.importResult = { total: 0, success_count: 0, error_count: 0, error_rows: [] };
        },
    },
};
</script>

<style lang="scss">
.importDialog {
    min-height: 450px;

    .step-content {
        min-height: 280px;
        padding: 10px 0;
    }

    .upload-area {
        width: 100%;
        .el-upload {
            width: 100%;
        }
        .el-upload-dragger {
            width: 100%;
        }
    }

    .preview-summary {
        padding: 10px 0;
    }

    .result-summary {
        display: flex;
        gap: 30px;
        padding: 20px 0;
        justify-content: center;

        .result-item {
            font-size: 18px;
            display: flex;
            align-items: center;
            gap: 8px;

            &.success {
                color: #67c23a;
            }
            &.error {
                color: #f56c6c;
            }

            i {
                font-size: 24px;
            }

            b {
                font-size: 24px;
            }
        }
    }

    .demo-drawer__footer {
        text-align: right;
        padding: 15px 20px;
        border-top: 1px solid #eee;
    }
}
</style>
