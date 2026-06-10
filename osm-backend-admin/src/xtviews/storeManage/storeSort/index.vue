<template>
  <div class="activity_page xt_pages">
    <div class="jiagou">
      <!-- <div class="font">部门架构示例:</div> -->
      <img src="https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/icon/%E6%80%BB%E9%83%A8.png" />
    </div>
    <div class="person_box" >
      <div class="person_tree">
        <el-card>
          <el-tree
            ref="partTree"
            node-key="id"
            :highlight-current="true"
            :check-on-click-node="true"
            :current-node-key="currentKey"
            :default-expanded-keys="expandedKey"
            :default-checked-keys="checkedKey"
            :data="dataTree"
            :props="defaultProps"
            @node-click="handleNodeClick"
          ></el-tree>
        </el-card>
      </div>
      <div>
        <xt-table-page
          class="xt_table_page"
          :columns="columns"
          :data="datas"
          :total="total"
          :route-data="routeData"
          :buttons-in-row="false"
          table-title="数据表格"
          @on-change="getData"
        >
          <template slot="tableHeaderRight">
            <el-button
              v-if="currentTreeData.type != 12"
              size="mini"
              type="primary"
              @click="handleAdd"
              >新增子分类</el-button
            >
          </template>
        </xt-table-page>
      </div>
    </div>
    <AddSort
      ref="storeRef"
      :title="title"
      :isShowFooter="isShowFooter"
      @on-success="init"
    />
    <!-- 更换上级部门弹窗 -->
    <el-dialog
      :visible.sync="departmentDialog"
      width="500px"
      title="更换上级部门"
      custom-class="reviewDialog"
      @close="closeDialog"
    >
      <el-form
        ref="departmentRef"
        label-position="top"
        label-width="110px"
        :model="form"
        :rules="rules"
      >
        <el-form-item label="请选择上级部门" prop="parentId">
          <el-select
            size="small"
            class="w100"
            v-model="form.parentId"
            placeholder="请选择"
          >
            <el-option
              v-for="ele in parentList"
              :key="ele.value"
              :label="ele.label"
              :value="ele.value"
            >
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="departmentDialog = false"
          >取 消</el-button
        >
        <el-button
          size="mini"
          type="primary"
          @click="submitForm"
          :loading="btnLoading"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <StoreList ref="storeListRef"/>
  </div>
</template>
<script>
import subapi from "@/api/subapi";
import mrzzapi from "@/api/mrzzapi";
import XtTablePage from "_c/XtTablePage/index";
import AddSort from "./addSort.vue";
import StoreList from "./storeList.vue";
import { StoreSortType } from "@/utils/formatterConfig";
export default {
  components: {
    XtTablePage,
    AddSort,
    StoreList,
  },
  data() {
    return {
      title: "",
      total: 0,
      routeData: { name: "storeManage_storeSort_index" },
      datas: [],
      dataTree: [],
      defaultProps: {
        children: "children",
        label: "sortName",
      },
      currentTreeData: {
        type: "1",
        id: "4fe0542e011246cabbfb9ea1ba590266",
      }, //当前选中的节点对象
      expandedKey: [],
      checkedKey: [],
      currentKey: "",
      departmentDialog: false,
      btnLoading: false,
      form: {
        parentId: "",
        id:''
      },
      rules: {
        parentId: [{ required: true, message: "请输入" }],
      },
      parentList: [], //上级部门列表
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      isShowFooter: false,
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "分类名称",
          key: "sortName",
          minWidth: 200,
          align: "center",
          searchable: true,
        },
        {
          title: "类型",
          key: "type",
          width: 150,
          align: "center",
          formatter: function (row) {
            return StoreSortType[row.type];
          },
        },
        {
          title: "父级名称",
          key: "parentSort",
          minWidth: 140,
          align: "center",
          formatter: function (row) {
            return row.parentSort ? row.parentSort.sortName : "无";
          },
        },
        {
          title: "操作",
          key: "handleBtn",
          width: 260,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn1 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.title = "编辑";
                    this.isShowFooter = false;
                    this.$refs.storeRef.openDialog({
                      id: params.row.id,
                      parentSort: params.row.parentSort,
                    });
                  },
                },
              },
              "编辑"
            );
            let btn2 = h(
              "el-button",
              {
                style: {
                  display:
                    Number(params.row.type) >= 3 ? "inline-block" : "none",
                },
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    let type = Number(params.row.type) - 1;
                    this.form.id = params.row.id;
                    this.getOtherList(type);
                  },
                },
              },
              "更换上级部门"
            );
            let btn3 = h(
              "el-button",
              {
                style: {
                  display: params.row.type == "8" ? "inline-block" : "none",
                },
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.$refs.storeListRef.openDialog(params.row.id);
                  },
                },
              },
              "门店明细"
            );
            let btn4 = null
            if (Number(params.row.type) > 3) {
              btn4 = h(
                "el-button",
                {
                  props: {
                    size: "mini",
                    type: "text",
                  },
                  style: { color: '#F56C6C' },
                  on: {
                    click: () => {
                      this.handleDelete(params.row);
                    },
                  },
                },
                "删除"
              )
            }
            btns = [btn1, btn2, btn3, btn4].filter(Boolean);
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
  },
  created() {
    const vm = this;
    vm.getTree();
  },
  methods: {
    init() {
      // 保存当前树的展开状态和选中节点
      const tree = this.$refs.partTree
      if (tree) {
        const allNodes = tree.store._getAllNodes()
        const savedKeys = allNodes
          .filter(node => node.expanded)
          .map(node => node.data.id)
        this.getTree(savedKeys, this.currentTreeData.id)
      } else {
        this.getTree()
      }
      this.getDatas()
    },
    handleNodeClick(data) {
      this.currentTreeData = data;
      this.pageOpitons.parentId = data.id;
      this.getDatas();
    },
    getTree(savedExpandedKeys, savedCurrentKey) {
      const vm = this
      subapi._w.storeManage.getTreeStoreSort().then((res) => {
        if (res.err == 0) {
          if (res.data && res.data[0]) {
            if (savedExpandedKeys && savedExpandedKeys.length) {
              // 编辑后刷新：恢复展开状态和选中节点
              vm.expandedKey = savedExpandedKeys
              vm.currentKey = savedCurrentKey
              vm.dataTree = res.data
            } else {
              // 首次加载：只展开根节点
              vm.dataTree = res.data
              vm.expandedKey = [res.data[0].id]
              vm.currentTreeData = res.data[0]
            }
          }
        } else {
          vm.$message.error(res.msg)
        }
      })
    },
    //分页获取门店列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.storeManage
        .getStoreSortPageList(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_TABLELOADING", false);
            this.datas = res.data.list;
            this.total = res.data.total;
          }
        });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = val;
        this.pageOpitons.parentId = this.currentTreeData.id;
        this.getDatas();
      }
    },
    handleAdd() {

      let obj = {
        id: this.currentTreeData.id,
        sortName: this.currentTreeData.sortName,
        type: this.currentTreeData.type,
      };
      this.title = "新增";
      this.isShowFooter = false;
      this.$refs.storeRef.openDialog(obj);
    },
    // 获取分类父类
    getOtherList(type) {
      subapi._w.storeManage.getOtherList({ type }).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.sortName,
              value: ele.id,
            });
          });
          this.parentList = arr;
          this.departmentDialog = true;
        }
      });
    },
    submitForm() {
      this.$refs.departmentRef.validate((valid) => {
        if (valid) {
          this.btnLoading = true;
          let obj = JSON.parse(JSON.stringify(this.form));
          subapi._w.storeManage.setParentById(obj).then((res) => {
            this.btnLoading = false;
            if (res.err === 0) {
              this.init();
              this.departmentDialog = false;
              this.$message.success(res.msg);
            } else {
              this.$message.error(res.msg);
            }
          });
        } else {
          this.$message.error("请正确填写表单项");
        }
      });
    },
    closeDialog() {
      this.form = this.$options.data().form;
      this.$refs.departmentRef.resetFields();
    },
    handleDelete(row) {
      this.$confirm('确定删除该分类?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        mrzzapi._z.storesortManage.deleteRecord({ id: row.id }).then((res) => {
          if (res.code === 1) {
            this.$message.success(res.msg || '删除成功')
            this.datas = this.datas.filter(item => item.id !== row.id)
            this.total = this.total > 0 ? this.total - 1 : 0
            // 删除后刷新树但保持展开状态
            const allNodes = this.$refs.partTree.store._getAllNodes()
            const savedKeys = allNodes
              .filter(n => n.expanded)
              .map(n => n.data.id)
            this.getTree(savedKeys, this.currentTreeData.id)
          } else {
            this.$message.error(res.msg || '删除失败')
          }
        })
      }).catch(() => {})
    }
  },
};
</script>

<style lang="scss" scoped>
.jiagou {
  width: 100%;
  padding: 0 20px;
  margin: 20px 0;
  box-sizing: border-box;
  > img {
    width: 90%;
  }
  .font {
    color: red;
    width: 100%;
    font-weight: 600;
    font-size: 24px;
    margin-bottom: 30px;
  }
}
.person_box {
  display: flex;
  padding: 0 20px;
  .person_tree {
    min-width: 260px;
    flex-shrink: 0;
    margin-right: 16px;
    overflow-x: auto;
  }
  > div:last-child {
    flex: 1;
    min-width: 0;
  }
}
.dialog_icon {
  padding-top: 20px;
  font-size: 80px;
  img {
    width: 80px;
  }
}
</style>
