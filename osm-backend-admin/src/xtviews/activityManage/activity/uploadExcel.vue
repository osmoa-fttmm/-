// 导入excel组件
<template>
    <div>
        <el-dialog :visible.sync="uploaDdialog" width="600px" custom-class="dialog writeOffDialog" :destroy-on-close="true"
            :close-on-click-modal="false" append-to-body show-close @close="clearForm" title="提示">
            <el-upload class="upload-demo" :action="action" :on-preview="handlePreview" :on-remove="handleRemove" :limit="1"
                :on-exceed="handleExceed" :file-list="fileList" :before-upload="beforeExcelUpload"
                :headers="{ 'Authorization': 'Bearer ' + $store.state.user.token }" :on-success="uploadSuc">
                <el-button size="small" type="primary">点击上传</el-button>
                <div slot="tip" class="el-upload__tip">只能上传xls/xlsx/csv文件，且不超过20M</div>

            </el-upload>
            <div class="demo-drawer__footer">
                <el-button size="small" @click="clearForm(), (dialog = false)">取 消</el-button>
                <el-button size="small" type="primary" :loading="loading" @click="submit">
                    {{ loading ? "提交中 ..." : "确 定" }}
                </el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script>
import subapi from "@/api/subapi";
export default {
    props: {},
    data() {
        return {
            loading: false,
            uploaDdialog: false,
            selectLoading: false,
            fileList: [],
            action: this.$baseUrl + "core/sys/upload",
        };
    },
    computed: {},
    created() { },
    mounted() { },
    watch: {},
    methods: {
        openDialog(val) {
            Object.assign(val);
            this.uploaDdialog = true;
        },
        submit(file) {
            let _this = this;
            // 直接上传file
            // 参数放置到formData中
            const formData = new FormData();
            // file参数转为file对象
            // formData.append("file", this.file);

            formData.append("file", this.file, this.fileList[0].name);
            // this.loading = true;
            subapi._w.activityManage.importExcelToUpdate(formData).then((res) => {
                console.log(res);
                // res blob对象转为字符串 再转为json对象
                let reader = new FileReader();
                reader.readAsText(res, "utf-8");
                reader.onload = function () {
                    let jsonObject = JSON.parse(reader.result);
                    console.log(jsonObject);
                    if (jsonObject.err == '0' || jsonObject.err === 0) {
                        // this.loading = false;
                        // this.$message.success("导入成功");
                        // 清空fileList
                        _this.fileList = [];
                        // 关闭弹窗
                        _this.uploaDdialog = false;
                        _this.$message.success("导入成功");
                        // this.clearForm();
                        // this.$emit("refresh");
                    } else {
                        // 清空fileList
                        _this.fileList = [];
                        // this.loading = false;
                        // 关闭弹窗
                        _this.uploaDdialog = false;
                        // this.clearForm();
                        _this.$message.error('导入失败');
                    }
                }


            });



        },

        clearForm() {
            this.loading = false;
        },
        handleRemove(file, fileList) {
            console.log(file, fileList);
        },
        handlePreview(file) {
            console.log(file);
        },
        handleExceed(files, fileList) {
            this.$message.warning(`当前限制选择 1 个文件，本次选择了 ${files.length} 个文件，共选择了 ${files.length + fileList.length} 个文件`);
        },
        // beforeRemove(file, fileList) {
        //     return this.$confirm(`确定移除 ${file.name}？`);
        // },
        beforeExcelUpload(file) {
            const isLt20M = file.size / 1024 / 1024 < 20;
            if (!isLt20M) {
                this.$message.error("上传文件大小不能超过 20MB!");
                return false;
            }
            const isExcel = file.type === "application/vnd.ms-excel" || file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" || file.type === "application/vnd.ms-excel.sheet.macroEnabled.12";
            if (!isExcel) {
                this.$message.error("上传文件只能是 xls/xlsx/csv 格式!");
                return false;
            }
            // 保存原始文件
            this.file = file;
            return true;
        },

        // httpRequest
        // httpRequest({ file, headers }) {
        //     console.log('httpRequest');
        //     const formData = new FormData();
        //     formData.append("file", file);
        //     return this.$http.get(this.action, formData, {
        //         headers,
        //     });
        // },
        uploadSuc(res, file) {
            console.log(res);
            this.fileList = [];
            let name = file.name;
            let url = res.data;
            this.fileList.push({
                name: name,
                url: url
            })
            // 原始excel文件保存为file
            // this.submit(file);
        },

    },
    components: {},
};
</script>

<style lang="scss">
.writeOffDialog {
    height: 350px;
    display: flex;
    flex-direction: column;
}

.upload-demo {
    display: block;
}
</style>
