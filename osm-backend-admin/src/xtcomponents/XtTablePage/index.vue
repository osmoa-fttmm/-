<template>
  <div class="xt_table_page" :class="is_spanMethod">
    <!-- 筛选条件 -->
    <el-card class="cardbox" v-if="hasSearch">
      <div slot="header" class="clearfix">
        <div class="header">
          <div>
            <i class="el-icon-search"></i>
            <span>{{ serachTitle }}</span>
          </div>
          <div class="btns_box">
            <slot name="searchHeaderRight"></slot>
          </div>
        </div>
      </div>
      <div class="xt_search">
        <div class="row">
          <div
            v-for="(col, index) in columns"
            v-if="col.searchable && col.searchtype != 'kw'"
            :key="index"
            class="node"
            :class="{
              node2:
                col.searchtype == 'daterange' ||
                col.searchtype == 'dateTimeRange' ||
                col.searchtype == 'cascader',
              node3: col.searchtype == 'numRange',
            }"
          >
            <div class="label">
              {{ col.searchTitle ? col.searchTitle : col.title }}：
            </div>
            <div class="tbox">
              <!-- 下拉选择 -->
              <template v-if="col.selectlist">
                <el-select
                  v-model="vars[col.searchKey ? col.searchKey : col.key]"
                  :placeholder="`请选择${col.title}`"
                  size="mini"
                  :multiple="col.selectMultiple ? col.selectMultiple : false"
                >
                  <el-option
                    v-for="item in col.selectlist"
                    :key="item.value"
                    :label="item.name"
                    :value="item.value"
                  >
                  </el-option>
                </el-select>
              </template>
              <!-- 日期选择 -->
              <template v-else-if="col.searchtype == 'date'">
                <el-date-picker
                  style="width: 100%"
                  v-model="vars[col.key]"
                  type="date"
                  size="mini"
                  value-format="yyyy-MM-dd HH:mm:ss"
                  placeholder="请选择日期"
                >
                </el-date-picker>
              </template>
              <!-- 数量范围 -->
              <template v-else-if="col.searchtype == 'numRange'">
                <el-row :gutter="10">
                  <el-col :span="11">
                    <el-input
                      v-model.number="vars[col.key + 'Small']"
                      placeholder="最小值"
                      size="mini"
                      type="number"
                    ></el-input>
                  </el-col>
                  <el-col :span="2" style="line-height: 28px; height: 28px"
                    >~</el-col
                  >
                  <el-col :span="11">
                    <el-input
                      v-model.number="vars[col.key + 'Max']"
                      placeholder="最大值"
                      size="mini"
                      type="number"
                    ></el-input>
                  </el-col>
                </el-row>
              </template>
              <!-- 级联选择器 -->
              <template v-else-if="col.searchtype == 'cascader'">
                <el-cascader
                  :options="col.selectOptions"
                  v-model="vars[col.key]"
                  size="mini"
                  :props="{ checkStrictly: true }"
                  placeholder="请选择标签"
                  style="width: 100%"
                  clearable
                ></el-cascader>
              </template>
              <!-- 日期范围选择器 -->
              <template v-else-if="col.searchtype == 'daterange'">
                <el-date-picker
                  style="width: 100%"
                  v-model="vars[col.key]"
                  type="daterange"
                  size="mini"
                  :default-time="['00:00:00', '23:59:59']"
                  value-format="yyyy-MM-dd HH:mm:ss"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                >
                </el-date-picker>
              </template>
              <!-- 日期时间范围选择器 -->
              <template v-else-if="col.searchtype == 'dateTimeRange'">
                <el-date-picker
                  style="width: 100%"
                  v-model="vars[col.key]"
                  type="datetimerange"
                  size="mini"
                  value-format="yyyy-MM-dd HH:mm:ss"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                >
                </el-date-picker>
              </template>
              <!-- 输入框 -->
              <template v-else>
                <el-input
                  v-model="vars[col.key]"
                  :placeholder="
                    col.searchTitle
                      ? `请输入${col.searchTitle}`
                      : `请输入${col.title}`
                  "
                  size="mini"
                ></el-input>
              </template>
            </div>
          </div>
          <div class="node" v-if="!buttonsInRow" style="margin-left: auto">
            <div class="label"></div>
            <div class="tbox">
              <div
                class="btns"
                style="display: flex; justify-content: flex-end"
              >
                <el-button @click="onSearch" type="primary" size="mini" icon="el-icon-search"
                  >查询</el-button
                >
                <el-button @click="onResetSearch" size="mini" icon="el-icon-refresh">重置</el-button>
              </div>
            </div>
          </div>
        </div>
        <div class="row row2">
          <div v-if="kwlist.length > 0" class="node node2">
            <div class="label">请输入关键字：</div>
            <div class="tbox">
              <el-input
                v-model="vars.kw"
                :placeholder="`您可以输入以下字段 ${kwlist.join('，')} 查询`"
                size="mini"
              ></el-input>
            </div>
          </div>
        </div>
        <div class="row row2" v-if="buttonsInRow" style="margin-left: auto">
          <div class="node node2" style="margin: 20px 0 0 20px">
            <div class="btns" style="display: flex; justify-content: flex-end">
              <el-button @click="onSearch" type="primary" size="mini"
                >查询</el-button
              >
              <el-button @click="onResetSearch" size="mini">重置</el-button>
            </div>
          </div>
        </div>
      </div>
    </el-card>
    <!-- 数据表格 -->
    <el-card class="cardbox cardbox2">
      <!-- 表格头部 -->
      <div slot="header" class="clearfix">
        <div class="header">
          <div>
            <i class="el-icon-s-grid"></i>
            <span>{{ tableTitle }}</span>
            <span class="tableTitleTips">{{ tableTitleTips }}</span>
          </div>
          <div class="btns_box">
            <slot name="tableHeaderRight"></slot>
            <el-button
              @click="onExportData2"
              v-if="exportUrl"
              type="primary"
              size="mini"
              >导出数据</el-button
            >
          </div>
        </div>
      </div>
      <!-- 表格内容 -->
      <div class="listbox" style="position:relative">
        <!-- Skeleton for first load -->
        <xt-skeleton
          v-if="!hasLoadedOnce"
          type="table"
          :loading="$store.state.user.tableLoading"
          :rows="5"
          :columns="skeletonColumns"
        >
        </xt-skeleton>
        <!-- Reload blur overlay for subsequent loads -->
        <div
          v-if="hasLoadedOnce"
          class="xt-reload-overlay"
          :class="{ 'xt-reload-overlay--active': $store.state.user.tableLoading }"
        >
          <i class="el-icon-loading" style="font-size:24px;color:#409eff"></i>
        </div>
        <el-table
          v-if="data"
          v-show="hasLoadedOnce"
          stripe
          ref="multipleTable"
          :data="data"
          border
          :class="{ 'xt-table-revealed': hasLoadedOnce }"
          tooltip-effect="dark"
          style="width: 100%"
          :span-method="spanMethod"
          @selection-change="handleSelectionChange"
        >
          <template v-if="!col.hideintabel" v-for="(col, index) in tableColumns">
            <template v-if="!col.key">
              <el-table-column :label="col.title" :align="col.align">
                <template v-for="(col2, index2) in col.childrens">
                  <template v-if="!col2.key">
                    <el-table-column :label="col2.title" :align="col2.align">
                      <el-table-column
                        v-for="(col3, index3) in col2.childrens"
                        :key="index3"
                        :index="col3.index"
                        :type="col3.key"
                        :prop="col3.key"
                        :label="col3.title"
                        :sortable="col3.sortable"
                        :align="col3.align"
                        :width="col3.width"
                        :min-width="col3.minWidth"
                        :column-key="col3.columnKey"
                        :fixed="col3.fixed"
                        :sort-method="col3.sortMethod"
                        :sort-by="col3.sortBy"
                        :sort-orders="col3.sortOrders"
                        :resizable="col3.resizable"
                        :formatter="col3.formatter"
                        :show-overflow-tooltip="col3.showOverflowTooltip"
                        :header-align="col3.headerAlign"
                        :class-name="col3.className"
                        :label-class-name="col3.labelClassName"
                        :selectable="col3.selectable"
                        :reserve-selection="col3.reserveSelection"
                        :filters="col3.filters"
                        :filter-placement="col3.filterPlacement"
                        :filter-multiple="col3.filterMultiple"
                        :filter-method="col3.filterMethod"
                        :filtered-value="col3.filteredValue"
                        :render-header="col3.renderHeader"
                      >
                        <template slot-scope="scope">
                          <template v-if="!col3.render">
                            <template v-if="col3.formatter">
                              <span
                                v-html="col3.formatter(scope.row, col3)"
                              ></span>
                            </template>
                            <template v-else>
                              <span>{{ scope.row[col3.key] }}</span>
                            </template>
                          </template>
                          <template v-else>
                            <xt-table-col
                              :data="scope"
                              :col="col3"
                            ></xt-table-col>
                          </template>
                        </template>
                      </el-table-column>
                    </el-table-column>
                  </template>
                  <el-table-column
                    v-else
                    :index="col2.index"
                    :type="col2.key"
                    :prop="col2.key"
                    :label="col2.title"
                    :sortable="col2.sortable"
                    :align="col2.align"
                    :width="col2.width"
                    :min-width="col2.minWidth"
                    :column-key="col2.columnKey"
                    :fixed="col2.fixed"
                    :sort-method="col2.sortMethod"
                    :sort-by="col2.sortBy"
                    :sort-orders="col2.sortOrders"
                    :resizable="col2.resizable"
                    :formatter="col2.formatter"
                    :show-overflow-tooltip="col2.showOverflowTooltip"
                    :header-align="col2.headerAlign"
                    :class-name="col2.className"
                    :label-class-name="col2.labelClassName"
                    :selectable="col2.selectable"
                    :reserve-selection="col2.reserveSelection"
                    :filters="col2.filters"
                    :filter-placement="col2.filterPlacement"
                    :filter-multiple="col2.filterMultiple"
                    :filter-method="col2.filterMethod"
                    :filtered-value="col2.filteredValue"
                    :render-header="col2.renderHeader"
                  >
                    <template slot-scope="scope">
                      <template v-if="!col2.render">
                        <template v-if="col2.formatter">
                          <span v-html="col2.formatter(scope.row, col2)"></span>
                        </template>
                        <template v-else>
                          <span>{{ scope.row[col2.key] }}</span>
                        </template>
                      </template>
                      <template v-else>
                        <xt-table-col :data="scope" :col="col2"></xt-table-col>
                      </template>
                    </template>
                  </el-table-column>
                </template>
              </el-table-column>
            </template>
            <!-- 有key值 -->
            <template v-else>
              <template v-if="col.key == 'selection'">
                <el-table-column
                  :type="col.key"
                  :align="col.align"
                  :width="col.width"
                  :fixed="col.fixed"
                >
                </el-table-column>
              </template>
              <template v-else-if="col.key == 'index'">
                <el-table-column
                  :type="col.key"
                  :index="col.index"
                  :align="col.align"
                  :width="col.width"
                  :fixed="col.fixed"
                >
                </el-table-column>
              </template>
              <template v-else-if="col.key == 'expand'">
                <el-table-column
                  :type="col.key"
                  :align="col.align"
                  :width="col.width"
                  :fixed="col.fixed"
                >
                  <slot name="props"></slot>
                </el-table-column>
              </template>
              <template v-else-if="col.key == 'handle'">
                <el-table-column
                  :prop="col.key"
                  :align="col.align"
                  :width="col.width"
                  :min-width="col.minWidth"
                  :label="col.title"
                  :fixed="col.fixed"
                >
                  <template slot-scope="scope">
                    <div class="xt-action-btns">
                      <el-button
                        @click="btn.handler(scope, col, index2)"
                        v-for="(btn, index2) in col.options"
                        :key="index2"
                        :size="setBtnProps(btn, 'size', 'mini')"
                        :type="setBtnProps(btn, 'type')"
                        :plain="setBtnProps(btn, 'plain')"
                        :round="setBtnProps(btn, 'round')"
                        :circle="setBtnProps(btn, 'circle')"
                        :loading="setBtnProps(btn, 'loading')"
                        :disabled="setBtnProps(btn, 'disabled')"
                        :icon="setBtnProps(btn, 'icon')"
                        :autofocus="setBtnProps(btn, 'autofocus')"
                        :native-button="
                          setBtnProps(btn, 'native-button', 'button')
                        "
                        :class="btn.class"
                        :style="btn.style"
                        >{{ btn.name }}</el-button
                      >
                    </div>
                  </template>
                </el-table-column>
              </template>
              <el-table-column
                v-else
                :index="col.index"
                :type="col.key"
                :prop="col.key"
                :label="col.title"
                :sortable="col.sortable"
                :align="col.align"
                :width="col.width"
                :min-width="col.minWidth"
                :column-key="col.columnKey"
                :fixed="col.fixed"
                :sort-method="col.sortMethod"
                :sort-by="col.sortBy"
                :sort-orders="col.sortOrders"
                :resizable="col.resizable"
                :formatter="col.formatter"
                :show-overflow-tooltip="col.showOverflowTooltip"
                :header-align="col.headerAlign"
                :class-name="col.className"
                :label-class-name="col.labelClassName"
                :selectable="col.selectable"
                :reserve-selection="col.reserveSelection"
                :filters="col.filters"
                :filter-placement="col.filterPlacement"
                :filter-multiple="col.filterMultiple"
                :filter-method="col.filterMethod"
                :filtered-value="col.filteredValue"
                :render-header="col.renderHeader"
              >
                <template slot-scope="scope">
                  <template v-if="!col.render">
                    <template v-if="col.formatter">
                      <div
                        :style="{
                          color: col.textColor
                            ? col.textColor(scope.row, col)
                            : '',
                        }"
                        v-html="col.formatter(scope.row, col)"
                      ></div>
                    </template>
                    <template v-else-if="col.link">
                      <span
                        class="xt-link-cell"
                        @click="col.eventHandler(scope.row)"
                        >{{ scope.row[col.key] }}</span
                      >
                    </template>
                    <template v-else>
                      <span>{{ scope.row[col.key] }}</span>
                    </template>
                  </template>
                  <template v-else>
                    <xt-table-col :data="scope" :col="col"></xt-table-col>
                  </template>
                </template>
              </el-table-column>
            </template>
          </template>
        </el-table>
      </div>
      <div class="footer">
        <div class="footer-l" style="float: left">
          <el-checkbox
            @change="onSelectAll"
            v-if="showAllSelect"
            :indeterminate="indeterminate"
            v-model="allSelect"
            >全选</el-checkbox
          >
          <div class="btns_box">
            <slot name="footerControll">
              <el-button size="mini" @click="deleteFun">删除</el-button>
            </slot>
          </div>
        </div>
        <!-- 分页 -->
        <el-pagination
          @size-change="onSizeChange"
          @current-change="onCurrentChange"
          :current-page="vars.currpage"
          :page-sizes="[10, 20, 30, 50, 100, 200]"
          :page-size="vars.pagesize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          background
        >
        </el-pagination>
      </div>
    </el-card>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import { getToken } from "@/utils/auth";
import XtTableCol from "./XtTableCol.js";
import { IsTest } from "@/utils/cfg.js";
import XtSkeleton from "@/xtcomponents/XtSkeleton/index.vue";

export default {
  name: "XtTablePage",
  components: {
    XtTableCol,
    XtSkeleton,
  },
  props: {
    columns: {},
    data: null,
    serachTitle: {
      type: String,
      default: "筛选查询",
    },
    tableTitle: {
      type: String,
      default: "数据列表",
    },
    tableTitleTips: {
      type: String,
      default: "",
    },
    spanMethod: {},
    /**
     * @description 记录总条数
     */
    total: {
      type: Number,
      default: 1,
    },
    /**
     * @description 是否显示全选按钮
     */
    showAllSelect: {
      type: Boolean,
      default: true,
    },
    /**
     * @description 查询，重置按钮是否另起一行，一般查询条件少的可以设置为false使按钮与条件排在一行。
     */
    buttonsInRow: {
      type: Boolean,
      default: true,
    },
    /**
     * 路由数据
     */
    routeData: {
      type: Object,
      default: () => ({}),
    },
    exportUrl: "",
  },
  data() {
    return {
      vars: {
        pagesize: 10,
        currpage: 1,
      },
      selectDatas: [],
      allSelect: false,
      indeterminate: false,
      searchKeys: [],
      kwlist: [],
      hasLoadedOnce: false,
    };
  },
  watch: {
    data(val) {
      if (val && val.length > 0 && !this.hasLoadedOnce) {
        this.hasLoadedOnce = true;
      }
    }
  },
  computed: {
    hasSearch() {
      let vm = this;
      var hasSearch = vm.columns.find((item, index) => {
        return item.searchable === true;
      });
      if (hasSearch) {
        return hasSearch;
      }
    },
    is_spanMethod() {
      if (this.spanMethod) {
        return "has_spanMethod";
      }
    },
    skeletonColumns() {
      return Math.min(this.columns.filter(c => !c.hideintabel).length, 6) || 5;
    },
    // 自动固定第一列(left)和最后一列(right)，避免每个页面手动配置
    tableColumns() {
      const cols = this.columns
      if (!cols || cols.length === 0) return cols

      let firstVisibleIdx = -1
      let lastVisibleIdx = -1

      for (let i = 0; i < cols.length; i++) {
        if (cols[i].hideintabel) continue
        if (firstVisibleIdx === -1) firstVisibleIdx = i
        lastVisibleIdx = i
      }

      // 至少需要3列才自动fixed，否则没意义
      const visibleCount = cols.filter(c => !c.hideintabel).length
      if (visibleCount < 3) return cols

      return cols.map((col, i) => {
        if (col.hideintabel || col.fixed !== undefined) return col
        if (i === firstVisibleIdx) return { ...col, fixed: 'left' }
        if (i === lastVisibleIdx) return { ...col, fixed: 'right' }
        return col
      })
    },
  },
  methods: {
    onHandlerBtns: function (params, col, index) {
      if (col.handle != null) {
        col.handle(params, index, this);
      }
    },
    setBtnProps: function (item, key, defaultVal) {
      if (item.props) {
        return item.props[key] || defaultVal;
      }
      return defaultVal;
    },
    onSelectAll() {
      if (this.allSelect) {
        this.data.forEach((row) => {
          this.$refs.multipleTable.toggleRowSelection(row, true);
        });
      } else {
        this.$refs.multipleTable.clearSelection();
      }
    },
    //删除
    deleteFun() {
      var that = this;
      if (that.selectDatas.length == 0) {
        return;
      }
      this.$confirm("确认删除勾选项？", "删除", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        callback: (action) => {
          if (action === "confirm") {
            that.$emit("del", that.selectDatas);
          } else {
          }
        },
      });
    },
    handleSelectionChange(val) {
      this.selectDatas = val;
      this.$emit("selectChange", val);
      if (this.selectDatas.length == this.data.length) {
        this.allSelect = true;
        this.indeterminate = false;
      } else if (this.selectDatas.length == 0) {
        this.allSelect = false;
        this.indeterminate = false;
      } else {
        this.allSelect = false;
        this.indeterminate = true;
      }
    },
    onResetSearch() {
      for (var s in this.vars) {
        if (this.searchKeys.indexOf(s) > -1) {
          this.vars[s] = "";
        }
        if (s.indexOf("Max") > -1) {
          this.vars[s] = "";
        }
        if (s.indexOf("Small") > -1) {
          this.vars[s] = "";
        }
        if (["topCategory", "secondarySort"].includes(s)) {
          this.vars[s] = "";
        }
      }
      this.vars.currpage = 1;
      this.vars.pagesize = 10;
      this.$emit("on-reset");
      this.dispatch();
    },
    onSearch() {
      this.vars.currpage = 1;
      this.vars.pagesize = 10;
      this.dispatch();
    },
    dispatch() {
      var vars = this.makeData();
      if (this.routeData && this.routeData.name) {
        this.routeData.query = vars;
        this.$router.push(this.routeData);
      }
      this.$emit("on-change", vars);
    },
    onSizeChange(val) {
      this.vars.pagesize = val;
      this.dispatch();
    },
    onCurrentChange(val) {
      this.vars.currpage = val;
      this.dispatch();
    },
    makeData() {
      let da = {};
      for (var s in this.vars) {
        if (this.vars[s]) {
          if (Array.isArray(this.vars[s])) {
            if (this.vars[s].length > 0) {
              if (s == "createAt") {
                da.startTime = this.vars[s][0];
                da.endTime = this.vars[s][1];
              }
              if (s == "tableIdList") {
                da[s] = this.vars[s];
              }
              if (s == "selectlistMultiple") {
                da[s] = this.vars[s].join("~");
              }
              if (s == "tagSort") {
                da.topCategory = this.vars[s][0] ? this.vars[s][0] : "";
                da.secondarySort = this.vars[s][1] ? this.vars[s][1] : "";
              }
            } else {
              delete this.vars[s];
            }
          } else {
            da[s] = this.vars[s]; //encodeURIComponent(this.vars[s])
          }
        }
      }
      return da;
    },
    onExportData2() {
      let obj = this.makeData();
      let da = JSON.parse(JSON.stringify(obj));
      delete da.pagesize;
      delete da.currpage;
      let i = Object.keys(da).length;
      if (i < 1) {
        this.$confirm(
          "您没选择任何筛选条件，导出时间可能会很慢，确定要导出吗？",
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        )
          .then(() => {
            this.openNotify();
            this.doExport2(da);
          })
          .catch(() => {});
      } else {
        this.doExport2(da);
      }
    },
    doExport2(vars) {
      if (this.$route.name == "userManage_userManagement_index")
        vars.virtualUser = 0;
      var arr = this.exportUrl.split(",");
      var path = arr[0].split(".");
      subapi._w[path[0]][path[1]](vars).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], { type: "application/vnd.ms-excel" });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `${arr[1]}.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    },
    onExportData() {
      let obj = this.makeData();
      let da = JSON.parse(JSON.stringify(obj));
      delete da.pagesize;
      delete da.currpage;
      let i = 0;
      let params = ["token=" + getToken()];
      for (let s in da) {
        i++;
        params.push([s, da[s]].join("="));
      }
      if (i < 1) {
        this.$confirm(
          "您没选择任何筛选条件，导出时间可能会很慢，确定要导出吗？",
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        ).then(() => {
          this.doExport(params);
        });
      } else {
        this.doExport(params);
      }
    },
    openNotify() {
      const h = this.$createElement;
      this.$notify({
        title: "提示",
        message: h(
          "i",
          { style: "color: teal" },
          "全量导出会耗时 0-2 分钟,请耐心等待..."
        ),
        type: "info",
        offset: 45,
        duration: 0,
      });
    },
    doExport(params) {
      let url = "";
      if (this.exportUrl.indexOf("http") == 0) {
        url = this.exportUrl;
      } else {
        url = process.env.VUE_APP_BASE_API + this.exportUrl;
      }
      if (params && params.length > 0) {
        url += url.indexOf("?") == -1 ? "?" : "&";
        url += params.join("&");
      }
      if (IsTest) {
        console.log("测试导出数据:" + url);
      } else {
        window.open(url);
      }
    },
    resetPage() {
      this.vars.currpage = 1;
    },
    // 检测当前是否浏览器刷新（F5 / Ctrl+R / Cmd+R / 地址栏回车 reload）
    // 优先用 PerformanceNavigationTiming（现代浏览器），降级用 performance.navigation（旧 API）
    _detectReload() {
      try {
        if (typeof performance !== 'undefined') {
          if (typeof performance.getEntriesByType === 'function') {
            const entries = performance.getEntriesByType('navigation');
            if (entries && entries.length > 0 && entries[0].type) {
              return entries[0].type === 'reload';
            }
          }
          if (performance.navigation && typeof performance.navigation.type === 'number') {
            return performance.navigation.type === 1;
          }
        }
      } catch (e) {
        // 静默兜底：检测失败默认按"非刷新"处理，保留现有还原行为
      }
      return false;
    },
  },
  created() {
    this.columns.forEach((item) => {
      if (item.searchable) {
        this.searchKeys.push(item.key);
      }
    });

    // 浏览器刷新检测：刷新时跳过 URL → vars 还原，等同于"重置筛选"
    // 仅在正常路由跳转 / 直接打开分享 URL 时保留还原能力
    // 用户预期：F5 刷新 = 清掉所有筛选条件，避免 URL 还原值锁住 input 等编辑层 bug
    const isReload = this._detectReload();

    if (isReload) {
      // 刷新场景：vars 保持 data() 默认（pagesize/currpage），不灌 URL query
      // 同时把 URL query 也清空，避免分页/翻页时把旧筛选写回来
      const cleanQuery = { pagesize: this.vars.pagesize, currpage: this.vars.currpage };
      if (this.routeData && this.routeData.name) {
        this.routeData.query = cleanQuery;
        this.$router.replace(this.routeData);
      }
      this.$emit("on-change", cleanQuery);
      return;
    }

    // 正常导航 / 分享 URL：保留现有 URL → vars 还原逻辑
    let query = this.$route.query;
    let querykeys = "pagesize,currpage";
    // 按 column.selectlist[0].value 类型推断 search key 应回填的 JS 类型
    // 原因：URL query 解析后全是 string；若 selectlist value 是 number（如
    // type/storeType/isOffline），el-select 用 === 比较 v-model 与 option value
    // 不匹配，会直接渲染 raw value "1"/"2" 而不是 label。refs ISSUE-148 续修。
    const selectKeyTypes = {};
    this.columns.forEach((col) => {
      if (col.selectlist && col.selectlist.length > 0) {
        const k = col.searchKey ? col.searchKey : col.key;
        selectKeyTypes[k] = typeof col.selectlist[0].value;
      }
    });
    for (var s in query) {
      if (querykeys.indexOf(s) > -1) {
        this.vars.pagesize = Number(query.pagesize) || 10;
        this.vars.currpage = Number(query.currpage) || 1;
      } else {
        if (query[s].indexOf("~") > -1) {
          this.vars[s] = query[s].split("~");
        } else {
          const raw = decodeURIComponent(query[s]);
          // selectlist value 是 number 时，把 URL string 转回 number，保证 el-select 能匹配
          if (selectKeyTypes[s] === "number" && raw !== "" && !isNaN(Number(raw))) {
            this.vars[s] = Number(raw);
          } else {
            this.vars[s] = raw;
          }
        }
      }
    }
    var vars = this.makeData(this.vars);
    if (vars.topCategory) {
      delete vars.topCategory;
      delete vars.secondarySort;
    }
    if (this.routeData && this.routeData.name) {
      this.routeData.query = vars;
      this.$router.replace(this.routeData);
    }
    this.$emit("on-change", vars);
  },
};
</script>
<style lang="scss" scoped>
@import "@/styles/gvars.scss";
.xt_table_page {
  ul,
  li {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .cardbox {
    border-radius: $radius-lg;
    border: 1px solid $slate-200;
    ::v-deep {
      box-shadow: $shadow-sm;
    }

    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;

      // Card header icons — tint indigo for visual weight
      > div > i {
        color: $indigo-500;
        margin-right: 4px;
      }

      .tableTitleTips {
        opacity: 0.85;
        font-size: 12px;
        color: $slate-400;
        font-weight: 400;
        margin-left: 5px;
      }
    }

    ::v-deep .el-card__header {
      padding: 14px 20px;
      border-bottom: 1px solid $slate-100;
    }

    .xt_search {
      .row {
        display: flex;
        flex-flow: wrap;
        align-items: center;
        .node {
          width: 300px;
          margin: 0 10px 10px;
          display: flex;
          font-size: 14px;
          align-items: center;
          .label {
            width: 130px;
            padding-right: 10px;
            flex-shrink: 0;
            text-align: right;
            box-sizing: border-box;
            white-space: nowrap;
            color: $slate-600;
            font-size: 12px;
          }
          .tbox {
            width: 180px;
          }
        }
        .node2 {
          width: 460px;
          .tbox {
            width: 360px;
          }
        }
        .node3 {
          width: 350px;
        }
        ::v-deep .el-input__inner {
          padding-left: 8px;
          border-radius: $radius-md;
          border-color: $slate-200;
          &:focus {
            border-color: $indigo-600;
          }
        }
      }
      .row2 {
        justify-content: space-between;
      }
    }
  }

  // Unified button styles — consistent indigo tone across entire page
  // Primary buttons: use indigo plain style (matches table action buttons)
  ::v-deep .el-button--primary {
    color: $indigo-600;
    background-color: $indigo-50;
    border-color: $indigo-200;
    border-radius: $radius-md;
    font-weight: 500;

    &:hover,
    &:focus {
      color: #fff;
      background-color: $indigo-600;
      border-color: $indigo-600;
    }

    &:active {
      color: #fff;
      background-color: $indigo-700;
      border-color: $indigo-700;
    }
  }

  // Default buttons: subtle slate styling
  ::v-deep .el-button--default {
    color: $slate-600;
    background-color: #fff;
    border-color: $slate-300;
    border-radius: $radius-md;

    &:hover,
    &:focus {
      color: $indigo-600;
      border-color: $indigo-300;
      background-color: $indigo-50;
    }
  }

  // Danger buttons (if any in header area)
  ::v-deep .el-button--danger {
    color: #ef4444;
    background-color: #fef2f2;
    border-color: #fecaca;
    border-radius: $radius-md;

    &:hover,
    &:focus {
      color: #fff;
      background-color: #ef4444;
      border-color: #ef4444;
    }
  }

  // Table header — subtle indigo tint for visual weight
  ::v-deep .el-table th {
    background: $slate-50;
    color: $slate-600;
    font-weight: 500;
    font-size: 12px;
  }

  ::v-deep .el-table__header-wrapper {
    border-bottom: 2px solid $slate-200;
  }

  .cardbox2 {
    .footer {
      margin: 0;
      padding: 14px 20px;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      border-top: 1px solid $slate-100;
      background: $slate-50;
      border-radius: 0 0 $radius-lg $radius-lg;
      .footer-l {
        display: none;
      }
      .el-pagination {
        // no float needed — parent is flexbox
      }
      .btns_box {
        display: inline-block;
        margin-left: 10px;
      }
    }
  }

  // Action buttons in table rows
  ::v-deep .el-table__body td {
    // Flex wrapper for handle column (key:'handle' template)
    .xt-action-btns {
      display: inline-flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
    }

    // Consistent button spacing — override Element UI default 10px margin
    .el-button + .el-button {
      margin-left: 6px;
    }

    // Mini buttons — refined internal padding
    .el-button--mini {
      padding: 5px 12px;
      font-size: 12px;
      border-radius: 4px;
    }

    // Text-type buttons (most common in action columns)
    .el-button--text {
      padding: 4px 8px;
      border-radius: 4px;
      color: $indigo-600;
      font-weight: 500;

      &:hover {
        color: $indigo-700;
        background-color: $indigo-50;
      }
    }

    // Primary plain buttons
    .el-button--primary.is-plain {
      color: $indigo-600;
      background-color: $indigo-50;
      border-color: $indigo-200;

      &:hover {
        color: #fff;
        background-color: $indigo-600;
        border-color: $indigo-600;
      }
    }

    // Danger plain buttons
    .el-button--danger.is-plain {
      color: #ef4444;
      background-color: #fef2f2;
      border-color: #fecaca;

      &:hover {
        color: #fff;
        background-color: #ef4444;
        border-color: #ef4444;
      }
    }
  }

  .xt-link-cell {
    color: $indigo-600;
    cursor: pointer;
    transition: color 0.2s;
    &:hover {
      color: $indigo-700;
    }
  }

  .xt-table-revealed {
    animation: contentReveal 350ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  .xt_table_page.has_spanMethod {
    ::v-deep .el-table td {
      border-bottom: 1px solid $slate-200 !important;
    }
    ::v-deep .el-table--border td {
      border-right: 1px solid $slate-200 !important;
    }
    ::v-deep .el-table--border th {
      border-right: 1px solid $slate-200 !important;
      background: $slate-50;
    }
  }
}
</style>
