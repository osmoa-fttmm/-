<template>
  <div class="xt_table_page">
    <el-table
      v-if="data"
      ref="multipleTable"
      :data="data"
      :max-height="data.length?maxheight:'auto'"
      border
      v-loading="$store.state.user.miniTableLoading"
      tooltip-effect="dark"
      style="width: 100%"
    >
      <!-- <div v-if="!col.hideintabel" v-for="(col, index) in columns" :key="index"> -->
      <template v-for="col in columns">
        <template v-if="!col.key">
          <el-table-column :label="col.title" :align="col.align">
            <div v-for="(col2, index2) in col.childrens" :key="index2">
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
                          <span v-html="col3.formatter(scope.row, col3)"></span>
                        </template>
                        <template v-else>
                          <span>{{ scope.row[col3.key] }}</span>
                        </template>
                      </template>
                      <template v-else>
                        <xt-table-col :data="scope" :col="col3"></xt-table-col>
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
            </div>
          </el-table-column>
        </template>
        <template v-else>
          <template v-if="col.key == 'selection'">
            <el-table-column
              :type="col.key"
              :align="col.align"
              :width="col.width"
            >
            </el-table-column>
          </template>
          <template v-else-if="col.key == 'index'">
            <el-table-column
              :type="col.key"
              :index="col.index"
              :align="col.align"
              :width="col.width"
            >
            </el-table-column>
          </template>
          <template v-else-if="col.key == 'expand'">
            <el-table-column
              :type="col.key"
              :align="col.align"
              :width="col.width"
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
            >
              <template slot-scope="scope">
                <el-button
                  @click="onHandlerBtns(scope, col, index2)"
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
                  :native-button="setBtnProps(btn, 'native-button', 'button')"
                  :class="btn.class"
                  :style="btn.style"
                  >{{ btn.name }}</el-button
                >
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
                  <span
                    :style="{
                      color: col.textColor ? col.textColor(scope.row, col) : '',
                    }"
                    v-html="col.formatter(scope.row, col)"
                  ></span>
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
    <div class="paginationRow" v-if="isShowPagination">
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
  </div>
</template>

<script>
import XtTableCol from "./XtTableCol.js";
export default {
  name: "XtTable",
  components: {
    XtTableCol,
  },
  props: {
    columns: {},
    data: null,
    maxheight: "",
    isShowPagination: {
      type: Boolean,
      default: false,
    },
    total: {
      type: Number,
      default: 1,
    },
  },
  data() {
    return {
      vars: {
        currpage: 1,
        pagesize: 10,
      },
    };
  },
  methods: {
    dispatch() {
      this.$emit("on-change", this.vars);
    },
    onSizeChange(val) {
      this.vars.pagesize = val;
      this.dispatch();
    },
    onCurrentChange(val) {
      this.vars.currpage = val;
      this.dispatch();
    },
    resetPage() {
      this.vars.currpage = 1;
    },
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
  },
  created() {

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
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .xt_search {
      .row {
        display: flex;
        flex-flow: wrap;
        align-items: center;
        .node {
          width: 280px;
          margin: 0 10px 10px;
          display: flex;
          font-size: 14px;
          align-items: center;
          .label {
            width: 120px;
            padding-right: 10px;
            text-align: right;
            box-sizing: border-box;
          }
          .tbox {
            width: 160px;
          }
        }
        .node2 {
          width: 580px;
          .tbox {
            width: 460px;
          }
        }
      }
      .row2 {
        justify-content: space-between;
      }
    }
  }
  .cardbox2 {
    .footer {
      margin: 10px 17px 30px 17px;
      padding: 20px 0;
      .el-pagination {
        float: right;
      }
      .btns_box {
        display: inline-block;
        margin-left: 10px;
      }
    }
  }
  .paginationRow {
    text-align: right;
    margin-top: 16px;
  }
}
</style>
