import subapi from "@/api/subapi"
export default {
  methods: {
    //数据导出
    doExport(api, str, params = {}) {
      this.$confirm("确定导出该数据吗?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
        .then(() => {
          subapi._w.dataManage[api](params).then((res) => {
            const link = document.createElement("a");
            let blob = new Blob([res], {
              type: "application/vnd.ms-excel",
            });
            link.style.display = "none";
            link.href = URL.createObjectURL(blob);
            link.download = `${str}.xlsx`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          });
        })
        .catch(() => {});
    },
  }
}
