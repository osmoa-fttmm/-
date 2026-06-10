<template>
  <div class="xt_search">
    <div class="row">
      <div
        v-for="(col,index) in columns"
        v-if="col.searchtype != 'kw'"
        :key="index"
        class="node"
        :class="{node2: col.searchtype == 'daterange'}">
        <div class="label">{{ col.title }}：</div>
        <div class="tbox">
          <template v-if="col.selectlist">
            <el-select v-model="col.value" :placeholder="`请选择${col.title}`" size="small" :clearable="true">
              <el-option
                v-for="item in col.selectlist"
                :key="item.value"
                :label="item.name"
                :value="item.value">
              </el-option>
            </el-select>
          </template>
          <template v-else-if="col.searchtype == 'date'">
            <el-date-picker
              style="width:100%"
              v-model="col.value"
              type="date"
              size="small"
              format="yyyy年MM月dd日"
              value-format="timestamp"
              placeholder="请选择日期">
            </el-date-picker>
          </template>
          <template v-else-if="col.searchtype == 'daterange'">
            <el-date-picker
              style="width:100%"
              v-model="col.value"
              type="daterange"
              size="small"
              format="yyyy年MM月dd日"
              value-format="timestamp"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期">
            </el-date-picker>
          </template>
          <template v-else>
            <el-input v-model="col.value" :placeholder="`请输入${col.title}`" size="small"></el-input>
          </template>
        </div>
      </div>
      <div class="node" v-if="showBtn && !buttonsInRow">
        <div class="label"></div>
        <div class="tbox">
          <div class="btns">
            <el-button @click="onSearch" type="primary" size="small">查询</el-button>
            <el-button @click="onResetSearch" size="small">重置</el-button>
          </div>
        </div>
      </div>
    </div>
    <div class="row row2">
      <div v-if="kwlist.length > 0" class="node node2">
        <div class="label">请输入关键字：</div>
        <div class="tbox">
          <el-input v-model="vars.kw" :placeholder="`您可以输入以下字段 ${kwlist.join('，')} 查询`" size="small"></el-input>
        </div>
      </div>
    </div>
    <div class="row row2" v-if="showBtn && buttonsInRow">
      <div class="node node2" style="margin:20px 0 0 50px;">
        <div class="btns">
          <el-button @click="onSearch" type="primary" size="small">{{ confirmName }}</el-button>
          <el-button @click="onResetSearch" size="small">重置</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getToken } from '@/utils/auth'
import { IsTest } from '@/utils/cfg.js'

export default {
  name: 'XtSearch',
  props: {
    columns: {},
    /**
     * @description 是否显示查询，重置按钮
     */
    showBtn: {
      type: Boolean,
      default: false
    },
    /**
     * @description 查询，重置按钮是否另起一行，一般查询条件少的可以设置为false使按钮与条件排在一行。
     */
    buttonsInRow: {
      type: Boolean,
      default: false
    },
    /**
     * @description 
     */
    confirmName: {
      type: String,
      default: '查询'
    }
  },
  data() {
    return {
      vars:{
        kw: ''
      },
      searchKeys: [],
      kwlist: []
    }
  },
  methods: {
    onResetSearch(){
      for(var s in this.vars) {
        if(this.searchKeys.indexOf(s) > -1){
          this.vars[s] = ''
        }
      }
      this.vars.kw = ''
      this.dispatch()
    },
    onSearch(){
      this.dispatch()
    },
    dispatch(){
      var vars = this.makeData()
      this.routeData.query = vars
      this.$router.push(this.routeData)
      this.$emit('on-change', vars)
    }
  },
  created() {

  }
}
</script>
<style lang="scss" scoped>
  @import '@/styles/gvars.scss';
  
  .xt_search{
    .row{display: flex; flex-flow: wrap; align-items: center;
      .node{width:280px; margin: 0 10px 10px; display: flex; font-size: 14px; align-items: center;
        .label{width: 120px; padding-right:10px; text-align: right; box-sizing: border-box;}
        .tbox{width: 160px;}
      }
      .node2{width: 580px;
        .tbox{width: 460px;}
      }
    }
    .row2{justify-content: space-between;}
  }
</style>