<template>
  <div class="wecom-report">
    <el-tabs v-model="activeTab" class="report-tabs" @tab-click="onTabChange">
      <!-- ========================= Tab 1：整体概览 ========================= -->
      <!-- 不受门店筛选影响：健康度仪表盘 / 客户来源 + 增长趋势 / 部门排行 / 导购排行 -->
      <el-tab-pane label="整体概览" name="overview">

        <!-- ISSUE-144 V2: cache UX —— 整体概览刷新条 -->
        <div class="refresh-bar">
          <el-button size="mini" type="primary" plain icon="el-icon-refresh" :loading="overviewRefreshing" @click="refreshOverviewTab(true)">
            刷新报表数据
          </el-button>
          <span class="refresh-meta">{{ overviewRefreshHint }}</span>
        </div>

        <!-- P0: 运营健康度仪表盘 -->
        <div class="dashboard-row">
          <div v-for="card in dashCards" :key="card.key" class="dash-card" :style="{ borderLeft: '4px solid ' + card.color }">
            <div class="dash-main">
              <div class="dash-value" :style="{ color: card.color }">{{ card.value }}</div>
              <div class="dash-label">{{ card.label }}
                <el-tooltip :content="card.tip" placement="top" effect="dark">
                  <i class="el-icon-question tip-icon" />
                </el-tooltip>
              </div>
            </div>
            <div v-if="card.extra" class="dash-extra">{{ card.extra }}</div>
            <div v-if="card.trend !== undefined" class="dash-trend">
              <i :class="card.trend >= 0 ? 'el-icon-top' : 'el-icon-bottom'" :style="{ color: card.trend >= 0 ? '#67c23a' : '#f56c6c' }" />
              <span :style="{ color: card.trend >= 0 ? '#67c23a' : '#f56c6c' }">{{ card.trend >= 0 ? '+' : '' }}{{ card.trend }}% 环比</span>
            </div>
          </div>
        </div>

        <!-- P0+P1: 客户来源 + 增长趋势 -->
        <div class="chart-row">
          <div class="panel panel-source">
            <div class="panel-title">客户来源分布
              <el-tooltip content="客户通过什么方式被添加到企微，基于 add_way 字段统计" placement="top" effect="dark">
                <i class="el-icon-question tip-icon" />
              </el-tooltip>
            </div>
            <div ref="sourceChart" v-loading="sourceLoading" class="source-chart" />
          </div>
          <div class="panel panel-trend">
            <div class="panel-title">
              客户增长趋势
              <el-radio-group v-model="trendDays" size="mini" style="float: right" @change="fetchTrend">
                <el-radio-button :label="7">7天</el-radio-button>
                <el-radio-button :label="30">30天</el-radio-button>
                <el-radio-button :label="60">60天</el-radio-button>
              </el-radio-group>
            </div>
            <div ref="trendChart" v-loading="trendLoading" class="trend-chart" />
          </div>
        </div>

        <!-- P0: 部门（门店）对比 -->
        <div class="panel">
          <div class="panel-title">企微部门成员排行
            <el-tooltip content="按企微通讯录部门维度聚合：成员数 / 客户总数 / 本月新增 / 标签覆盖。如需按小程序门店维度看数据，请去成员管理 (/wecom/user) 或外部联系人 (/wecom/external) 页面" placement="top" effect="dark">
              <i class="el-icon-question tip-icon" />
            </el-tooltip>
            <div style="float: right; display: inline-flex; align-items: center; gap: 8px">
              <el-input v-model="deptSearch" placeholder="搜索部门名称" prefix-icon="el-icon-search" clearable size="mini" style="width: 220px" @input="applyDeptFilter" />
              <el-button size="mini" type="primary" plain icon="el-icon-download" :disabled="deptFiltered.length === 0" @click="exportDeptRanking">导出 Excel</el-button>
            </div>
          </div>
          <el-table v-loading="deptLoading" :data="deptPaged" border size="small" :default-sort="{ prop: 'customer_count', order: 'descending' }">
            <el-table-column type="index" label="#" width="50" align="center" />
            <el-table-column prop="dept_name" label="部门" min-width="180" show-overflow-tooltip>
              <template slot-scope="{ row }">
                <el-button type="text" @click="drillDeptToRank(row.dept_name)">{{ row.dept_name }}</el-button>
              </template>
            </el-table-column>
            <el-table-column prop="user_count" label="成员数" width="80" align="center" sortable />
            <el-table-column prop="customer_count" label="客户总数" width="100" align="center" sortable>
              <template slot-scope="{ row }"><span class="num-primary">{{ row.customer_count }}</span></template>
            </el-table-column>
            <el-table-column prop="avg_customers" label="人均客户" width="100" align="center" sortable :render-header="(h, { column }) => tipHeader(h, column, '客户总数 / 成员数，衡量门店人效')" />
            <el-table-column prop="month_new" label="本月新增" width="100" align="center" sortable :render-header="(h, { column }) => tipHeader(h, column, '近30天新增的客户数')">
              <template slot-scope="{ row }">
                <span :class="{ 'text-green': row.month_new > 0 }">{{ row.month_new > 0 ? '+' + row.month_new : row.month_new }}</span>
              </template>
            </el-table-column>
            <el-table-column label="标签覆盖" width="120" align="center" sortable :sort-by="'tag_coverage'" :render-header="(h, { column }) => tipHeader(h, column, '已打标客户 / 客户总数，>=60%为良好')">
              <template slot-scope="{ row }">
                <el-progress :percentage="Math.round(row.tag_coverage || 0)" :stroke-width="14" :text-inside="true" :color="row.tag_coverage >= 60 ? '#67c23a' : '#e6a23c'" />
              </template>
            </el-table-column>
          </el-table>
          <div class="table-footer">
            <span class="table-total">共 {{ deptFiltered.length }} 个部门</span>
            <el-pagination small background layout="prev, pager, next" :total="deptFiltered.length" :page-size="deptPageSize" :current-page.sync="deptPage" />
          </div>
        </div>

        <!-- 门店企微客户运营排行（按 osm_store 聚合企微外部联系人，与企微部门维度独立） -->
        <div class="panel">
          <div class="panel-title">门店企微客户运营排行
            <el-tooltip placement="top" effect="dark">
              <div slot="content">
                <b>视角：企微部门</b>。每行 = 一个小程序门店（挂战区/大区/代理商/POS编码）+ 该店绑定的企微部门（osm_wecom_dept_store_bind）。<br />
                <b>三阶段漏斗</b>：部门跟进客户数 → 已绑小程序 → POS会员数（与「企微部门成员排行」「部门-门店客户运营漏斗」完全同口径）<br />
                门店未绑定企微部门时，部门视角字段全显示 "-"，仅展示门店基础属性
              </div>
              <i class="el-icon-question tip-icon" />
            </el-tooltip>
            <div style="float: right; display: inline-flex; align-items: center; gap: 8px">
              <el-input v-model="storeSearch" placeholder="搜索门店/战区/大区/代理商" prefix-icon="el-icon-search" clearable size="mini" style="width: 240px" @input="applyStoreFilter" />
              <el-button size="mini" type="primary" plain icon="el-icon-download" :disabled="storeFiltered.length === 0" @click="exportStoreRanking">导出 Excel</el-button>
            </div>
          </div>
          <el-table v-loading="storeLoading" :data="storePaged" border size="small" :default-sort="{ prop: 'wecom_customer_count', order: 'descending' }">
            <el-table-column type="index" label="#" width="50" align="center" />
            <el-table-column prop="sell_group_name" label="战区" width="100" show-overflow-tooltip :formatter="formatDimDash" />
            <el-table-column prop="region_name" label="大区" width="80" show-overflow-tooltip :formatter="formatDimDash" />
            <el-table-column prop="city_group_name" label="代理商" min-width="140" show-overflow-tooltip :formatter="formatDimDash" />
            <el-table-column prop="store_name" label="门店" min-width="180" show-overflow-tooltip />
            <el-table-column label="状态" width="80" align="center">
              <template slot-scope="{ row }">
                <el-tag v-if="row.store_status === '1'" size="mini" type="success">营业</el-tag>
                <el-tag v-else-if="row.store_status === '0'" size="mini" type="info">停用</el-tag>
                <el-tag v-else size="mini">未知</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="counter_code" label="POS编码" width="100" align="center" show-overflow-tooltip />
            <el-table-column prop="wecom_dept_name" label="企微部门" min-width="140" show-overflow-tooltip :render-header="(h, { column }) => tipHeader(h, column, '通过 osm_wecom_dept_store_bind 反查得到的该门店绑定的企微部门（如门店未在企微部门绑定页配置，则为空）')">
              <template slot-scope="{ row }">
                <el-tag v-if="row.wecom_dept_name" size="mini" type="success">{{ row.wecom_dept_name }}</el-tag>
                <el-tag v-else size="mini" type="warning">未绑定</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="wecom_parent_dept_name" label="企微上级部门" min-width="110" show-overflow-tooltip>
              <template slot-scope="{ row }">
                <span v-if="row.wecom_parent_dept_name">{{ row.wecom_parent_dept_name }}</span>
                <span v-else style="color: #c0c4cc;">-</span>
              </template>
            </el-table-column>
            <el-table-column prop="wecom_customer_count" label="部门跟进客户数" width="120" align="right" sortable :render-header="(h, { column }) => tipHeader(h, column, '该店绑定的企微部门下所有 BA 跟进的客户总数（DISTINCT 去重，与「企微部门成员排行」和「部门-门店客户运营漏斗」完全同口径）')">
              <template slot-scope="{ row }">
                <span v-if="row.wecom_customer_count > 0" class="num-primary">{{ row.wecom_customer_count }}</span>
                <span v-else style="color: #c0c4cc;">-</span>
              </template>
            </el-table-column>
            <el-table-column prop="wecom_mini_linked" label="已绑小程序" width="105" align="right" sortable :render-header="(h, { column }) => tipHeader(h, column, '部门跟进客户中 osm_fans 命中 unionid 的数量（已下载小程序并被识别）。漏斗第 2 阶段：部门跟进客户数 → 已绑小程序')">
              <template slot-scope="{ row }">
                <span v-if="row.wecom_mini_linked > 0">{{ row.wecom_mini_linked }}</span>
                <span v-else style="color: #c0c4cc;">-</span>
              </template>
            </el-table-column>
            <el-table-column prop="wecom_pos_member" label="POS会员数" width="100" align="right" sortable :render-header="(h, { column }) => tipHeader(h, column, '已绑小程序客户中 osm_fans.member_code 非空的数量（线下 POS 留过会员手机号）。漏斗第 3 阶段：已绑小程序 → POS会员')">
              <template slot-scope="{ row }">
                <span v-if="row.wecom_pos_member > 0">{{ row.wecom_pos_member }}</span>
                <span v-else style="color: #c0c4cc;">-</span>
              </template>
            </el-table-column>
            <el-table-column prop="wecom_month_new" label="本月新增" width="100" align="right" sortable :render-header="(h, { column }) => tipHeader(h, column, '本月部门 BA 新加企微客户数（osm_wecom_external_follow.createtime >= 当月 1 日，按 dept × external_userid 去重）')">
              <template slot-scope="{ row }">
                <span :class="{ 'text-green': row.wecom_month_new > 0 }">{{ row.wecom_month_new > 0 ? '+' + row.wecom_month_new : row.wecom_month_new }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="wecom_tag_coverage" label="标签覆盖" width="110" align="center" sortable :render-header="(h, { column }) => tipHeader(h, column, '部门跟进客户中已打标的占比 = 已打标客户 / 部门跟进客户数，>=60% 绿色')">
              <template slot-scope="{ row }">
                <el-progress :percentage="Math.round(row.wecom_tag_coverage || 0)" :stroke-width="14" :text-inside="true" :color="row.wecom_tag_coverage >= 60 ? '#67c23a' : '#e6a23c'" />
              </template>
            </el-table-column>
          </el-table>
          <div class="table-footer">
            <span class="table-total">共 {{ storeFiltered.length }} 家门店</span>
            <el-pagination small background layout="prev, pager, next" :total="storeFiltered.length" :page-size="storePageSize" :current-page.sync="storePage" />
          </div>
        </div>

        <!-- ISSUE-143 V2: 部门-门店客户运营漏斗（FULL OUTER） -->
        <div class="panel funnel-merged-panel">
          <div class="panel-title">
            部门-门店客户运营漏斗
            <el-tooltip placement="top" effect="dark">
              <div slot="content">
                FULL OUTER JOIN：把企微部门维度（左）与小程序门店维度（右）做全外连接，
                <br>
                让"双向匹配 / 仅企微 / 仅小程序"三类关系一目了然，定位运营盲点。
              </div>
              <i class="el-icon-question tip-icon" />
            </el-tooltip>
            <div class="funnel-merged-tools">
              <el-switch
                v-model="funnelMergedShowNoTouch"
                size="mini"
                :active-text="'展开 ' + (funnelMergedSummary.store_only_no_touch || 0) + ' 行无企微触达门店'"
                inactive-text=""
              />
              <el-button size="mini" type="primary" plain icon="el-icon-download" :disabled="funnelMergedList.length === 0" @click="exportFunnelMerged">导出 Excel</el-button>
            </div>
          </div>

          <!-- 顶部汇总条 -->
          <div v-if="funnelMergedSummary.total_rows !== undefined" class="funnel-merged-summary">
            <div class="summary-line summary-line-1">
              本报表共 <span class="num-strong">{{ funnelMergedSummary.total_rows }}</span> 行：
              <span class="badge badge-ok">✅ 部门门店双向匹配 {{ funnelMergedSummary.matched_both }}</span>
              <span class="sep">|</span>
              <span class="badge badge-warn">⚠️ 仅企微 {{ funnelMergedSummary.wecom_only }}</span>
              （需在
              <el-button type="text" class="link-inline" @click="goToDeptBind">部门绑定页处理</el-button>
              ）
            </div>
            <div class="summary-line summary-line-2">
              <span class="badge badge-mini">📍 仅小程序 {{ (funnelMergedSummary.store_only_with_touch || 0) + (funnelMergedSummary.store_only_no_touch || 0) }}</span>
              （其中 <span class="num-strong">{{ funnelMergedSummary.store_only_with_touch }}</span> 家已有企微客户但通讯录无对应部门，<span class="num-strong">{{ funnelMergedSummary.store_only_no_touch }}</span> 家无企微触达）
            </div>
            <div class="summary-line summary-line-funnel">
              <span class="funnel-label">全集漏斗：</span>
              <span class="funnel-stage">企微外部联系人 <b>{{ globalFunnelExternal }}</b></span>
              <span class="funnel-arrow">→</span>
              <span class="funnel-stage">小程序关联 <b>{{ globalFunnelMini }}</b> ({{ globalFunnelMiniRate }}%)</span>
              <span class="funnel-arrow">→</span>
              <span class="funnel-stage">POS关联 <b>{{ globalFunnelPos }}</b> ({{ globalFunnelPosRate }}%)</span>
            </div>
          </div>

          <el-table
            v-loading="funnelMergedLoading"
            :data="funnelMergedDisplay"
            border
            size="small"
            class="funnel-merged-table"
            :row-class-name="funnelMergedRowClass"
            max-height="600"
          >
            <el-table-column label="状态" width="190" align="center" :render-header="(h, { column }) => tipHeader(h, column, '该行属于哪种关联类型——双向匹配 / 仅企微部门 / 仅小程序门店（有/无触达）')">
              <template slot-scope="{ row }">
                <el-tag :type="rowKindMap[row.row_kind] && rowKindMap[row.row_kind].type" size="mini" effect="light">
                  {{ rowKindMap[row.row_kind] ? rowKindMap[row.row_kind].text : row.row_kind }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column label="企业微信" align="center">
              <el-table-column label="部门名" min-width="180" show-overflow-tooltip :render-header="(h, { column }) => tipHeader(h, column, '企业微信通讯录里的部门名称（来源：企微）')">
                <template slot-scope="{ row }">
                  <span v-if="row.dept_name">{{ row.dept_name }}</span>
                  <el-tag v-else size="mini" type="warning">企业微信未关联</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="部门成员数" width="100" align="center" :render-header="(h, { column }) => tipHeader(h, column, '该部门下激活的企微 BA 人数')">
                <template slot-scope="{ row }">
                  <span v-if="row.dept_name">{{ Number(row.user_count || 0) }}</span>
                  <span v-else class="text-muted">-</span>
                </template>
              </el-table-column>
            </el-table-column>

            <el-table-column label="小程序" align="center">
              <el-table-column label="门店名" min-width="180" show-overflow-tooltip :render-header="(h, { column }) => tipHeader(h, column, '小程序系统里登记的门店名称（来源：小程序）')">
                <template slot-scope="{ row }">
                  <span v-if="row.store_name">{{ row.store_name }}</span>
                  <el-tag v-else size="mini" type="danger">小程序未关联</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="POS编码" width="110" align="center" show-overflow-tooltip :render-header="(h, { column }) => tipHeader(h, column, '门店在 POS 系统里的编码（counter_code），用于和 POS 数据对账')">
                <template slot-scope="{ row }">
                  <span>{{ row.counter_code || '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column label="战区" width="100" show-overflow-tooltip :render-header="(h, { column }) => tipHeader(h, column, '来自小程序门店的组织架构（osm_store.sort_*）')">
                <template slot-scope="{ row }">
                  <span>{{ row.sell_group_name || '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column label="大区" width="90" show-overflow-tooltip :render-header="(h, { column }) => tipHeader(h, column, '来自小程序门店的组织架构（osm_store.sort_*）')">
                <template slot-scope="{ row }">
                  <span>{{ row.region_name || '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column label="代理商" min-width="130" show-overflow-tooltip :render-header="(h, { column }) => tipHeader(h, column, '来自小程序门店的组织架构（osm_store.sort_*）')">
                <template slot-scope="{ row }">
                  <span>{{ row.city_group_name || '-' }}</span>
                </template>
              </el-table-column>
            </el-table-column>

            <el-table-column label="漏斗指标" align="center">
              <el-table-column label="外部联系人" width="105" align="right" :render-header="(h, { column }) => tipHeader(h, column, '企业微信通讯录里这个部门的 BA 加上的客户，去重数。仅小程序门店行类型下口径切换为「门店粉丝中是企微外部联系人的人数」')">
                <template slot-scope="{ row }">
                  <span class="num-primary">{{ Number(row.external_contacts || 0) }}</span>
                </template>
              </el-table-column>
              <el-table-column label="小程序关联" width="160" align="center" :render-header="(h, { column }) => tipHeader(h, column, '上述客户中，已经下载小程序并被识别（unionid 命中）的人数与占比%')">
                <template slot-scope="{ row }">
                  <div class="rate-cell">
                    <span class="rate-num">{{ Number(row.mini_linked || 0) }}</span>
                    <el-progress
                      :percentage="Math.round(Number(row.mini_rate || 0))"
                      :stroke-width="14"
                      :text-inside="true"
                      :color="Number(row.mini_rate || 0) >= 30 ? '#67c23a' : '#e6a23c'"
                    />
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="POS关联" width="160" align="center" :render-header="(h, { column }) => tipHeader(h, column, '上述客户中，在线下 POS 系统留过会员手机号（member_code 非空）的人数与占比%')">
                <template slot-scope="{ row }">
                  <div class="rate-cell">
                    <span class="rate-num">{{ Number(row.pos_linked || 0) }}</span>
                    <el-progress
                      :percentage="Math.round(Number(row.pos_rate || 0))"
                      :stroke-width="14"
                      :text-inside="true"
                      :color="Number(row.pos_rate || 0) >= 30 ? '#67c23a' : '#e6a23c'"
                    />
                  </div>
                </template>
              </el-table-column>
            </el-table-column>

            <el-table-column label="运营辅助" align="center">
              <el-table-column label="本月新增" width="95" align="right" :render-header="(h, { column }) => tipHeader(h, column, '本月（自然月）新增的企微外部联系人数')">
                <template slot-scope="{ row }">
                  <span :class="{ 'text-green': Number(row.month_new || 0) > 0 }">{{ Number(row.month_new || 0) > 0 ? '+' + Number(row.month_new) : Number(row.month_new || 0) }}</span>
                </template>
              </el-table-column>
              <el-table-column label="标签覆盖" width="110" align="center" :render-header="(h, { column }) => tipHeader(h, column, '客户中已经被打过运营标签的占比%，>=60% 良好')">
                <template slot-scope="{ row }">
                  <el-progress
                    :percentage="Math.round(Number(row.tag_coverage || 0))"
                    :stroke-width="14"
                    :text-inside="true"
                    :color="Number(row.tag_coverage || 0) >= 60 ? '#67c23a' : '#e6a23c'"
                  />
                </template>
              </el-table-column>
            </el-table-column>
          </el-table>

          <div class="table-footer">
            <span class="table-total">
              当前显示 {{ funnelMergedDisplay.length }} 行 / 全量 {{ funnelMergedList.length }} 行
            </span>
          </div>
        </div>

        <!-- P0: 导购活跃度排行 -->
        <div class="panel">
          <div class="panel-title">导购活跃度排行
            <el-tooltip content="按成员维度统计客户经营情况，重点关注近期活跃度" placement="top" effect="dark">
              <i class="el-icon-question tip-icon" />
            </el-tooltip>
            <div style="float: right; display: inline-flex; align-items: center; gap: 8px">
              <el-input v-model="rankSearch" placeholder="搜索姓名/手机" prefix-icon="el-icon-search" clearable size="mini" style="width: 160px" @input="applyRankFilter" />
              <el-select v-model="rankDeptFilter" placeholder="按门店筛选" clearable size="mini" style="width: 200px" filterable @change="applyRankFilter">
                <el-option v-for="d in deptOptions" :key="d" :label="d" :value="d" />
              </el-select>
              <el-checkbox v-model="rankOnlyInactive" size="mini" @change="applyRankFilter">只看未达标</el-checkbox>
            </div>
          </div>
          <el-table v-loading="rankingLoading" :data="rankingPaged" border size="small" :default-sort="{ prop: 'customer_count', order: 'descending' }">
            <el-table-column type="index" label="#" width="50" align="center" />
            <el-table-column prop="name" label="姓名" width="90" />
            <el-table-column prop="department_name" label="门店" min-width="150" show-overflow-tooltip />
            <el-table-column prop="position" label="职位" width="90" show-overflow-tooltip />
            <el-table-column label="状态" width="70" align="center">
              <template slot-scope="{ row }">
                <el-tag :type="row.status == 1 ? 'success' : 'info'" size="mini">{{ row.status == 1 ? '已激活' : '未激活' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="customer_count" label="客户总数" width="90" align="center" sortable :render-header="(h, { column }) => tipHeader(h, column, '点击数字可跳转查看该成员的客户明细')">
              <template slot-scope="{ row }">
                <el-button v-if="row.customer_count > 0" type="text" class="num-primary" @click="drillToExternal(row)">{{ row.customer_count }}</el-button>
                <span v-else class="text-muted">0</span>
              </template>
            </el-table-column>
            <el-table-column prop="week_new" label="近7天" width="80" align="center" sortable :render-header="(h, { column }) => tipHeader(h, column, '近7天新增客户数，=0说明该导购近期未活跃')">
              <template slot-scope="{ row }">
                <span :class="row.week_new > 0 ? 'text-green' : 'text-red'">{{ row.week_new > 0 ? '+' + row.week_new : row.week_new }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="month_new" label="近30天" width="80" align="center" sortable :render-header="(h, { column }) => tipHeader(h, column, '近30天新增客户数')">
              <template slot-scope="{ row }">
                <span :class="{ 'text-green': row.month_new > 0 }">{{ row.month_new > 0 ? '+' + row.month_new : row.month_new }}</span>
              </template>
            </el-table-column>
            <el-table-column label="标签覆盖" width="110" align="center" sortable :sort-by="row => row.customer_count > 0 ? row.tagged_count / row.customer_count : 0" :render-header="(h, { column }) => tipHeader(h, column, '已打标客户/客户总数，>=60%显示绿色')">
              <template slot-scope="{ row }">
                <el-progress :percentage="row.customer_count > 0 ? Math.round(row.tagged_count / row.customer_count * 100) : 0" :stroke-width="14" :text-inside="true" :color="row.customer_count > 0 && row.tagged_count / row.customer_count >= 0.6 ? '#67c23a' : '#e6a23c'" />
              </template>
            </el-table-column>
          </el-table>
          <div class="table-footer">
            <span class="table-total">共 {{ rankingFiltered.length }} 人</span>
            <el-pagination small background layout="prev, pager, next" :total="rankingFiltered.length" :page-size="rankPageSize" :current-page.sync="rankPage" />
          </div>
        </div>

      </el-tab-pane>

      <!-- ========================= Tab 2：门店漏斗 ========================= -->
      <!-- 受门店筛选影响：POS 入会漏斗 / 生日（按等级） / 生日（按门店） -->
      <el-tab-pane label="门店漏斗" name="funnel">

        <!-- ISSUE-144 V2: cache UX —— 门店漏斗刷新条 -->
        <div class="refresh-bar">
          <el-button size="mini" type="primary" plain icon="el-icon-refresh" :loading="funnelRefreshing" @click="refreshFunnelTab(true)">
            刷新报表数据
          </el-button>
          <span class="refresh-meta">{{ funnelRefreshHint }}</span>
        </div>

        <!-- 门店筛选器（仅作用于本 Tab 的 3 个漏斗） -->
        <div class="funnel-filter-bar">
          <span class="filter-label">门店筛选：</span>
          <el-select
            v-model="globalStoreCode"
            multiple
            collapse-tags
            filterable
            clearable
            size="small"
            placeholder="全部门店（可多选）"
            style="width: 360px"
            @change="onGlobalStoreChange"
          >
            <el-option
              v-for="item in storeOptionsAll"
              :key="item.code"
              :label="item.name"
              :value="item.code"
            />
          </el-select>
          <el-tag
            v-if="globalStoreCode.length > 0"
            type="info"
            size="small"
            style="margin-left: 12px"
          >
            已选 {{ globalStoreCode.length }} 家门店：{{ currentStoreNames }}
          </el-tag>
          <span class="filter-hint">仅作用于本 Tab 下方 3 个漏斗</span>
        </div>

        <!-- 模块 5: POS 入会漏斗（2026-05-14 业务决策临时隐藏 UI;后端接口/数据加载保留,便于后续恢复） -->
        <div v-if="false" class="panel">
          <div class="panel-title">
            <span class="title-icon">📥</span>当月 POS 入会漏斗
            <el-tooltip content="按月统计：POS 新会员 → 已绑小程序 → 已加企微 的转化漏斗，含门店明细" placement="top" effect="dark">
              <i class="el-icon-question tip-icon" />
            </el-tooltip>
            <div class="panel-tools">
              <el-date-picker
                v-model="posFunnelMonth"
                type="month"
                value-format="yyyy-MM"
                placeholder="选择月份"
                size="mini"
                style="width: 140px"
                :clearable="false"
                @change="loadPosFunnel"
              />
              <el-button size="mini" type="primary" plain icon="el-icon-download" :disabled="posFunnelByStore.length === 0" @click="exportPosFunnel">导出 Excel</el-button>
            </div>
          </div>
          <el-alert
            v-if="posFunnelError"
            :title="'POS 入会漏斗加载失败：' + posFunnelError"
            type="error"
            show-icon
            :closable="false"
            style="margin-bottom: 12px"
          />
          <div v-loading="posFunnelLoading" class="funnel-row">
            <div ref="posFunnelChart" class="funnel-chart" />
            <el-table :data="posFunnelByStore" size="mini" border max-height="400" class="funnel-table" :default-sort="{ prop: 'pos_new', order: 'descending' }">
              <el-table-column type="index" label="#" width="50" align="center" />
              <el-table-column prop="store_code" label="门店编码" min-width="100" show-overflow-tooltip />
              <el-table-column prop="store_name" label="门店名称" min-width="180" show-overflow-tooltip />
              <el-table-column
                label="企微部门"
                min-width="140"
                show-overflow-tooltip
                :render-header="(h, { column }) => tipHeader(h, column, '来源：企微部门绑定页（顶部菜单 → 企业微信 → 部门管理）。空表示该门店没有任何企微部门绑定，可在该页面手动绑定。本月数据漏斗与该绑定无直接关联，仅供参考。')"
              >
                <template slot-scope="{ row }">
                  <el-tag v-if="row.wecom_dept_name" size="mini" type="success">{{ row.wecom_dept_name }}</el-tag>
                  <el-tag v-else size="mini" type="warning">未关联企微部门</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="sell_group_name" label="战区" width="100" show-overflow-tooltip />
              <el-table-column prop="region_name" label="大区" width="90" show-overflow-tooltip />
              <el-table-column prop="city_group_name" label="代理商" min-width="140" show-overflow-tooltip />
              <el-table-column prop="pos_new" label="POS 新会" width="100" align="right" sortable />
              <el-table-column prop="fans_bound" label="已绑小程序" width="110" align="right" sortable />
              <el-table-column prop="wecom_added" label="已加企微" width="100" align="right" sortable />
              <el-table-column prop="fans_rate_pct" label="绑定率%" width="100" align="right" sortable :formatter="formatPct" />
              <el-table-column prop="wecom_rate_pct" label="企微率%" width="100" align="right" sortable :formatter="formatPct" />
            </el-table>
          </div>
        </div>

        <!-- 模块 5B: POS 首单漏斗（与入会漏斗镜像，scope = first_shop_time LIKE 当月） -->
        <!-- ISSUE-164 round9 2026-05-15: 双视角 tab 切换
             默认第一跟进人视角（绕开门店映射，仅看企微跟进关系归属），可切换运维视角（含完整门店映射链）
             两视角共用 byStore 数据，仅前端按 mode 切换 columns 子集；导出 xlsx 各导各的；不记忆用户上次选择
             refs ISSUE-164 -->
        <div class="panel">
          <div class="panel-title">
            <span class="title-icon">🛒</span>当月 POS 首单漏斗
            <el-tooltip content="按月统计：POS 首单会员 → 已绑小程序 → 已加企微 的转化漏斗。命中条件 = first_shop_time 落在选定月份；与入会漏斗镜像但 scope 不同" placement="top" effect="dark">
              <i class="el-icon-question tip-icon" />
            </el-tooltip>
            <!-- ISSUE-164 round9: 视角切换 radio-group（默认 follow / 刷新不记忆）refs ISSUE-164 -->
            <el-radio-group v-model="funnelViewMode" size="mini" style="margin-left: 12px">
              <el-radio-button label="follow">第一跟进人视角</el-radio-button>
              <el-radio-button label="ops">运维视角</el-radio-button>
            </el-radio-group>
            <div class="panel-tools">
              <el-date-picker
                v-model="posFirstShopMonth"
                type="month"
                value-format="yyyy-MM"
                placeholder="选择月份"
                size="mini"
                style="width: 140px"
                :clearable="false"
                @change="loadPosFirstShopFunnel"
              />
              <el-button size="mini" type="primary" plain icon="el-icon-download" :disabled="posFirstShopByStore.length === 0" @click="exportPosFirstShop">导出 Excel</el-button>
            </div>
          </div>
          <el-alert
            v-if="posFirstShopError"
            :title="'POS 首单漏斗加载失败：' + posFirstShopError"
            type="error"
            show-icon
            :closable="false"
            style="margin-bottom: 12px"
          />
          <div v-loading="posFirstShopLoading" class="funnel-row">
            <div ref="posFirstShopChart" class="funnel-chart" />
            <!-- ISSUE-164 round11.1 hotfix (2026-05-15): 移除 :default-sort + 列 sortable，避免 el-table 内部排序破坏 :span-method rowIndex 对应关系；排序改由 computed 按 mode 控制 refs ISSUE-164 -->
            <el-table :data="posFirstShopByStoreView" size="mini" border max-height="400" class="funnel-table" :span-method="followViewSpanMethod">
              <el-table-column type="index" label="#" width="50" align="center" />
              <!-- ISSUE-164 round11 2026-05-15: 跟进人视角导出/表格门店主导列序 + 同 store 多 dept 拆分行合并单元格
                   门店编码/门店名称/POS首单 三列同 store 多行 rowspan 合并；绑定率/企微率拆分时填"—"
                   排序回归 (store_code, dept) 升序；ops 视角保持原顺序不动
                   refs ISSUE-164 -->
              <!-- === 第一跟进人视角列序（门店主导：store_code → store_name → pos_new → dept → parent → 指标） === -->
              <el-table-column v-if="funnelViewMode === 'follow'" prop="store_code" label="门店编码（POS同步）" min-width="140" show-overflow-tooltip />
              <el-table-column v-if="funnelViewMode === 'follow'" prop="store_name" label="门店名称（POS同步）" min-width="220" show-overflow-tooltip />
              <el-table-column v-if="funnelViewMode === 'follow'" prop="pos_new" label="POS 首单" width="100" align="right" />
              <el-table-column
                v-if="funnelViewMode === 'follow'"
                prop="first_follow_user_dept"
                label="第一跟进人企微部门（企业微信同步）"
                min-width="240"
                show-overflow-tooltip
                :render-header="(h, { column }) => tipHeader(h, column, '来源：企微跟进关系直接归属。逻辑：会员→首位跟进人(MIN(createtime))→企微员工所属部门。同店多个部门会拆成多行显示（左侧门店列合并单元格）。')"
              />
              <el-table-column
                v-if="funnelViewMode === 'follow'"
                prop="first_follow_user_dept_parent"
                label="第一跟进人企微部门-上级（企业微信同步）"
                min-width="200"
                show-overflow-tooltip
                :render-header="(h, { column }) => tipHeader(h, column, '来源：企微跟进关系上级部门（仅追 1 级父部门，不递归祖父）。逻辑：第一跟进人企微部门 → osm_wecom_department.parentid → 父部门名。')"
              />

              <!-- === 运维视角列序（保持原顺序：门店→属性→dept→战区/大区/代理商） === -->
              <el-table-column v-if="funnelViewMode === 'ops'" prop="store_code" label="门店编码（POS同步）" min-width="140" show-overflow-tooltip />
              <el-table-column v-if="funnelViewMode === 'ops'" prop="store_name" label="门店名称（POS同步）" min-width="220" show-overflow-tooltip />
              <el-table-column v-if="funnelViewMode === 'ops'" prop="mp_store_name" label="小程序门店（小程序自有）" min-width="200" show-overflow-tooltip />
              <el-table-column
                v-if="funnelViewMode === 'ops'"
                label="企微部门（企业微信同步）"
                min-width="190"
                show-overflow-tooltip
                :render-header="(h, { column }) => tipHeader(h, column, '来源：企微部门绑定页（顶部菜单 → 企业微信 → 部门管理）。空表示该门店没有任何企微部门绑定，可在该页面手动绑定。本月数据漏斗与该绑定无直接关联，仅供参考。')"
              >
                <template slot-scope="{ row }">
                  <el-tag v-if="row.wecom_dept_name" size="mini" type="success">{{ row.wecom_dept_name }}</el-tag>
                  <el-tag v-else size="mini" type="warning">未关联企微部门</el-tag>
                </template>
              </el-table-column>
              <el-table-column
                v-if="funnelViewMode === 'ops'"
                prop="first_follow_user_dept"
                label="第一跟进人企微部门（企业微信同步）"
                min-width="240"
                show-overflow-tooltip
                :render-header="(h, { column }) => tipHeader(h, column, '来源：企微跟进关系直接归属。逻辑：会员→首位跟进人(MIN(createtime))→企微员工所属部门。与左侧「企微部门」（基于 POS 门店映射推断）形成对照，真实揭示该门店首单会员实际归属哪些企微部门。多个部门用「、」分隔。')"
              />
              <el-table-column v-if="funnelViewMode === 'ops'" prop="sell_group_name" label="战区（小程序自有）" width="150" show-overflow-tooltip />
              <el-table-column v-if="funnelViewMode === 'ops'" prop="region_name" label="大区（小程序自有）" width="135" show-overflow-tooltip />
              <el-table-column v-if="funnelViewMode === 'ops'" prop="city_group_name" label="代理商（小程序自有）" min-width="180" show-overflow-tooltip />
              <el-table-column v-if="funnelViewMode === 'ops'" prop="pos_new" label="POS 首单" width="100" align="right" />

              <!-- === 两视角共用指标列（绑定/企微数与比率；follow 拆分行时 rate 由 computed 填 "—"） === -->
              <!-- ISSUE-164 round11.1 hotfix (2026-05-15): 移除 sortable，防止用户手动点列头排序破坏 :span-method 合并 refs ISSUE-164 -->
              <el-table-column prop="fans_bound" label="已绑小程序" width="110" align="right" />
              <el-table-column prop="wecom_added" label="已加企微" width="100" align="right" />
              <el-table-column prop="fans_rate_pct" label="绑定率%" width="100" align="right" :formatter="formatPct" />
              <el-table-column prop="wecom_rate_pct" label="企微率%" width="100" align="right" :formatter="formatPct" />
            </el-table>
          </div>
        </div>

        <!-- ISSUE-168 模块 5B2: 当月 POS 首单门店级别漏斗（独立面板，不动 5B）refs ISSUE-168 -->
        <div class="panel">
          <div class="panel-title">
            <span class="title-icon">🏷️</span>当月 POS 首单门店级别漏斗
            <el-tooltip
              content="按月统计：每家 POS 门店 → 小程序门店 → 企微部门 三段绑定链路的首单转化。同 POS 门店仅 1 行，未绑定门店独立显示。归属规则：osm_wecom_dept_store_bind 表当前绑定状态（无快照，按查询当下）"
              placement="top"
              effect="dark"
            >
              <i class="el-icon-question tip-icon" />
            </el-tooltip>
            <div class="panel-tools">
              <el-date-picker
                v-model="posFirstShopStoreMonth"
                type="month"
                value-format="yyyy-MM"
                placeholder="选择月份"
                size="mini"
                style="width: 140px"
                :clearable="false"
                @change="loadPosFirstShopStoreFunnel"
              />
              <el-button size="mini" type="primary" plain icon="el-icon-download" :disabled="posFirstShopStoreByPosStore.length === 0" @click="exportPosFirstShopStore">导出 Excel</el-button>
            </div>
          </div>
          <el-alert
            v-if="posFirstShopStoreError"
            :title="'POS 首单门店级别漏斗加载失败：' + posFirstShopStoreError"
            type="error"
            show-icon
            :closable="false"
            style="margin-bottom: 12px"
          />
          <div v-loading="posFirstShopStoreLoading" class="funnel-row">
            <div ref="posFirstShopStoreChart" class="funnel-chart" />
            <el-table :data="posFirstShopStoreFunnelTable" size="mini" border max-height="400" class="funnel-table">
              <el-table-column type="index" label="#" width="50" align="center" />
              <el-table-column prop="store_code" label="POS 编号" width="135" show-overflow-tooltip>
                <template slot-scope="{ row }">
                  <span>{{ row.store_code }}</span>
                  <el-tag v-if="row.bind_status === 'unbound_no_mp_store'" type="warning" size="mini" style="margin-left: 6px">未绑小程序门店</el-tag>
                  <el-tag v-else-if="row.bind_status === 'unbound_no_dept_bind'" type="warning" size="mini" style="margin-left: 6px">未绑企微部门</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="pos_store_name" label="POS 门店名" min-width="180" show-overflow-tooltip />
              <el-table-column label="小程序门店" min-width="220" show-overflow-tooltip>
                <template slot-scope="{ row }">
                  <template v-if="row.bind_status === 'unbound_no_mp_store'">
                    <span class="muted">POS 无 osm_store 映射</span>
                  </template>
                  <template v-else>
                    <el-tooltip v-if="row.mp_store_name_truncated" :content="row.mp_store_name_full" placement="top">
                      <span>{{ row.mp_store_name }}</span>
                    </el-tooltip>
                    <span v-else>{{ row.mp_store_name }}</span>
                    <el-tag v-if="row.mp_store_name_aggregated" size="mini" style="margin-left: 4px">跨店</el-tag>
                  </template>
                </template>
              </el-table-column>
              <el-table-column label="企微部门" min-width="200" show-overflow-tooltip>
                <template slot-scope="{ row }">
                  <template v-if="row.bind_status === 'bound'">
                    <el-tooltip v-if="row.wecom_dept_name_truncated" :content="row.wecom_dept_name_full" placement="top">
                      <span>{{ row.wecom_dept_name }}</span>
                    </el-tooltip>
                    <span v-else>{{ row.wecom_dept_name }}</span>
                    <el-tag v-if="row.wecom_dept_aggregated" size="mini" type="danger" style="margin-left: 4px">跨部门</el-tag>
                    <el-tag v-else-if="row.wecom_dept_bind_source === 'auto'" size="mini" type="success" style="margin-left: 4px">自动绑定</el-tag>
                    <el-tag v-else-if="row.wecom_dept_bind_source === 'manual'" size="mini" type="warning" style="margin-left: 4px">手动绑定</el-tag>
                  </template>
                  <span v-else class="muted">—</span>
                </template>
              </el-table-column>
              <el-table-column label="企微上级部门" min-width="160" show-overflow-tooltip>
                <template slot-scope="{ row }">
                  <span v-if="row.wecom_parent_dept_name">{{ row.wecom_parent_dept_name }}</span>
                  <span v-else class="muted">—</span>
                </template>
              </el-table-column>
              <el-table-column prop="zone_name" label="战区" min-width="100" show-overflow-tooltip>
                <template slot-scope="{ row }"><span v-if="row.zone_name">{{ row.zone_name }}</span><span v-else class="muted">—</span></template>
              </el-table-column>
              <el-table-column prop="region_name" label="大区" min-width="100" show-overflow-tooltip>
                <template slot-scope="{ row }"><span v-if="row.region_name">{{ row.region_name }}</span><span v-else class="muted">—</span></template>
              </el-table-column>
              <el-table-column prop="city_group_name" label="代理商" min-width="140" show-overflow-tooltip
                :render-header="(h, { column }) => tipHeader(h, column, '来自小程序门店组织架构 osm_store.sort_city_group → osm_store_sort.sort_name（业务术语「代理商」）')">
                <template slot-scope="{ row }"><span v-if="row.city_group_name">{{ row.city_group_name }}</span><span v-else class="muted">—</span></template>
              </el-table-column>
              <el-table-column prop="pos_new" label="POS 首单" width="100" align="right" />
              <el-table-column prop="fans_bound" label="已绑小程序" width="110" align="right" />
              <el-table-column prop="wecom_added" label="已加企微" width="100" align="right" />
              <el-table-column prop="fans_rate_pct" label="绑定率%" width="100" align="right" :formatter="formatPct" />
              <el-table-column prop="wecom_rate_pct" label="企微率%" width="100" align="right" :formatter="formatPct" />
            </el-table>
          </div>
        </div>

        <!-- 模块 6: 生日会员漏斗（按等级） -->
        <div class="panel">
          <div class="panel-title">
            <span class="title-icon">🎂</span>当月生日会员漏斗（按等级）
            <el-tooltip content="按月统计：当月生日会员 → 已绑小程序 → 已加企微 的转化漏斗，含会员等级明细" placement="top" effect="dark">
              <i class="el-icon-question tip-icon" />
            </el-tooltip>
            <div class="panel-tools">
              <el-date-picker
                v-model="birthdayMonth"
                type="month"
                value-format="yyyy-MM"
                placeholder="选择月份"
                size="mini"
                style="width: 140px"
                :clearable="false"
                @change="onBirthdayMonthChange"
              />
              <el-button size="mini" type="primary" plain icon="el-icon-download" :disabled="birthdayByLevel.length === 0" @click="exportBirthday">导出 Excel</el-button>
            </div>
          </div>
          <el-alert
            v-if="birthdayError"
            :title="'生日会员漏斗加载失败：' + birthdayError"
            type="error"
            show-icon
            :closable="false"
            style="margin-bottom: 12px"
          />
          <div v-loading="birthdayLoading" class="funnel-row">
            <div ref="birthdayFunnelChart" class="funnel-chart" />
            <el-table :data="birthdayByLevel" size="mini" border max-height="400" class="funnel-table" :default-sort="{ prop: 'birthday', order: 'descending' }">
              <el-table-column prop="level_code" label="等级 Code" width="100" />
              <el-table-column prop="level_name" label="等级名称" min-width="140" show-overflow-tooltip />
              <el-table-column prop="birthday" label="生日人数" width="100" align="right" sortable />
              <el-table-column prop="fans_bound" label="已绑小程序" width="110" align="right" sortable />
              <el-table-column prop="wecom_added" label="已加企微" width="100" align="right" sortable />
              <el-table-column prop="fans_rate_pct" label="绑定率%" width="100" align="right" sortable :formatter="formatPct" />
              <el-table-column prop="wecom_rate_pct" label="企微率%" width="100" align="right" sortable :formatter="formatPct" />
            </el-table>
          </div>
        </div>

        <!-- 模块 6B: 生日会员漏斗（按门店） -->
        <div class="panel">
          <div class="panel-title">
            <span class="title-icon">🏪</span>当月生日会员漏斗（按门店）
            <el-tooltip content="按月统计：每个门店下各等级生日会员 → 已绑小程序 → 已加企微 的分布" placement="top" effect="dark">
              <i class="el-icon-question tip-icon" />
            </el-tooltip>
            <div class="panel-tools">
              <el-select
                v-model="birthdayStoreLevelFilter"
                multiple
                collapse-tags
                filterable
                size="mini"
                placeholder="会员等级（多选，清空=全合计）"
                style="width: 240px; margin-right: 8px;"
                @change="onBirthdayStoreLevelChange"
              >
                <el-option
                  v-for="opt in levelOptions"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
              <el-button size="mini" type="primary" plain icon="el-icon-download" :disabled="birthdayStoreData.length === 0" @click="exportBirthdayByStore">导出 Excel</el-button>
            </div>
          </div>
          <el-alert
            v-if="birthdayStoreError"
            :title="'按门店漏斗加载失败：' + birthdayStoreError"
            type="error"
            show-icon
            :closable="false"
            style="margin-bottom: 12px"
          />
          <div v-loading="birthdayStoreLoading">
            <el-table :data="birthdayStoreDataDisplay" size="mini" border max-height="500" style="width: 100%" :default-sort="{ prop: 'total_birthday', order: 'descending' }">
              <el-table-column type="expand">
                <template slot-scope="scope">
                  <el-table :data="(birthdayStoreLevelFilter && birthdayStoreLevelFilter.length) ? (scope.row.by_level_filtered || []) : (scope.row.by_level || [])" size="mini" border :show-header="true" style="margin: 4px 32px">
                    <el-table-column prop="level_code" label="等级Code" width="100" />
                    <el-table-column prop="level_name" label="等级名称" min-width="120" show-overflow-tooltip />
                    <el-table-column prop="birthday" label="生日人数" width="90" align="right" sortable />
                    <el-table-column prop="fans_bound" label="已绑小程序" width="100" align="right" sortable />
                    <el-table-column prop="wecom_added" label="已加企微" width="90" align="right" sortable />
                    <el-table-column prop="fans_rate_pct" label="绑定率%" width="85" align="right" :formatter="formatPct" />
                    <el-table-column prop="wecom_rate_pct" label="企微率%" width="85" align="right" :formatter="formatPct" />
                  </el-table>
                </template>
              </el-table-column>
              <el-table-column prop="store_code" label="门店编码" width="110" fixed="left" show-overflow-tooltip />
              <el-table-column prop="store_name" label="门店名称" min-width="180" fixed="left" show-overflow-tooltip />
              <el-table-column
                label="企微部门"
                min-width="140"
                show-overflow-tooltip
                :render-header="(h, { column }) => tipHeader(h, column, '来源：企微部门绑定页（顶部菜单 → 企业微信 → 部门管理）。空表示该门店没有任何企微部门绑定，可在该页面手动绑定。本月数据漏斗与该绑定无直接关联，仅供参考。')"
              >
                <template slot-scope="{ row }">
                  <el-tag v-if="row.wecom_dept_name" size="mini" type="success">{{ row.wecom_dept_name }}</el-tag>
                  <el-tag v-else size="mini" type="warning">未关联企微部门</el-tag>
                </template>
              </el-table-column>
              <el-table-column
                label="企微上级部门"
                min-width="130"
                show-overflow-tooltip
                :render-header="(h, { column }) => tipHeader(h, column, '企微部门的 parentid 自连接而来。根部门或部门未绑定时显示「-」')"
              >
                <template slot-scope="{ row }">
                  <span v-if="row.wecom_parent_dept_name">{{ row.wecom_parent_dept_name }}</span>
                  <span v-else style="color: #c0c4cc;">-</span>
                </template>
              </el-table-column>
              <el-table-column prop="zone_name" label="战区" width="90" show-overflow-tooltip />
              <el-table-column prop="region_name" label="大区" width="90" show-overflow-tooltip />
              <el-table-column
                prop="city_group_name"
                label="代理商"
                min-width="140"
                show-overflow-tooltip
                :render-header="(h, { column }) => tipHeader(h, column, '来自小程序门店组织架构 osm_store.sort_city_group → osm_store_sort.sort_name（业务术语「代理商」）')"
              />
              <el-table-column v-if="!birthdayStoreLevelFilter || !birthdayStoreLevelFilter.length" prop="total_birthday" label="生日人数" width="90" align="right" sortable />
              <el-table-column v-if="!birthdayStoreLevelFilter || !birthdayStoreLevelFilter.length" prop="total_fans_bound" label="已绑小程序" width="100" align="right" sortable />
              <el-table-column v-if="!birthdayStoreLevelFilter || !birthdayStoreLevelFilter.length" prop="total_wecom_added" label="已加企微" width="90" align="right" sortable />
              <el-table-column v-if="birthdayStoreLevelFilter && birthdayStoreLevelFilter.length" prop="level_birthday" label="生日人数" width="90" align="right" sortable />
              <el-table-column v-if="birthdayStoreLevelFilter && birthdayStoreLevelFilter.length" prop="level_fans_bound" label="已绑小程序" width="100" align="right" sortable />
              <el-table-column v-if="birthdayStoreLevelFilter && birthdayStoreLevelFilter.length" prop="level_wecom_added" label="已加企微" width="90" align="right" sortable />
              <el-table-column v-if="birthdayStoreLevelFilter && birthdayStoreLevelFilter.length" prop="level_fans_rate_pct" label="绑率" width="85" align="right" sortable :formatter="formatPct" />
              <el-table-column v-if="birthdayStoreLevelFilter && birthdayStoreLevelFilter.length" prop="level_wecom_rate_pct" label="企微率" width="90" align="right" sortable :formatter="formatPct" />
            </el-table>
          </div>
        </div>

      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import echarts from 'echarts'
import { exportToXlsx } from '@/utils/xlsx-export'

export default {
  name: 'WecomReport',
  data() {
    return {
      // 健康度仪表盘
      dashCards: [
        { key: 'active', label: '活跃导购率', value: '-', color: '#409eff', tip: '近7天有新增客户的成员 / 已激活成员总数', extra: '' },
        { key: 'growth', label: '客户增长', value: '-', color: '#67c23a', tip: '本周新增客户数，环比=（本周-上周）/上周', trend: undefined, extra: '' },
        { key: 'tag', label: '标签覆盖率', value: '-', color: '#e6a23c', tip: '已打标客户数 / 外部联系人总数，衡量精细化运营程度' },
        { key: 'penetration', label: '私域渗透率', value: '-', color: '#f56c6c', tip: '同时在小程序的企微客户数 / 企微客户总数，衡量跨端沉淀效果', extra: '' }
      ],
      // 客户来源
      sourceLoading: false,
      sourceChart: null,
      // 增长趋势
      trendDays: 30,
      trendLoading: false,
      trendChart: null,
      // 部门排行
      deptLoading: false,
      deptList: [],
      deptFiltered: [],
      deptSearch: '',
      deptPage: 1,
      deptPageSize: 10,
      // 小程序门店排行（osm_store 维度，与企微部门维度独立）
      storeLoading: false,
      storeList: [],
      storeFiltered: [],
      storeSearch: '',
      storePage: 1,
      storePageSize: 10,
      // 导购排行
      rankingLoading: false,
      rankingList: [],
      rankingFiltered: [],
      rankSearch: '',
      rankDeptFilter: '',
      rankOnlyInactive: false,
      rankPage: 1,
      rankPageSize: 20,
      deptOptions: [],
      totalCustomers: 0,

      // 模块 5: POS 入会漏斗
      posFunnelLoading: false,
      posFunnelMonth: '',
      posFunnelOverall: [],
      posFunnelByStore: [],
      posFunnelChart: null,
      posFunnelError: '',
      // 模块 5B: POS 首单漏斗（与入会漏斗镜像，scope = first_shop_time 落当月）
      posFirstShopLoading: false,
      posFirstShopMonth: '',
      posFirstShopOverall: [],
      posFirstShopByStore: [],
      posFirstShopChart: null,
      posFirstShopError: '',
      // ISSUE-168: 模块 5B2 当月 POS 首单门店级别漏斗（独立于 5B，命名前缀 posFirstShopStore* 物理隔离）
      // 业务链路：POS 门店 → 小程序门店 → 企微部门绑定（osm_wecom_dept_store_bind 唯一归属），同 POS 门店 1 行
      // refs ISSUE-168
      posFirstShopStoreLoading: false,
      posFirstShopStoreMonth: '',
      posFirstShopStoreOverall: [],
      posFirstShopStoreByPosStore: [],
      posFirstShopStoreChart: null,
      posFirstShopStoreError: '',
      // ISSUE-164 round9 2026-05-15: 双视角 tab 切换 —— 默认「第一跟进人视角」（绕开门店映射），可切换「运维视角」（含完整门店映射链）
      // 业务决策：刷新页面不记忆用户上次选择（不写 localStorage），每次加载默认 follow
      // 数据共用：byStore 接口数据不变，仅前端按 mode 切换 columns 子集 + 导出 sheet 列结构
      // refs ISSUE-164
      funnelViewMode: 'follow',
      // 模块 6: 生日会员漏斗
      birthdayLoading: false,
      birthdayMonth: '',
      birthdayOverall: [],
      birthdayByLevel: [],
      birthdayFunnelChart: null,
      birthdayError: '',
      // 模块 6B: 生日会员漏斗（按门店）
      birthdayStoreLoading: false,
      birthdayStoreData: [],
      birthdayStoreError: '',
      // ISSUE-146: 按门店漏斗的会员等级前端筛选（多选，默认金珍珠+黑珍珠；清空数组=全合计基线）
      // levelOptions 改为 computed，从 birthdayStoreData 派生（接口 levelOptions value=中文名，与 by_level.level_code='CT0003' 不对齐）
      birthdayStoreLevelFilter: ['CT0003', 'CT1026'],

      // ISSUE-117: 全局门店筛选器（仅作用于 3 个漏斗面板）
      // 清单从漏斗 by_store 派生（A1 策略），不调全量 osm_store；
      // 仅在 globalStoreCode 为空数组（全公司视图）下采集，否则数据已被过滤会丢清单
      // 多选模式：CSV/array 多值传后端（join(',')）；后端兼容 0/1/N 三种语义
      globalStoreCode: [],
      storeOptionsAll: [],

      // ISSUE-117 阶段 5: 双 Tab 拆分 + Tab 2 漏斗懒加载
      // activeTab: 默认进入"整体概览"
      // funnelTabLoaded: Tab 2 首次进入时才发漏斗 API；切换 tab 不重复请求
      activeTab: 'overview',
      funnelTabLoaded: false,

      // ISSUE-143 V2: 部门-门店客户运营漏斗（FULL OUTER）
      funnelMergedLoading: false,
      funnelMergedSummary: {},
      funnelMergedList: [],
      funnelMergedShowNoTouch: false,
      rowKindMap: {
        matched_both: { text: '已双向匹配', type: 'success' },
        wecom_only: { text: '仅企微部门（小程序未关联）', type: 'warning' },
        store_only_with_touch: { text: '仅小程序门店（有企微触达）', type: 'danger' },
        store_only_no_touch: { text: '仅小程序门店（无企微触达）', type: 'info' }
      },
      rowKindOrder: {
        matched_both: 1,
        wecom_only: 2,
        store_only_with_touch: 3,
        store_only_no_touch: 4
      },

      // ISSUE-144 V2: cache UX —— 各 tab 的刷新提示与按钮 loading 态
      overviewRefreshHint: '',
      funnelRefreshHint: '',
      overviewRefreshing: false,
      funnelRefreshing: false
    }
  },
  computed: {
    deptPaged() {
      const start = (this.deptPage - 1) * this.deptPageSize
      return this.deptFiltered.slice(start, start + this.deptPageSize)
    },
    storePaged() {
      const start = (this.storePage - 1) * this.storePageSize
      return this.storeFiltered.slice(start, start + this.storePageSize)
    },
    rankingPaged() {
      const start = (this.rankPage - 1) * this.rankPageSize
      return this.rankingFiltered.slice(start, start + this.rankPageSize)
    },
    /**
     * ISSUE-117 多选门店展示文案
     * 0 家 → ''；1-3 家 → 全部用「、」连接；4+ 家 → 前 2 家 + "等 N 家" 折叠
     * 注：与 el-select collapse-tags（下拉内折叠）独立，这是 el-tag 旁的语义化展示
     */
    currentStoreNames() {
      if (!this.globalStoreCode || this.globalStoreCode.length === 0) return ''
      const names = this.globalStoreCode.map(code => {
        const m = this.storeOptionsAll.find(s => s.code === code)
        return m ? m.name : code
      })
      if (names.length <= 3) return names.join('、')
      return `${names.slice(0, 2).join('、')} 等 ${names.length} 家`
    },
    // ISSUE-143 V2: 部门-门店漏斗派生数据
    funnelMergedDisplay() {
      const list = this.funnelMergedShowNoTouch
        ? this.funnelMergedList
        : this.funnelMergedList.filter(r => r.row_kind !== 'store_only_no_touch')
      return list
    },
    globalFunnelExternal() {
      const g = (this.funnelMergedSummary && this.funnelMergedSummary.global_funnel) || {}
      return Number(g.external_contacts || 0)
    },
    globalFunnelMini() {
      const g = (this.funnelMergedSummary && this.funnelMergedSummary.global_funnel) || {}
      return Number(g.mini_linked || 0)
    },
    globalFunnelMiniRate() {
      const g = (this.funnelMergedSummary && this.funnelMergedSummary.global_funnel) || {}
      return Number(g.mini_rate || 0)
    },
    globalFunnelPos() {
      const g = (this.funnelMergedSummary && this.funnelMergedSummary.global_funnel) || {}
      return Number(g.pos_linked || 0)
    },
    globalFunnelPosRate() {
      const g = (this.funnelMergedSummary && this.funnelMergedSummary.global_funnel) || {}
      return Number(g.pos_rate || 0)
    },
    // ISSUE-164 round11 2026-05-15: 第一跟进人视角表格数据（门店主导 + 合并单元格新方案）
    // - follow 模式：flatMap 拆行（每店 N 个 dept → N 行），并按 (store_code asc, dept asc) 排序；
    //               同 store 多 dept 的拆分行：fans_bound/wecom_added 仍按 dept 子集替换，
    //               但 fans_rate_pct / wecom_rate_pct 不再算 dept 子集比率，统一填 "—" 占位
    //               (运维视角同公式比率仅在单 dept 行保留 round1-8 原值)；
    //               门店编码/门店名称/POS首单 三列在表格层用 :span-method 做 rowspan 合并
    // - ops 模式：保持原数组（每店 1 行，dept GROUP_CONCAT 字符串），不动 round1-9 行为
    // - 数据共用：完全基于现有 byStore 接口数据，不重新调接口
    // refs ISSUE-164
    posFirstShopByStoreView() {
      if (this.funnelViewMode !== 'follow') {
        // ISSUE-164 round11.1 hotfix (2026-05-15): el-table :default-sort + 自定义 :span-method 冲突，
        // 改由 computed 按 mode 排序，去掉 default-sort + 列 sortable，让数据顺序 = 显示顺序，
        // 确保合并单元格 rowIndex 对应正确的 store_code（参考截图：202474 行未合并 bug）
        // ops 模式：保持 round1-8 的 pos_new desc 排序行为（迁移自表格 default-sort）
        // refs ISSUE-164
        const opsRows = [...(this.posFirstShopByStore || [])]
        opsRows.sort((a, b) => Number(b.pos_new || 0) - Number(a.pos_new || 0))
        return opsRows
      }
      const expanded = (this.posFirstShopByStore || []).flatMap(r => {
        const arr = (r.first_follow_user_dept || '').toString().split('、').filter(Boolean)
        const fbBreakdown = (r.fans_bound_by_dept && typeof r.fans_bound_by_dept === 'object') ? r.fans_bound_by_dept : {}
        const waBreakdown = (r.wecom_added_by_dept && typeof r.wecom_added_by_dept === 'object') ? r.wecom_added_by_dept : {}
        const parentMap = (r.first_follow_user_dept_parent_map && typeof r.first_follow_user_dept_parent_map === 'object') ? r.first_follow_user_dept_parent_map : {}
        if (arr.length === 0) {
          // 无跟进人部门门店保留 1 行（不丢门店）；指标列保留门店总值
          return [{ ...r, first_follow_user_dept: '', first_follow_user_dept_parent: '' }]
        }
        // round11: 单 dept 行（不拆分）保留原 fans_rate_pct / wecom_rate_pct；多 dept 行填 "—"
        const isMultiDept = arr.length > 1
        return arr.map(dept => {
          const fbDept = Number(fbBreakdown[dept]) || 0
          const waDept = Number(waBreakdown[dept]) || 0
          return {
            ...r,
            first_follow_user_dept: dept,
            first_follow_user_dept_parent: (parentMap[dept] || '').toString().trim(),
            fans_bound: fbDept,
            wecom_added: waDept,
            fans_rate_pct: isMultiDept ? '—' : r.fans_rate_pct,
            wecom_rate_pct: isMultiDept ? '—' : r.wecom_rate_pct
          }
        })
      })
      // ISSUE-164 round11.2 (2026-05-15): 按 POS 首单降序排序，同 store 多 dept 行保持相邻确保合并单元格生效
      // 三级 key：pos_new desc → store_code asc（防同 pos_new 跨 store 交错）→ dept asc（同 store 内稳定）
      // refs ISSUE-164
      expanded.sort((a, b) => {
        const cmpPos = Number(b.pos_new || 0) - Number(a.pos_new || 0)
        if (cmpPos !== 0) return cmpPos
        const cmpStore = String(a.store_code || '').localeCompare(String(b.store_code || ''))
        if (cmpStore !== 0) return cmpStore
        return (a.first_follow_user_dept || '').localeCompare(b.first_follow_user_dept || '')
      })
      return expanded
    },
    // ISSUE-168: 表格数据派生 —— 仅做防御性 array fallback，不做 flatMap 拆行（spec v3 §V3.3 单 POS 门店 1 行）refs ISSUE-168
    posFirstShopStoreFunnelTable() {
      return Array.isArray(this.posFirstShopStoreByPosStore) ? this.posFirstShopStoreByPosStore : []
    },
    // ISSUE-146: 按门店漏斗的等级筛选派生数据（多选 → 命中等级求和；比率用分母合计后再算，避免简单平均误差）
    birthdayStoreDataDisplay() {
      const sel = this.birthdayStoreLevelFilter || []
      if (!sel.length) return this.birthdayStoreData // 清空数组=不过滤，显示原合计基线
      return (this.birthdayStoreData || []).map(store => {
        const matched = (store.by_level || []).filter(l => sel.includes(l.level_code))
        const sumBirthday = matched.reduce((a, l) => a + (Number(l.birthday) || 0), 0)
        const sumFans = matched.reduce((a, l) => a + (Number(l.fans_bound) || 0), 0)
        const sumWecom = matched.reduce((a, l) => a + (Number(l.wecom_added) || 0), 0)
        return {
          ...store,
          level_birthday: sumBirthday,
          level_fans_bound: sumFans,
          level_wecom_added: sumWecom,
          // 比率：分母合计后再算（不简单平均；分母 0 时返回 0）
          level_fans_rate_pct: sumBirthday > 0 ? +(sumFans * 100 / sumBirthday).toFixed(2) : 0,
          level_wecom_rate_pct: sumBirthday > 0 ? +(sumWecom * 100 / sumBirthday).toFixed(2) : 0,
          // expand 嵌套表用：仅展示选中等级
          by_level_filtered: matched
        }
      })
    },
    // ISSUE-146: levelOptions 从 by_level 自身派生
    // 不调 mrzzapi.bingkunCommon.levelOptions（接口 value=中文名 ≠ 这里需要的 level_code）
    // birthdayStoreData 加载完后 Vue 自动重算，下拉 v-model 'CT0003' 即可命中并展示中文 label
    levelOptions() {
      const seen = new Map()
      for (const store of (this.birthdayStoreData || [])) {
        for (const lv of (store.by_level || [])) {
          const code = lv && lv.level_code
          if (code && !seen.has(code)) {
            seen.set(code, { value: code, label: lv.level_name || code })
          }
        }
      }
      return Array.from(seen.values())
    }
  },
  mounted() {
    // 默认月份 = 当前月（YYYY-MM）—— 即使 Tab 2 未首次进入也要预设，否则首次切到 Tab 2 时月份选择器是空
    this.posFunnelMonth = this.getCurrentMonth()
    this.posFirstShopMonth = this.getCurrentMonth()
    this.posFirstShopStoreMonth = this.getCurrentMonth() // ISSUE-168: 5B2 默认月份 refs ISSUE-168
    this.birthdayMonth = this.getCurrentMonth()
    // 首屏只发 Tab 1 的 5 个面板请求；Tab 2 漏斗由 onTabChange 懒加载
    this.fetchAll()
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    if (this.trendChart) this.trendChart.dispose()
    if (this.sourceChart) this.sourceChart.dispose()
    if (this.posFunnelChart) this.posFunnelChart.dispose()
    if (this.posFirstShopChart) this.posFirstShopChart.dispose()
    if (this.posFirstShopStoreChart) this.posFirstShopStoreChart.dispose() // ISSUE-168 refs ISSUE-168
    if (this.birthdayFunnelChart) this.birthdayFunnelChart.dispose()
    window.removeEventListener('resize', this.handleResize)
  },
  methods: {
    fetchAll() {
      // ISSUE-144 V2: 走 refreshOverviewTab(false) 路径以同时填充 overviewRefreshHint
      // 不带 force，初次进页面走 cache（hit < 200ms 是好事）
      this.refreshOverviewTab(false)
    },

    // P0: 健康度
    fetchDashboard(force = false) {
      return mrzzapi._z.wecom.getReportDashboard({ force: force ? 1 : 0 }).then(res => {
        if (res.code === 200) {
          const d = res.data
          this.dashCards[0].value = d.active_rate + '%'
          this.dashCards[0].extra = d.active_users_7d + ' / ' + d.total_users + ' 人'
          this.dashCards[1].value = '+' + d.new_this_week
          this.dashCards[1].trend = d.growth_rate
          this.dashCards[1].extra = '上周 ' + d.new_last_week
          this.dashCards[2].value = d.tag_coverage + '%'
          this.dashCards[2].extra = d.tagged_contacts + ' / ' + d.total_contacts
          this.dashCards[3].value = d.penetration_rate + '%'
          this.dashCards[3].extra = d.mini_overlap + ' / ' + d.total_contacts
          this.totalCustomers = d.total_contacts || 0
        }
        return res && res.data
      })
    },

    // P1: 客户来源
    fetchSource(force = false) {
      this.sourceLoading = true
      return mrzzapi._z.wecom.getAddWayStats({ force: force ? 1 : 0 }).then(res => {
        this.sourceLoading = false
        if (res.code === 200) {
          this.renderSourceChart(res.data.list || [])
        }
        return res && res.data
      }).catch(e => { this.sourceLoading = false; throw e })
    },
    renderSourceChart(list) {
      if (!this.$refs.sourceChart) return
      if (!this.sourceChart) {
        this.sourceChart = echarts.init(this.$refs.sourceChart)
      }
      const data = list.map(item => ({ name: item.label, value: item.count }))
      this.sourceChart.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        legend: { orient: 'vertical', right: 10, top: 'center', textStyle: { fontSize: 12 }},
        series: [{
          type: 'pie',
          radius: ['40%', '70%'],
          center: ['35%', '50%'],
          avoidLabelOverlap: true,
          label: { show: false },
          emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' }},
          data: data
        }]
      })
    },

    // 增长趋势
    fetchTrend(force = false) {
      this.trendLoading = true
      return mrzzapi._z.wecom.getUserGrowthTrend({ days: this.trendDays, force: force ? 1 : 0 }).then(res => {
        this.trendLoading = false
        if (res.code === 200) this.renderTrendChart(res.data)
        return res && res.data
      }).catch(e => { this.trendLoading = false; throw e })
    },
    renderTrendChart(data) {
      if (!this.$refs.trendChart) return
      if (!this.trendChart) this.trendChart = echarts.init(this.$refs.trendChart)
      this.trendChart.setOption({
        tooltip: { trigger: 'axis' },
        legend: { data: ['企微客户', '小程序'], top: 0 },
        grid: { top: 30, left: 50, right: 20, bottom: 30 },
        xAxis: { type: 'category', data: data.dates || [], axisLabel: { formatter: v => v.substring(5) }},
        yAxis: { type: 'value', minInterval: 1 },
        series: [
          { name: '企微客户', type: 'line', data: data.wecom || [], smooth: true, itemStyle: { color: '#409eff' }, areaStyle: { color: 'rgba(64,158,255,0.1)' }},
          { name: '小程序', type: 'line', data: data.mini || [], smooth: true, itemStyle: { color: '#67c23a' }, areaStyle: { color: 'rgba(103,194,58,0.1)' }}
        ]
      })
    },

    // P0: 部门排行
    fetchDept(force = false) {
      this.deptLoading = true
      return mrzzapi._z.wecom.getDepartmentRanking({ force: force ? 1 : 0 }).then(res => {
        this.deptLoading = false
        if (res.code === 200) {
          this.deptList = res.data.list || []
          this.deptFiltered = this.deptList
        }
        return res && res.data
      }).catch(e => { this.deptLoading = false; throw e })
    },
    applyDeptFilter() {
      const kw = (this.deptSearch || '').trim().toLowerCase()
      this.deptFiltered = kw ? this.deptList.filter(d => d.dept_name && d.dept_name.toLowerCase().indexOf(kw) !== -1) : this.deptList
      this.deptPage = 1
    },
    exportDeptRanking() {
      if (!this.deptFiltered.length) {
        this.$message.warning('暂无数据可导出')
        return
      }
      const sorted = this.deptFiltered.slice().sort((a, b) => Number(b.customer_count || 0) - Number(a.customer_count || 0))
      const rows = sorted.map(r => ({
        dept_name: r.dept_name || '',
        user_count: Number(r.user_count || 0),
        customer_count: Number(r.customer_count || 0),
        avg_customers: Number(r.avg_customers || 0),
        month_new: Number(r.month_new || 0),
        tag_coverage_pct: Number(r.tag_coverage || 0).toFixed(2)
      }))
      const ts = new Date()
      const stamp = `${ts.getFullYear()}${String(ts.getMonth() + 1).padStart(2, '0')}${String(ts.getDate()).padStart(2, '0')}`
      exportToXlsx(`企微部门成员排行_${stamp}.xlsx`, [
        {
          name: '企微部门成员排行',
          data: rows,
          columns: [
            { key: 'dept_name', title: '部门' },
            { key: 'user_count', title: '成员数' },
            { key: 'customer_count', title: '客户总数' },
            { key: 'avg_customers', title: '人均客户' },
            { key: 'month_new', title: '本月新增' },
            { key: 'tag_coverage_pct', title: '标签覆盖%' }
          ]
        }
      ])
      this.$message.success(`导出完成，共 ${rows.length} 个部门`)
    },

    // 小程序门店运营排行（osm_store 维度，与企微部门维度独立）
    fetchStore(force = false) {
      this.storeLoading = true
      return mrzzapi._z.wecom.getMiniStoreRanking({ force: force ? 1 : 0 }).then(res => {
        this.storeLoading = false
        if (res.code === 200) {
          this.storeList = res.data.list || []
          this.storeFiltered = this.storeList
        }
        return res && res.data
      }).catch(e => { this.storeLoading = false; throw e })
    },
    applyStoreFilter() {
      const kw = (this.storeSearch || '').trim().toLowerCase()
      if (!kw) {
        this.storeFiltered = this.storeList
      } else {
        this.storeFiltered = this.storeList.filter(s => {
          const fields = [s.store_name, s.counter_code, s.sell_group_name, s.region_name, s.city_group_name]
          return fields.some(v => v && String(v).toLowerCase().indexOf(kw) !== -1)
        })
      }
      this.storePage = 1
    },
    exportStoreRanking() {
      if (!this.storeFiltered.length) {
        this.$message.warning('暂无数据可导出')
        return
      }
      // 导出排序：战区 → 大区 → 代理商 → 部门跟进客户数 desc
      const sorted = this.storeFiltered.slice().sort((a, b) => {
        const cmp = (x, y) => String(x || '').localeCompare(String(y || ''), 'zh-Hans-CN')
        return cmp(a.sell_group_name, b.sell_group_name)
          || cmp(a.region_name, b.region_name)
          || cmp(a.city_group_name, b.city_group_name)
          || (Number(b.wecom_customer_count || 0) - Number(a.wecom_customer_count || 0))
      })
      const dash = v => v && String(v).trim() !== '' ? v : '/'
      const statusText = s => s === '1' ? '营业' : (s === '0' ? '停用' : '未知')
      const rows = sorted.map(r => ({
        sell_group_name: dash(r.sell_group_name),
        region_name: dash(r.region_name),
        city_group_name: dash(r.city_group_name),
        store_name: r.store_name || '',
        store_status_text: statusText(r.store_status),
        counter_code: dash(r.counter_code),
        wecom_dept_name: dash(r.wecom_dept_name),
        wecom_parent_dept_name: dash(r.wecom_parent_dept_name),
        wecom_customer_count: Number(r.wecom_customer_count || 0),
        wecom_mini_linked: Number(r.wecom_mini_linked || 0),
        wecom_pos_member: Number(r.wecom_pos_member || 0),
        wecom_month_new: Number(r.wecom_month_new || 0),
        wecom_tag_coverage_pct: Number(r.wecom_tag_coverage || 0).toFixed(2)
      }))
      const ts = new Date()
      const stamp = `${ts.getFullYear()}${String(ts.getMonth() + 1).padStart(2, '0')}${String(ts.getDate()).padStart(2, '0')}`
      exportToXlsx(`门店企微客户运营排行_${stamp}.xlsx`, [
        {
          name: '门店企微客户运营排行',
          data: rows,
          columns: [
            { key: 'sell_group_name', title: '战区' },
            { key: 'region_name', title: '大区' },
            { key: 'city_group_name', title: '代理商' },
            { key: 'store_name', title: '门店' },
            { key: 'store_status_text', title: '状态' },
            { key: 'counter_code', title: 'POS编码' },
            { key: 'wecom_dept_name', title: '企微部门' },
            { key: 'wecom_parent_dept_name', title: '企微上级部门' },
            { key: 'wecom_customer_count', title: '部门跟进客户数' },
            { key: 'wecom_mini_linked', title: '已绑小程序' },
            { key: 'wecom_pos_member', title: 'POS会员数' },
            { key: 'wecom_month_new', title: '本月新增' },
            { key: 'wecom_tag_coverage_pct', title: '标签覆盖%' }
          ]
        }
      ])
      this.$message.success(`导出完成，共 ${rows.length} 家门店`)
    },
    formatDimDash(row, column, cellValue) {
      // 战区/大区/代理商缺失时显示 "/"
      return (cellValue === null || cellValue === undefined || cellValue === '') ? '/' : cellValue
    },
    drillDeptToRank(deptName) {
      this.rankDeptFilter = deptName
      this.applyRankFilter()
      this.$nextTick(() => {
        const el = document.querySelector('.panel:last-child')
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      })
    },

    // P0: 导购排行
    fetchRanking(force = false) {
      this.rankingLoading = true
      return mrzzapi._z.wecom.getUserCustomerRanking({ force: force ? 1 : 0 }).then(res => {
        this.rankingLoading = false
        if (res.code === 200) {
          this.rankingList = res.data.list || []
          this.rankingFiltered = this.rankingList
          if (res.data.total_customers) this.totalCustomers = res.data.total_customers
          // 提取门店选项
          const depts = new Set()
          this.rankingList.forEach(r => { if (r.department_name) r.department_name.split(' / ').forEach(d => depts.add(d)) })
          this.deptOptions = [...depts].sort((a, b) => a.localeCompare(b, 'zh'))
        }
        return res && res.data
      }).catch(e => { this.rankingLoading = false; throw e })
    },
    applyRankFilter() {
      let list = this.rankingList
      const kw = (this.rankSearch || '').trim().toLowerCase()
      if (kw) {
        list = list.filter(r => (r.name && r.name.toLowerCase().indexOf(kw) !== -1) || (r.mobile && r.mobile.indexOf(kw) !== -1))
      }
      if (this.rankDeptFilter) {
        list = list.filter(r => r.department_name && r.department_name.indexOf(this.rankDeptFilter) !== -1)
      }
      if (this.rankOnlyInactive) {
        list = list.filter(r => (r.week_new || 0) === 0)
      }
      this.rankingFiltered = list
      this.rankPage = 1
    },

    // 工具
    tipHeader(h, column, tip) {
      return h('span', [
        column.label + ' ',
        h('el-tooltip', { props: { content: tip, placement: 'top', effect: 'dark' }}, [
          h('i', { class: 'el-icon-question', style: 'color: #909399; cursor: help' })
        ])
      ])
    },
    drillToExternal(row) {
      this.$router.push({ path: '/wecom/external/index', query: { userid: row.userid }})
    },

    // ====== 模块 5/6 共用工具 ======
    getCurrentMonth() {
      const d = new Date()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      return `${d.getFullYear()}-${m}`
    },
    formatPct(row, column, cellValue) {
      if (cellValue === null || cellValue === undefined || cellValue === '') return '-'
      // ISSUE-164 round11 2026-05-15: 拆分行 rate 占位 "—"（非数值字符串原样返回，不拼 %）
      // refs ISSUE-164
      if (typeof cellValue === 'string' && isNaN(Number(cellValue))) return cellValue
      return cellValue + '%'
    },
    // ISSUE-164 round11 2026-05-15: 跟进人视角下「门店编码 / 门店名称 / POS 首单」三列同 store 多行 rowspan 合并
    // 仅 funnelViewMode='follow' 生效；ops 视角与运维视角的其他列不动
    // 数据来源 posFirstShopByStoreView 已按 (store_code, dept) 升序排序，同 store 行必相邻
    // refs ISSUE-164
    followViewSpanMethod({ row, column, rowIndex, columnIndex }) {
      if (this.funnelViewMode !== 'follow') return { rowspan: 1, colspan: 1 }
      const targetProps = ['store_code', 'store_name', 'pos_new']
      if (!column || !targetProps.includes(column.property)) return { rowspan: 1, colspan: 1 }
      const rows = this.posFirstShopByStoreView || []
      if (!rows.length) return { rowspan: 1, colspan: 1 }
      const curCode = rows[rowIndex] && rows[rowIndex].store_code
      const prevCode = rowIndex > 0 ? (rows[rowIndex - 1] && rows[rowIndex - 1].store_code) : null
      if (rowIndex > 0 && curCode === prevCode) {
        // 不是该 store 的第一行 → 隐藏（colspan=0 让该单元格被上方合并）
        return { rowspan: 0, colspan: 0 }
      }
      // 该 store 第一行 → rowspan = 同 store 连续行数
      let span = 1
      for (let i = rowIndex + 1; i < rows.length; i++) {
        if (rows[i] && rows[i].store_code === curCode) span++
        else break
      }
      return { rowspan: span, colspan: 1 }
    },
    // ISSUE-164 round9 2026-05-15: 第一跟进人企微部门-上级 多 dept 拼接显示
    // 后端返回 first_follow_user_dept_parent_map = {dept: parent_name} 字典
    // 按表格 first_follow_user_dept (GROUP_CONCAT) 顺序取对应 parent，「、」分隔；空 dept 显示 '-'
    // refs ISSUE-164
    formatFirstFollowDeptParent(row) {
      const m = (row && row.first_follow_user_dept_parent_map && typeof row.first_follow_user_dept_parent_map === 'object') ? row.first_follow_user_dept_parent_map : {}
      const depts = (row && row.first_follow_user_dept ? String(row.first_follow_user_dept) : '').split('、').filter(Boolean)
      if (!depts.length) return '-'
      const parents = depts.map(d => (m[d] || '').toString().trim()).filter(Boolean)
      // 去重并保留首次出现顺序
      const seen = new Set()
      const dedup = []
      for (const p of parents) {
        if (!seen.has(p)) { seen.add(p); dedup.push(p) }
      }
      return dedup.length ? dedup.join('、') : '-'
    },
    handleResize() {
      if (this.posFunnelChart) this.posFunnelChart.resize()
      if (this.posFirstShopChart) this.posFirstShopChart.resize()
      if (this.birthdayFunnelChart) this.birthdayFunnelChart.resize()
      if (this.trendChart) this.trendChart.resize()
      if (this.sourceChart) this.sourceChart.resize()
    },
    /**
     * 渲染漏斗图（两个模块共用）
     * funnelData: [{ stage, count, rate_to_top }]
     *
     * ISSUE-117 (commit fix): 强制 notMerge=true 替换数据，否则 echarts merge 模式
     * 下 funnel series.data 按 name 做 diff 合并，会导致门店切换后 chart 不刷新
     * （旧 stage 节点残留 / visual transition 失效）。setOption(opt, true) 是 echarts
     * 数据替换的最稳模式，无副作用。+ resize() 防容器宽高变化时未重排（多选 tag 撑高/
     * tab v-show 切换）。
     */
    renderFunnelChart(refName, instanceKey, funnelData) {
      this.$nextTick(() => {
        const dom = this.$refs[refName]
        if (!dom) return
        let chart = this[instanceKey]
        if (!chart) {
          chart = echarts.init(dom)
          this[instanceKey] = chart
        }
        const data = (funnelData || []).map(item => ({
          name: item.stage,
          value: item.count
        }))
        const option = {
          tooltip: {
            trigger: 'item',
            formatter: params => {
              const item = (funnelData || []).find(f => f.stage === params.name) || {}
              return `${params.name}<br/>人数: ${params.value}<br/>占顶层: ${item.rate_to_top != null ? item.rate_to_top + '%' : '-'}`
            }
          },
          color: ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C'],
          series: [{
            name: '漏斗',
            type: 'funnel',
            left: '8%',
            top: 16,
            bottom: 16,
            width: '84%',
            min: 0,
            minSize: '25%', // 保证小段（如 0.1% 转化）也至少 25% 高度可读
            sort: 'descending',
            gap: 4,
            label: {
              show: true,
              position: 'inside',
              fontSize: 13,
              fontWeight: 600,
              formatter: '{b}: {c}'
            },
            labelLine: { show: false },
            itemStyle: { borderColor: '#fff', borderWidth: 2 },
            emphasis: { label: { fontSize: 15 }},
            data
          }]
        }
        chart.setOption(option, true) // notMerge=true: 数据全量替换，避免 funnel data 合并诡异
        chart.resize() // 防 v-show / 多选 tag 撑高时容器尺寸异步导致渲染异常
        console.log(`[funnel-chart] ${refName} rendered with ${data.length} stages:`, data)
      })
    },

    // ====== 模块 5: POS 入会漏斗 ======
    loadPosFunnel(force = false) {
      if (!this.posFunnelMonth) this.posFunnelMonth = this.getCurrentMonth()
      this.posFunnelLoading = true
      this.posFunnelError = ''
      const fn = mrzzapi._z.wecom.posNewMemberFunnel
      if (typeof fn !== 'function') {
        this.posFunnelLoading = false
        this.posFunnelOverall = []
        this.posFunnelByStore = []
        this.posFunnelError = '接口未注册：mrzzapi._z.wecom.posNewMemberFunnel 不存在'
        console.error('[posNewMemberFunnel] api missing on mrzzapi._z.wecom')
        return Promise.reject(new Error('posNewMemberFunnel api missing'))
      }
      const storeCodeParam = (this.globalStoreCode || []).join(',')
      console.log('[POS-funnel] called with store_code=', storeCodeParam || '(全部)', 'force=', force)
      return fn({ month: this.posFunnelMonth, store_code: storeCodeParam, force: force ? 1 : 0 }).then(res => {
        this.posFunnelLoading = false
        let payload = null
        // 兼容: { code: 200, data: { funnel, by_store } } 或 { err: 0, data: {...} }
        if (res && res.code === 200 && res.data) payload = res.data
        else if (res && res.err === 0 && res.data) payload = res.data
        if (!payload) {
          this.posFunnelOverall = []
          this.posFunnelByStore = []
          this.posFunnelError = (res && (res.msg || res.message)) || '接口未返回 data 字段'
          console.error('[posNewMemberFunnel] failed response:', res)
          this.renderFunnelChart('posFunnelChart', 'posFunnelChart', [])
          return res && res.data
        }
        this.posFunnelOverall = payload.funnel || payload.funnel_overall || []
        this.posFunnelByStore = payload.by_store || []
        console.log('[POS-funnel] response funnel:', this.posFunnelOverall, 'by_store len:', this.posFunnelByStore.length)
        // ISSUE-117: 全公司视图下采集门店清单
        this.collectStoreOptions(this.posFunnelByStore, null)
        this.renderFunnelChart('posFunnelChart', 'posFunnelChart', this.posFunnelOverall)
        return res && res.data
      }).catch(e => {
        this.posFunnelLoading = false
        this.posFunnelOverall = []
        this.posFunnelByStore = []
        this.posFunnelError = (e && e.message) || '接口请求异常'
        console.error('[posNewMemberFunnel] exception:', e)
        this.renderFunnelChart('posFunnelChart', 'posFunnelChart', [])
        throw e
      })
    },
    async exportPosFunnel() {
      if (!this.posFunnelByStore.length) {
        this.$message.warning('暂无数据可导出')
        return
      }
      const loading = this.$loading({
        lock: true,
        text: '正在生成 Excel，请稍候...',
        background: 'rgba(0, 0, 0, 0.3)'
      })
      try {
        const res = await mrzzapi._z.wecom.posNewMemberDetail({ month: this.posFunnelMonth, store_code: (this.globalStoreCode || []).join(',') })
        if (!res || (res.err !== 0 && res.code !== 200) || !res.data) {
          throw new Error((res && (res.msg || res.message)) || '获取明细失败')
        }
        const detailList = res.data.list || []
        // 0/1 转"是/否"便于阅读；mobile 做 trim 防 csv-injection-style 前缀污染
        // ISSUE-144 V2: wecom_dept_name 可能为 null，给空缺值默认占位"未关联企微部门"
        const detailRows = detailList.map(r => ({
          ...r,
          mobile_phone: (r.mobile_phone || '').toString().trim(),
          fans_bound_text: r.fans_bound ? '是' : '否',
          wecom_added_text: r.wecom_added ? '是' : '否',
          wecom_dept_name: r.wecom_dept_name || '未关联企微部门'
        }))

        exportToXlsx(`POS新会漏斗_${this.posFunnelMonth}.xlsx`, [
          {
            name: '漏斗汇总',
            data: this.posFunnelOverall,
            columns: [
              { key: 'stage', title: '阶段' },
              { key: 'count', title: '人数' },
              { key: 'rate_to_top', title: '占顶层%' }
            ]
          },
          {
            name: '门店聚合',
            data: this.posFunnelByStore,
            columns: [
              { key: 'store_code', title: '门店编码' },
              { key: 'store_name', title: '门店名称' },
              { key: 'wecom_dept_name', title: '企微部门' },
              { key: 'sell_group_name', title: '战区' },
              { key: 'region_name', title: '大区' },
              { key: 'city_group_name', title: '代理商' },
              { key: 'pos_new', title: 'POS新会' },
              { key: 'fans_bound', title: '已绑小程序' },
              { key: 'wecom_added', title: '已加企微' },
              { key: 'fans_rate_pct', title: '绑定率%' },
              { key: 'wecom_rate_pct', title: '企微率%' }
            ]
          },
          {
            name: '会员明细',
            data: detailRows,
            columns: [
              { key: 'join_date_str', title: '入会时间' },
              { key: 'first_shop_time', title: '首单时间' },
              { key: 'mobile_phone', title: '手机号' },
              { key: 'member_code', title: '会员编号' },
              { key: 'level_code', title: '等级编码' },
              { key: 'level_name', title: '等级名称' },
              { key: 'store_code', title: '门店编码' },
              { key: 'store_name', title: '门店名称' },
              { key: 'wecom_dept_name', title: '企微部门' },
              { key: 'zone_name', title: '战区' },
              { key: 'region_name', title: '大区' },
              { key: 'province_name', title: '省份' },
              { key: 'agent_name', title: '代理商' },
              { key: 'fans_bound_text', title: '已绑小程序' },
              { key: 'wecom_added_text', title: '已加企微' }
            ]
          }
        ])
        this.$message.success(`导出完成，共 ${detailRows.length} 条明细`)
      } catch (e) {
        console.error('[exportPosFunnel] failed:', e)
        this.$message.error('导出失败：' + (e.message || '未知错误'))
      } finally {
        loading.close()
      }
    },

    // ====== 模块 5B: POS 首单漏斗（与入会漏斗镜像） ======
    loadPosFirstShopFunnel(force = false) {
      if (!this.posFirstShopMonth) this.posFirstShopMonth = this.getCurrentMonth()
      this.posFirstShopLoading = true
      this.posFirstShopError = ''
      const fn = mrzzapi._z.wecom.posFirstShopFunnel
      if (typeof fn !== 'function') {
        this.posFirstShopLoading = false
        this.posFirstShopOverall = []
        this.posFirstShopByStore = []
        this.posFirstShopError = '接口未注册：mrzzapi._z.wecom.posFirstShopFunnel 不存在'
        console.error('[posFirstShopFunnel] api missing on mrzzapi._z.wecom')
        return Promise.reject(new Error('posFirstShopFunnel api missing'))
      }
      const storeCodeParam = (this.globalStoreCode || []).join(',')
      console.log('[FirstShop-funnel] called with store_code=', storeCodeParam || '(全部)', 'force=', force)
      return fn({ month: this.posFirstShopMonth, store_code: storeCodeParam, force: force ? 1 : 0 }).then(res => {
        this.posFirstShopLoading = false
        let payload = null
        if (res && res.code === 200 && res.data) payload = res.data
        else if (res && res.err === 0 && res.data) payload = res.data
        if (!payload) {
          this.posFirstShopOverall = []
          this.posFirstShopByStore = []
          this.posFirstShopError = (res && (res.msg || res.message)) || '接口未返回 data 字段'
          console.error('[posFirstShopFunnel] failed response:', res)
          this.renderFunnelChart('posFirstShopChart', 'posFirstShopChart', [])
          return res && res.data
        }
        this.posFirstShopOverall = payload.funnel || payload.funnel_overall || []
        this.posFirstShopByStore = payload.by_store || []
        console.log('[FirstShop-funnel] response funnel:', this.posFirstShopOverall, 'by_store len:', this.posFirstShopByStore.length)
        this.collectStoreOptions(this.posFirstShopByStore, null)
        this.renderFunnelChart('posFirstShopChart', 'posFirstShopChart', this.posFirstShopOverall)
        return res && res.data
      }).catch(e => {
        this.posFirstShopLoading = false
        this.posFirstShopOverall = []
        this.posFirstShopByStore = []
        this.posFirstShopError = (e && e.message) || '接口请求异常'
        console.error('[posFirstShopFunnel] exception:', e)
        this.renderFunnelChart('posFirstShopChart', 'posFirstShopChart', [])
        throw e
      })
    },

    // ====== ISSUE-168 模块 5B2: POS 首单门店级别漏斗（独立面板，5B byte-equivalent）======
    // 业务链路：POS 门店 → 小程序门店（osm_store.counter_code）→ 企微部门绑定（osm_wecom_dept_store_bind）
    // 同 POS 门店仅 1 行；多门店/多部门 GROUP_CONCAT 拼接 + 200 字符截断 + *_name_full 全文 hover
    // refs ISSUE-168
    loadPosFirstShopStoreFunnel(force = false) {
      if (!this.posFirstShopStoreMonth) this.posFirstShopStoreMonth = this.getCurrentMonth()
      this.posFirstShopStoreLoading = true
      this.posFirstShopStoreError = ''
      const fn = mrzzapi._z.wecom.posFirstShopStoreFunnel
      if (typeof fn !== 'function') {
        this.posFirstShopStoreLoading = false
        this.posFirstShopStoreOverall = []
        this.posFirstShopStoreByPosStore = []
        this.posFirstShopStoreError = '接口未注册：mrzzapi._z.wecom.posFirstShopStoreFunnel 不存在'
        console.error('[posFirstShopStoreFunnel] api missing on mrzzapi._z.wecom')
        return Promise.reject(new Error('posFirstShopStoreFunnel api missing'))
      }
      const storeCodeParam = (this.globalStoreCode || []).join(',')
      console.log('[FirstShop-store-funnel] called with store_code=', storeCodeParam || '(全部)', 'force=', force)
      return fn({ month: this.posFirstShopStoreMonth, store_code: storeCodeParam, force: force ? 1 : 0 }).then(res => {
        this.posFirstShopStoreLoading = false
        // ISSUE-168: failure envelope 兜底（项目 PHP TP5 jsonOk/jsonErr 实际包装为 {err, data} / {err, msg}；
        // 同 5B loadPosFirstShopFunnel 兼容 code===200 与 err===0 两种风格）refs ISSUE-168
        let payload = null
        if (res && res.code === 200 && res.data) payload = res.data
        else if (res && res.err === 0 && res.data) payload = res.data
        if (!payload) {
          this.posFirstShopStoreOverall = []
          this.posFirstShopStoreByPosStore = []
          this.posFirstShopStoreError = (res && (res.msg || res.message)) || '接口未返回 data 字段'
          console.error('[posFirstShopStoreFunnel] failed response:', res)
          this.renderFunnelChart('posFirstShopStoreChart', 'posFirstShopStoreChart', [])
          this.$message.error(this.posFirstShopStoreError)
          return res && res.data
        }
        this.posFirstShopStoreOverall = payload.funnel || []
        this.posFirstShopStoreByPosStore = payload.by_pos_store || []
        console.log('[FirstShop-store-funnel] response funnel:', this.posFirstShopStoreOverall, 'by_pos_store len:', this.posFirstShopStoreByPosStore.length)
        this.renderFunnelChart('posFirstShopStoreChart', 'posFirstShopStoreChart', this.posFirstShopStoreOverall)
        return res && res.data
      }).catch(e => {
        this.posFirstShopStoreLoading = false
        this.posFirstShopStoreOverall = []
        this.posFirstShopStoreByPosStore = []
        this.posFirstShopStoreError = (e && e.message) || '接口请求异常'
        console.error('[posFirstShopStoreFunnel] exception:', e)
        this.renderFunnelChart('posFirstShopStoreChart', 'posFirstShopStoreChart', [])
        throw e
      })
    },
    async exportPosFirstShop() {
      if (!this.posFirstShopByStore.length) {
        this.$message.warning('暂无数据可导出')
        return
      }
      const loading = this.$loading({
        lock: true,
        text: '正在生成 Excel，请稍候...',
        background: 'rgba(0, 0, 0, 0.3)'
      })
      try {
        const res = await mrzzapi._z.wecom.posFirstShopDetail({ month: this.posFirstShopMonth, store_code: (this.globalStoreCode || []).join(',') })
        if (!res || (res.err !== 0 && res.code !== 200) || !res.data) {
          throw new Error((res && (res.msg || res.message)) || '获取明细失败')
        }
        const detailList = res.data.list || []
        const detailRows = detailList.map(r => ({
          ...r,
          mobile_phone: (r.mobile_phone || '').toString().trim(),
          fans_bound_text: r.fans_bound ? '是' : '否',
          wecom_added_text: r.wecom_added ? '是' : '否',
          wecom_dept_name: r.wecom_dept_name || '未关联企微部门'
        }))

        // ISSUE-164 round7 (2026-05-15): 撤销 round6 多列拆分，改为按「第一跟进人企微部门」拆成多行
        // 后端 GROUP_CONCAT(DISTINCT d.name SEPARATOR '、') 仍输出单字段 cache，前端 split 后 flatMap 行倍化
        // 例：200611 含 10 个跟进人部门 → 导出 10 行（每行第 5 列 1 个部门，其他列重复门店数据）
        // 表格 5B + 会员明细 sheet 不动（5B 单行单列字符串保留 tooltip 体验；明细行本就每行单值）
        // 风险注脚：若部门名内嵌「、」会被误拆（业务侧约束部门名不含此分隔符）
        // refs ISSUE-164
        // ISSUE-164 round8 (2026-05-15): 「已加企微」按"第一跟进人企微部门"拆分计数（每行替换为子集 cnt，不再重复总数）
        // 后端 v6 cache 新增 wecom_added_by_dept = {dept: cnt} 字典；前端 flatMap 时用 breakdown[dept] || 0 替换
        // 边界：无跟进人部门门店保留 1 行 wecom_added 不变（不丢门店、聚合不变）；breakdown 字典缺 dept 时按 0 兜底
        // refs ISSUE-164
        // ISSUE-164 round10 (2026-05-15): 跟进人视角导出「已绑小程序 / 绑定率% / 企微率%」也按 dept 子集拆分
        // 后端 v8 cache 新增 fans_bound_by_dept = {dept: cnt} 字典；前端 flatMap 时同步替换
        // 分母统一用 pos_new（该门店首单总数），分子按 dept 子集；运维视角不动
        // 风险：行倍化后 pos_new 在多行重复（运营若需 SUM 请按 store_code 去重）
        // refs ISSUE-164
        // ISSUE-164 round11 (2026-05-15): 回退 round10 的 fans_rate_pct / wecom_rate_pct 按子集重算
        // 改为：同 store 多 dept 拆分行 fans_rate_pct / wecom_rate_pct 填 "—" 占位；单 dept 行保留门店原值
        // 与表格 computed posFirstShopByStoreView 行为对齐；多 dept 行的"率"对应"绑定/企微 占 POS 首单"在拆分子集下无业务意义
        // refs ISSUE-164
        const byStoreExportRows = this.posFirstShopByStore.flatMap(r => {
          const arr = (r.first_follow_user_dept || '').toString().split('、').filter(Boolean)
          // 后端 v6 返回的字典；object/null/undefined 任一情况下都安全 fallback 到 {}
          const waBreakdown = (r.wecom_added_by_dept && typeof r.wecom_added_by_dept === 'object') ? r.wecom_added_by_dept : {}
          // ISSUE-164 round10 2026-05-15: 已绑小程序拆分字典 {dept: cnt}
          const fbBreakdown = (r.fans_bound_by_dept && typeof r.fans_bound_by_dept === 'object') ? r.fans_bound_by_dept : {}
          // ISSUE-164 round9 2026-05-15: parent_map {dept: parent_name}，多行拆分时每行按 dept 取对应 parent
          const parentMap = (r.first_follow_user_dept_parent_map && typeof r.first_follow_user_dept_parent_map === 'object') ? r.first_follow_user_dept_parent_map : {}
          if (arr.length === 0) {
            // 无跟进人部门也保留 1 行（不丢门店），指标列保留门店总值（不参与拆分）
            return [{ ...r, first_follow_user_dept: '', first_follow_user_dept_parent: '' }]
          }
          // round11: 单 dept 行（不拆分）保留原 fans_rate_pct / wecom_rate_pct；多 dept 行填 "—"
          const isMultiDept = arr.length > 1
          return arr.map(dept => {
            const fbDept = Number(fbBreakdown[dept]) || 0
            const waDept = Number(waBreakdown[dept]) || 0
            return {
              ...r,
              first_follow_user_dept: dept,
              first_follow_user_dept_parent: (parentMap[dept] || '').toString().trim(),
              fans_bound: fbDept,
              wecom_added: waDept,
              // ISSUE-164 round11: 拆分行（同 store 多 dept）填"—"，单 dept 行保留原值（与表格 computed 对齐）
              fans_rate_pct: isMultiDept ? '—' : r.fans_rate_pct,
              wecom_rate_pct: isMultiDept ? '—' : r.wecom_rate_pct
            }
          })
        })
        // ISSUE-164 round11.2 (2026-05-15): 按 POS 首单降序排序，同 store 多 dept 行保持相邻确保合并单元格生效
        // 三级 key：pos_new desc → store_code asc（防同 pos_new 跨 store 交错）→ dept asc（同 store 内稳定）
        // 与表格 computed posFirstShopByStoreView 保持一致，xlsx merges 才能正确合并 store_code / store_name / pos_new
        // 运维视角不排序（保持 round1-8 行为）
        // refs ISSUE-164
        if (this.funnelViewMode === 'follow') {
          byStoreExportRows.sort((a, b) => {
            const cmpPos = Number(b.pos_new || 0) - Number(a.pos_new || 0)
            if (cmpPos !== 0) return cmpPos
            const cmpStore = String(a.store_code || '').localeCompare(String(b.store_code || ''))
            if (cmpStore !== 0) return cmpStore
            return (a.first_follow_user_dept || '').localeCompare(b.first_follow_user_dept || '')
          })
        }
        // 注意：行倍化后 pos_new 等聚合指标在多行重复
        // 运营如需 SUM pos_new，请按 store_code 去重；本 sheet 主用于按"跟进人部门"维度分析
        // 「已加企微 / 已绑小程序」在 round8/round10 后按 dept 拆分（SUM 跟进人部门内可加，但 SUM ≤ 门店总值，差值=未关联跟进人/部门的会员）

        // ISSUE-164 round9 2026-05-15: 双视角导出 —— mode='ops' 完整保留 round1-8 既有结构；
        // mode='follow' 去除小程序门店 / 战区 / 大区 / 省份 / 代理商 / 映射企微部门，新增「第一跟进人企微部门-上级」列；
        // 文件命名按 mode 区分。refs ISSUE-164
        const mode = this.funnelViewMode
        const sheets = []
        sheets.push({
          name: '漏斗汇总',
          data: this.posFirstShopOverall,
          columns: [
            { key: 'stage', title: '阶段' },
            { key: 'count', title: '人数' },
            { key: 'rate_to_top', title: '占顶层%' }
          ]
        })
        if (mode === 'follow') {
          // ISSUE-164 round11 2026-05-15: 跟进人视角列序回归"门店主导"——store_code / store_name / pos_new 前置
          // 配合 (store_code, dept) 排序让同 store 多 dept 相邻，xlsx merges 合并门店三列
          // 已绑小程序 / 绑定率% 由 round10 子集重算改回 round11 拆分行 "—" 占位
          // refs ISSUE-164
          // 计算 merges：同 store_code 连续行（>1 行）合并第 0/1/2 列（store_code/store_name/pos_new）
          // r=0 是表头，数据行从 r=1 起；s/e 闭区间，0-based
          const byStoreMerges = []
          const mergeCols = [0, 1, 2] // store_code / store_name / pos_new
          let mi = 0
          while (mi < byStoreExportRows.length) {
            let mj = mi
            while (mj + 1 < byStoreExportRows.length && byStoreExportRows[mj + 1].store_code === byStoreExportRows[mi].store_code) mj++
            if (mj > mi) {
              // 同 store 多行（mi..mj），合并 store_code(列0) / store_name(列1) / pos_new(列2)
              for (const col of mergeCols) {
                byStoreMerges.push({ s: { r: mi + 1, c: col }, e: { r: mj + 1, c: col }})
              }
            }
            mi = mj + 1
          }
          sheets.push({
            name: '门店聚合',
            data: byStoreExportRows,
            columns: [
              { key: 'store_code', title: '门店编码（POS同步）' },
              { key: 'store_name', title: '门店名称（POS同步）' },
              { key: 'pos_new', title: 'POS首单' },
              { key: 'first_follow_user_dept', title: '第一跟进人企微部门（企业微信同步）' },
              { key: 'first_follow_user_dept_parent', title: '第一跟进人企微部门-上级（企业微信同步）' },
              { key: 'fans_bound', title: '已绑小程序' },
              { key: 'wecom_added', title: '已加企微' },
              { key: 'fans_rate_pct', title: '绑定率%' },
              { key: 'wecom_rate_pct', title: '企微率%' }
            ],
            merges: byStoreMerges
          })
          // ISSUE-164 round11 2026-05-15: 会员明细 sheet 列序回归门店主导（门店在前 → dept → 会员属性 → 状态 → 首单时间 → 手机号）
          // 不合并单元格（每行单会员单 dept，无 row 重复）
          // refs ISSUE-164
          sheets.push({
            name: '会员明细',
            data: detailRows,
            columns: [
              { key: 'store_code', title: '门店编码（POS同步）' },
              { key: 'store_name', title: '门店名称（POS同步）' },
              { key: 'first_follow_user_dept', title: '第一跟进人企微部门（企业微信同步）' },
              { key: 'first_follow_user_dept_parent', title: '第一跟进人企微部门-上级（企业微信同步）' },
              { key: 'member_code', title: '会员编号' },
              { key: 'level_code', title: '等级编码' },
              { key: 'level_name', title: '等级名称' },
              { key: 'fans_bound_text', title: '已绑小程序' },
              { key: 'wecom_added_text', title: '已加企微' },
              { key: 'first_shop_time', title: '首单时间' },
              { key: 'mobile_phone', title: '手机号' }
            ]
          })
        } else {
          // 运维视角：保留 round1-8 完整结构（不改）
          sheets.push({
            name: '门店聚合',
            data: byStoreExportRows,
            // ISSUE-164 (改向): 导出 Excel 6 列属性表头加数据来源标注 (POS同步/企业微信同步/小程序自有) refs ISSUE-164
            // ISSUE-164 v2 (2026-05-15): 导出新增「小程序门店（小程序自有）」列 refs ISSUE-164
            // ISSUE-164 round5 (2026-05-15): 导出新增「第一跟进人企微部门（企业微信同步）」列 (绕门店映射) refs ISSUE-164
            // ISSUE-164 round7 (2026-05-15): 撤销 round6 多列拆分，改为多行拆分（每个跟进人部门 1 行，单列态恢复） refs ISSUE-164
            columns: [
              { key: 'store_code', title: '门店编码（POS同步）' },
              { key: 'store_name', title: '门店名称（POS同步）' },
              { key: 'mp_store_name', title: '小程序门店（小程序自有）' },
              { key: 'wecom_dept_name', title: '企微部门（企业微信同步）' },
              { key: 'first_follow_user_dept', title: '第一跟进人企微部门（企业微信同步）' },
              { key: 'sell_group_name', title: '战区（小程序自有）' },
              { key: 'region_name', title: '大区（小程序自有）' },
              { key: 'city_group_name', title: '代理商（小程序自有）' },
              { key: 'pos_new', title: 'POS首单' },
              { key: 'fans_bound', title: '已绑小程序' },
              { key: 'wecom_added', title: '已加企微' },
              { key: 'fans_rate_pct', title: '绑定率%' },
              { key: 'wecom_rate_pct', title: '企微率%' }
            ]
          })
          sheets.push({
            name: '会员明细',
            data: detailRows,
            // ISSUE-164 round4 (2026-05-15): 会员明细 sheet 7 列属性表头加数据来源标注 + 新增「小程序门店（小程序自有）」列
            // 数据流: POS门店(店编/店名) -> 小程序门店(mp_store_name) -> 企微部门; 战区/大区/省份/代理商 均 osm_store_sort 小程序后台维护
            // refs ISSUE-164
            // ISSUE-164 round5 (2026-05-15): 新增「第一跟进人企微部门（企业微信同步）」列 (绕门店映射，直接从企微跟进关系拿) refs ISSUE-164
            columns: [
              { key: 'first_shop_time', title: '首单时间' },
              { key: 'join_date_str', title: '入会时间' },
              { key: 'mobile_phone', title: '手机号' },
              { key: 'member_code', title: '会员编号' },
              { key: 'level_code', title: '等级编码' },
              { key: 'level_name', title: '等级名称' },
              { key: 'store_code', title: '门店编码（POS同步）' },
              { key: 'store_name', title: '门店名称（POS同步）' },
              { key: 'mp_store_name', title: '小程序门店（小程序自有）' },
              { key: 'wecom_dept_name', title: '企微部门（企业微信同步）' },
              { key: 'first_follow_user_dept', title: '第一跟进人企微部门（企业微信同步）' },
              { key: 'zone_name', title: '战区（小程序自有）' },
              { key: 'region_name', title: '大区（小程序自有）' },
              { key: 'province_name', title: '省份（小程序自有）' },
              { key: 'agent_name', title: '代理商（小程序自有）' },
              { key: 'fans_bound_text', title: '已绑小程序' },
              { key: 'wecom_added_text', title: '已加企微' }
            ]
          })
        }
        const fileLabel = mode === 'follow' ? '第一跟进人视角' : '运维视角'
        exportToXlsx(`POS首单漏斗_${fileLabel}_${this.posFirstShopMonth}.xlsx`, sheets)
        this.$message.success(`导出完成（${fileLabel}），共 ${detailRows.length} 条明细`)
      } catch (e) {
        console.error('[exportPosFirstShop] failed:', e)
        this.$message.error('导出失败：' + (e.message || '未知错误'))
      } finally {
        loading.close()
      }
    },

    // ISSUE-168: 5B2 当月 POS 首单门店级别漏斗导出（独立于 5B exportPosFirstShop，不调 detail 接口） refs ISSUE-168
    async exportPosFirstShopStore() {
      if (!this.posFirstShopStoreByPosStore.length) {
        this.$message.warning('暂无数据可导出')
        return
      }
      const loading = this.$loading({
        lock: true,
        text: '正在生成 Excel，请稍候...',
        background: 'rgba(0, 0, 0, 0.3)'
      })
      try {
        const bindStatusLabel = {
          bound: '已绑定',
          unbound_no_mp_store: '未绑小程序门店',
          unbound_no_dept_bind: '未绑企微部门'
        }
        const bindSourceLabel = { auto: '自动绑定', manual: '手动绑定' }
        const byPosStoreRows = this.posFirstShopStoreByPosStore.map(r => ({
          ...r,
          bind_status_text: bindStatusLabel[r.bind_status] || r.bind_status || '',
          mp_store_name_export: r.bind_status === 'unbound_no_mp_store' ? 'POS 无 osm_store 映射' : (r.mp_store_name || ''),
          wecom_dept_name_export: r.bind_status === 'bound' ? (r.wecom_dept_name || '') : '',
          wecom_dept_bind_source_text: bindSourceLabel[r.wecom_dept_bind_source] || ''
        }))
        const sheets = [
          {
            name: '漏斗汇总',
            data: this.posFirstShopStoreOverall,
            columns: [
              { key: 'stage', title: '阶段' },
              { key: 'count', title: '门店数 / 人数' },
              { key: 'rate_to_top', title: '占顶层%' }
            ]
          },
          {
            name: '门店明细',
            data: byPosStoreRows,
            columns: [
              { key: 'store_code', title: 'POS 编号' },
              { key: 'pos_store_name', title: 'POS 门店名' },
              { key: 'bind_status_text', title: '绑定状态' },
              { key: 'mp_store_name_export', title: '小程序门店' },
              { key: 'wecom_dept_name_export', title: '企微部门' },
              { key: 'wecom_parent_dept_name', title: '企微上级部门' },
              { key: 'zone_name', title: '战区' },
              { key: 'region_name', title: '大区' },
              { key: 'city_group_name', title: '代理商' },
              { key: 'wecom_dept_bind_source_text', title: '部门绑定来源' },
              { key: 'pos_new', title: 'POS 首单' },
              { key: 'fans_bound', title: '已绑小程序' },
              { key: 'wecom_added', title: '已加企微' },
              { key: 'fans_rate_pct', title: '绑定率%' },
              { key: 'wecom_rate_pct', title: '企微率%' }
            ]
          }
        ]
        exportToXlsx(`POS首单门店级别漏斗_${this.posFirstShopStoreMonth}.xlsx`, sheets)
        this.$message.success(`导出完成，共 ${byPosStoreRows.length} 个门店`)
      } catch (e) {
        console.error('[exportPosFirstShopStore] failed:', e)
        this.$message.error('导出失败：' + (e.message || '未知错误'))
      } finally {
        loading.close()
      }
    },

    // ====== 模块 6: 生日会员漏斗 ======
    loadBirthdayFunnel(force = false) {
      if (!this.birthdayMonth) this.birthdayMonth = this.getCurrentMonth()
      this.birthdayLoading = true
      this.birthdayError = ''
      const fn = mrzzapi._z.wecom.birthdayFunnel
      if (typeof fn !== 'function') {
        this.birthdayLoading = false
        this.birthdayOverall = []
        this.birthdayByLevel = []
        this.birthdayError = '接口未注册：mrzzapi._z.wecom.birthdayFunnel 不存在'
        console.error('[birthdayFunnel] api missing on mrzzapi._z.wecom')
        return Promise.reject(new Error('birthdayFunnel api missing'))
      }
      return fn({ month: this.birthdayMonth, store_code: (this.globalStoreCode || []).join(','), force: force ? 1 : 0 }).then(res => {
        this.birthdayLoading = false
        let payload = null
        if (res && res.code === 200 && res.data) payload = res.data
        else if (res && res.err === 0 && res.data) payload = res.data
        if (!payload) {
          this.birthdayOverall = []
          this.birthdayByLevel = []
          this.birthdayError = (res && (res.msg || res.message)) || '接口未返回 data 字段'
          console.error('[birthdayFunnel] failed response:', res)
          this.renderFunnelChart('birthdayFunnelChart', 'birthdayFunnelChart', [])
          return res && res.data
        }
        this.birthdayOverall = payload.funnel_overall || payload.funnel || []
        this.birthdayByLevel = payload.by_level || []
        this.renderFunnelChart('birthdayFunnelChart', 'birthdayFunnelChart', this.birthdayOverall)
        return res && res.data
      }).catch(e => {
        this.birthdayLoading = false
        this.birthdayOverall = []
        this.birthdayByLevel = []
        this.birthdayError = (e && e.message) || '接口请求异常'
        console.error('[birthdayFunnel] exception:', e)
        this.renderFunnelChart('birthdayFunnelChart', 'birthdayFunnelChart', [])
        throw e
      })
    },
    async exportBirthday() {
      if (!this.birthdayByLevel.length) {
        this.$message.warning('暂无数据可导出')
        return
      }
      const loading = this.$loading({
        lock: true,
        text: '正在生成 Excel（生日明细数据较大，服务端处理中...）',
        background: 'rgba(0, 0, 0, 0.3)'
      })
      try {
        const fn = mrzzapi._z.wecom.birthdayExport
        if (typeof fn !== 'function') {
          throw new Error('birthdayExport 接口未注册，请刷新页面后重试')
        }
        const res = await fn({ month: this.birthdayMonth, store_code: (this.globalStoreCode || []).join(',') })
        if (!res || (res.err !== 0 && res.code !== 200) || !res.data || !res.data.url) {
          throw new Error((res && (res.msg || res.message)) || '导出失败')
        }
        // 文件在 mrzz PHP 服务器上，需拼绝对 URL（因 admin 和 mrzz 不同域）
        const url = res.data.url
        const fullUrl = /^https?:\/\//i.test(url) ? url : 'https://mrzz.osmyxy.com' + url
        const a = document.createElement('a')
        a.href = fullUrl
        a.download = res.data.filename || ''
        a.style.display = 'none'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        this.$message.success('导出完成')
      } catch (e) {
        console.error('[exportBirthday] failed:', e)
        this.$message.error('导出失败：' + (e.message || '未知错误'))
      } finally {
        loading.close()
      }
    },
    // ====== 模块 6B: 生日会员漏斗（按门店） ======
    // ISSUE-146: levelOptions 已改为 computed 从 birthdayStoreData 派生，无需再调接口
    onBirthdayStoreLevelChange() {
      // 纯前端过滤，不重调接口
    },
    loadBirthdayFunnelByStore(force = false) {
      this.birthdayStoreLoading = true
      this.birthdayStoreError = ''
      const fn = mrzzapi._z.wecom.birthdayFunnelByStore
      if (typeof fn !== 'function') {
        this.birthdayStoreLoading = false
        this.birthdayStoreData = []
        this.birthdayStoreError = '接口未注册：birthdayFunnelByStore 不存在'
        return Promise.reject(new Error('birthdayFunnelByStore api missing'))
      }
      return fn({ month: this.birthdayMonth, store_code: (this.globalStoreCode || []).join(','), force: force ? 1 : 0 }).then(res => {
        this.birthdayStoreLoading = false
        let payload = null
        if (res && res.code === 200 && res.data) payload = res.data
        else if (res && res.err === 0 && res.data) payload = res.data
        if (!payload) {
          this.birthdayStoreData = []
          this.birthdayStoreError = (res && (res.msg || res.message)) || '接口未返回数据'
          return res && res.data
        }
        this.birthdayStoreData = payload.by_store || []
        // ISSUE-117: 全公司视图下采集门店清单（与 POS 合并去重）
        this.collectStoreOptions(null, this.birthdayStoreData)
        return res && res.data
      }).catch(e => {
        this.birthdayStoreLoading = false
        this.birthdayStoreData = []
        this.birthdayStoreError = (e && e.message) || '接口请求异常'
        throw e
      })
    },
    async exportBirthdayByStore() {
      if (!this.birthdayStoreData.length) {
        this.$message.warning('暂无数据可导出')
        return
      }
      const loading = this.$loading({
        lock: true,
        text: '正在生成 Excel（按门店数据服务端处理中...）',
        background: 'rgba(0, 0, 0, 0.3)'
      })
      try {
        const fn = mrzzapi._z.wecom.birthdayExportByStore
        if (typeof fn !== 'function') {
          throw new Error('birthdayExportByStore 接口未注册，请刷新页面后重试')
        }
        const res = await fn({
          month: this.birthdayMonth,
          store_code: (this.globalStoreCode || []).join(','),
          level_code: (this.birthdayStoreLevelFilter || []).join(',') // ISSUE-146: 多选 CSV，空=全部等级（基线）
        })
        if (!res || (res.err !== 0 && res.code !== 200) || !res.data || !res.data.url) {
          throw new Error((res && (res.msg || res.message)) || '导出失败')
        }
        const url = res.data.url
        const fullUrl = /^https?:\/\//i.test(url) ? url : 'https://mrzz.osmyxy.com' + url
        const a = document.createElement('a')
        a.href = fullUrl
        a.download = res.data.filename || ''
        a.style.display = 'none'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        this.$message.success('导出完成')
      } catch (e) {
        console.error('[exportBirthdayByStore] failed:', e)
        this.$message.error('导出失败：' + (e.message || '未知错误'))
      } finally {
        loading.close()
      }
    },
    // ====== ISSUE-117: 全局门店筛选器 ======
    /**
     * 门店清单从漏斗 by_store 响应派生（A1 策略），合并 POS + 生日两个数据源
     * 仅在全公司视图（globalStoreCode === ''）下采集，已选某店时数据被过滤为 1 行会丢清单
     */
    collectStoreOptions(posByStore, birthdayByStore) {
      // 多选模式：仅在全公司视图（数组为空）下采集；任一已选门店时数据已被过滤会丢清单
      if ((this.globalStoreCode || []).length > 0) return
      const map = new Map()
      ;(posByStore || []).forEach(r => {
        const code = r.store_code
        const name = r.store_name || code
        if (code) map.set(String(code), name)
      })
      ;(birthdayByStore || []).forEach(r => {
        const code = r.store_code
        const name = r.store_name || code
        if (code) map.set(String(code), name)
      })
      // 仅在采集到非空清单时才覆盖（避免某次响应为空把已积累的清单清掉）
      if (map.size === 0) return
      this.storeOptionsAll = Array.from(map.entries())
        .map(([code, name]) => ({ code, name }))
        .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'))
    },
    onGlobalStoreChange() {
      // 并行触发 5 个漏斗（不串行等待，避免按门店漏斗肉眼可感的滞后刷新）
      this.loadPosFunnel()
      this.loadPosFirstShopFunnel()
      this.loadPosFirstShopStoreFunnel() // ISSUE-168 refs ISSUE-168
      this.loadBirthdayFunnel()
      this.loadBirthdayFunnelByStore()
    },
    onBirthdayMonthChange() {
      // 月份切换时按等级 + 按门店两个生日漏斗并行加载（共用 birthdayMonth）
      this.loadBirthdayFunnel()
      this.loadBirthdayFunnelByStore()
    },
    /**
     * ISSUE-117 阶段 5: Tab 切换处理
     * - 首次进入 Tab 2 时并行触发 3 个漏斗加载（funnelTabLoaded 守卫，避免后续切换重复请求）
     * - 已加载后切换不再重发；门店筛选 / 月份变更走各自的 load 路径
     * - Tab 1 状态保持（el-tabs 默认 v-show 切换，echarts 实例与数据均不丢失）
     */
    onTabChange(tab) {
      if (tab.name === 'funnel' && !this.funnelTabLoaded) {
        // ISSUE-144 V2: 走 refreshFunnelTab(false) 同时填充 funnelRefreshHint
        // 不带 force，首次进入也走 cache
        this.refreshFunnelTab(false)
        this.funnelTabLoaded = true
      }
    },

    // '0415' → '04-15'，非 4 位返回原值
    formatBirthday(mmdd) {
      if (mmdd === null || mmdd === undefined || mmdd === '') return ''
      const s = String(mmdd)
      if (s.length !== 4) return s
      return `${s.substring(0, 2)}-${s.substring(2, 4)}`
    },

    // ====== ISSUE-143 V2: 部门-门店客户运营漏斗（FULL OUTER） ======
    fetchFunnelMerged(force = false) {
      this.funnelMergedLoading = true
      const fn = mrzzapi._z.wecom.getDeptStoreFunnelMerged
      if (typeof fn !== 'function') {
        this.funnelMergedLoading = false
        this.funnelMergedSummary = {}
        this.funnelMergedList = []
        console.error('[getDeptStoreFunnelMerged] api missing on mrzzapi._z.wecom')
        return Promise.reject(new Error('getDeptStoreFunnelMerged api missing'))
      }
      return fn({ force: force ? 1 : 0 }).then(res => {
        this.funnelMergedLoading = false
        if (res && res.code === 200 && res.data) {
          this.funnelMergedSummary = res.data.summary || {}
          const list = res.data.list || []
          // 前端做一次保底排序：row_kind 优先级 + external_contacts desc
          list.sort((a, b) => {
            const ka = this.rowKindOrder[a.row_kind] || 99
            const kb = this.rowKindOrder[b.row_kind] || 99
            if (ka !== kb) return ka - kb
            return Number(b.external_contacts || 0) - Number(a.external_contacts || 0)
          })
          this.funnelMergedList = list
        } else {
          this.funnelMergedSummary = {}
          this.funnelMergedList = []
          console.error('[getDeptStoreFunnelMerged] failed response:', res)
        }
        return res && res.data
      }).catch(e => {
        this.funnelMergedLoading = false
        this.funnelMergedSummary = {}
        this.funnelMergedList = []
        console.error('[getDeptStoreFunnelMerged] exception:', e)
        throw e
      })
    },
    funnelMergedRowClass({ row }) {
      switch (row.row_kind) {
        case 'matched_both': return 'row-matched-both'
        case 'wecom_only': return 'row-wecom-only'
        case 'store_only_with_touch': return 'row-store-with-touch'
        case 'store_only_no_touch': return 'row-store-no-touch'
        default: return ''
      }
    },
    goToDeptBind() {
      this.$router.push({ path: '/wecom/department/index' })
    },
    exportFunnelMerged() {
      if (!this.funnelMergedList.length) {
        this.$message.warning('暂无数据可导出')
        return
      }
      const rows = this.funnelMergedList.map(r => ({
        status_text: (this.rowKindMap[r.row_kind] && this.rowKindMap[r.row_kind].text) || r.row_kind,
        dept_name: r.dept_name || '企业微信未关联',
        user_count: r.dept_name ? Number(r.user_count || 0) : 0,
        store_name: r.store_name || '小程序未关联',
        counter_code: r.counter_code || '-',
        sell_group_name: r.sell_group_name || '-',
        region_name: r.region_name || '-',
        city_group_name: r.city_group_name || '-',
        external_contacts: Number(r.external_contacts || 0),
        mini_linked: Number(r.mini_linked || 0),
        mini_rate: Number(r.mini_rate || 0),
        pos_linked: Number(r.pos_linked || 0),
        pos_rate: Number(r.pos_rate || 0),
        month_new: Number(r.month_new || 0),
        tag_coverage: Number(r.tag_coverage || 0)
      }))
      const ts = new Date()
      const pad = n => String(n).padStart(2, '0')
      const stamp = `${ts.getFullYear()}${pad(ts.getMonth() + 1)}${pad(ts.getDate())}_${pad(ts.getHours())}${pad(ts.getMinutes())}${pad(ts.getSeconds())}`
      exportToXlsx(`部门-门店客户运营漏斗_${stamp}.xlsx`, [
        {
          name: '部门-门店漏斗',
          data: rows,
          columns: [
            { key: 'status_text', title: '状态' },
            { key: 'dept_name', title: '部门名' },
            { key: 'user_count', title: '部门成员数' },
            { key: 'store_name', title: '门店名' },
            { key: 'counter_code', title: 'POS编码' },
            { key: 'sell_group_name', title: '战区' },
            { key: 'region_name', title: '大区' },
            { key: 'city_group_name', title: '代理商' },
            { key: 'external_contacts', title: '外部联系人' },
            { key: 'mini_linked', title: '小程序关联' },
            { key: 'mini_rate', title: '小程序占比%' },
            { key: 'pos_linked', title: 'POS关联' },
            { key: 'pos_rate', title: 'POS占比%' },
            { key: 'month_new', title: '本月新增' },
            { key: 'tag_coverage', title: '标签覆盖%' }
          ]
        }
      ])
      const noTouch = Number((this.funnelMergedSummary && this.funnelMergedSummary.store_only_no_touch) || 0)
      this.$message.success(`已导出全量 ${rows.length} 行（含 ${noTouch} 行无企微触达门店）`)
    },

    // ====== ISSUE-144 V2: cache UX —— 刷新按钮 + "X 分钟前" 提示 ======
    /**
     * 整体概览 Tab：allSettled 并行刷新 7 个面板，按全部 cache_meta.cached_at 取最旧值算 X 分钟
     * - force=true 时携 force=1 跳过后端 cache（按钮点击）
     * - force=false 时不带（mounted 静默初始化）
     */
    async refreshOverviewTab(force = true) {
      this.overviewRefreshing = !!force
      this.overviewRefreshHint = '数据加载中...'
      const fetchers = [
        this.fetchDashboard(force),
        this.fetchSource(force),
        this.fetchTrend(force),
        this.fetchDept(force),
        this.fetchStore(force),
        this.fetchRanking(force),
        this.fetchFunnelMerged(force)
      ]
      const results = await Promise.allSettled(fetchers)
      this.updateRefreshHint('overview', results, force)
      this.overviewRefreshing = false
      if (force) {
        const ok = results.filter(r => r.status === 'fulfilled').length
        this.$message.success(`已刷新 ${ok} 个面板`)
      }
    },

    /**
     * 门店漏斗 Tab：allSettled 并行刷新 3 个漏斗面板
     */
    async refreshFunnelTab(force = true) {
      this.funnelRefreshing = !!force
      this.funnelRefreshHint = '数据加载中...'
      // ISSUE-146: levelOptions 已改为 computed 从 birthdayStoreData 派生，无需在此预拉取
      const fetchers = [
        this.loadPosFunnel(force),
        this.loadPosFirstShopFunnel(force),
        this.loadPosFirstShopStoreFunnel(force), // ISSUE-168 refs ISSUE-168
        this.loadBirthdayFunnel(force),
        this.loadBirthdayFunnelByStore(force)
      ]
      const results = await Promise.allSettled(fetchers)
      this.updateRefreshHint('funnel', results, force)
      this.funnelRefreshing = false
      if (force) {
        const ok = results.filter(r => r.status === 'fulfilled').length
        this.$message.success(`已刷新 ${ok} 个面板`)
      }
    },

    /**
     * 解析 allSettled 结果里的 cache_meta，挑最旧 cached_at 做"数据更新于 X 分钟前"
     * - 全部命中 cache → 显示"（缓存）"
     * - force=true 全 force 重算 → 显示"已刷新（刚刚）"
     * - 拿不到 cache_meta（接口未返回）→ 显示"数据更新于 -"
     */
    updateRefreshHint(tabName, results, force) {
      const cachedAts = results
        .filter(r => r.status === 'fulfilled' && r.value && r.value.cache_meta && r.value.cache_meta.cached_at)
        .map(r => r.value.cache_meta.cached_at)
      const key = tabName + 'RefreshHint'
      if (force && cachedAts.length > 0) {
        // force 重算后所有 cached_at 应为当前时间，显示"已刷新（刚刚）"
        this[key] = '已刷新（刚刚）'
        return
      }
      if (cachedAts.length === 0) {
        this[key] = '数据更新于 -'
        return
      }
      const oldest = Math.min(...cachedAts)
      const diff = Math.floor((Date.now() / 1000 - oldest) / 60)
      const fromCache = results.some(r => r.status === 'fulfilled' && r.value && r.value.cache_meta && r.value.cache_meta.from_cache)
      const label = diff < 1 ? '刚刚' : `${diff} 分钟前`
      this[key] = `数据更新于 ${label}${fromCache ? '（缓存）' : ''}`
    }
  }
}
</script>

<style scoped>
.wecom-report { padding: 20px; background: #f5f7fa; min-height: 100vh; }

/* ISSUE-117 阶段 5: 双 Tab 容器
 * - 默认下划线样式（非卡片式）更轻，与 admin 其它报表页风格一致
 * - tab nav 自带白底，让下方面板的 #f5f7fa 容器色形成层次
 */
.report-tabs ::v-deep .el-tabs__header {
  margin-bottom: 16px;
  background: #fff;
  padding: 0 16px;
  border-radius: 4px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}
.report-tabs ::v-deep .el-tabs__item {
  font-size: 15px;
  height: 48px;
  line-height: 48px;
  padding: 0 24px;
}
.report-tabs ::v-deep .el-tabs__nav-wrap::after {
  height: 1px;
  background-color: #ebeef5;
}

/* ISSUE-144 V2: cache UX —— 刷新按钮 + "X 分钟前" 提示 */
.refresh-bar {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  padding: 10px 16px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.refresh-bar .refresh-meta {
  font-size: 13px;
  color: #909399;
  line-height: 1.5;
}

/* ISSUE-117 阶段 5: Tab 2 门店筛选器（仅作用于本 Tab 的 3 个漏斗面板） */
.funnel-filter-bar {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  padding: 12px 16px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
}
.funnel-filter-bar .filter-label {
  font-size: 14px;
  color: #606266;
  margin-right: 12px;
  font-weight: 500;
}
.funnel-filter-bar .filter-hint {
  margin-left: auto;
  font-size: 12px;
  color: #909399;
}

/* 健康度卡片 */
.dashboard-row { display: flex; gap: 16px; margin-bottom: 16px; }
.dash-card {
  flex: 1; background: #fff; border-radius: 8px; padding: 20px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06); box-sizing: border-box;
}
.dash-value { font-size: 32px; font-weight: 700; line-height: 1.1; }
.dash-label { font-size: 13px; color: #909399; margin-top: 8px; }
.dash-extra { font-size: 12px; color: #c0c4cc; margin-top: 6px; }
.dash-trend { font-size: 12px; margin-top: 4px; }

/* 图表行 */
.chart-row { display: flex; gap: 16px; margin-bottom: 16px; }
.panel-source { flex: 1; }
.panel-trend { flex: 2; }

.panel {
  background: #fff; border-radius: 8px; padding: 20px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06); margin-bottom: 16px;
  display: flex; flex-direction: column;
}
.panel-title { font-size: 15px; font-weight: 600; color: #303133; margin-bottom: 16px; }
.source-chart { flex: 1; min-height: 280px; }
.trend-chart { flex: 1; min-height: 280px; }

/* 工具类 */
.tip-icon { color: #c0c4cc; cursor: help; margin-left: 4px; }
.num-primary { font-weight: 600; color: #409eff; }
.text-green { color: #67c23a; font-weight: 600; }
.text-red { color: #f56c6c; }
.text-muted { color: #c0c4cc; }
.table-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; }
.table-total { font-size: 13px; color: #909399; }

/* 模块 5/6: 漏斗 + 明细表 */
.panel-title .title-icon { margin-right: 6px; font-size: 16px; }
.panel-title .panel-tools {
  float: right;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.funnel-row {
  display: flex;
  gap: 16px;
  align-items: stretch;
}
.funnel-chart {
  width: 360px;
  flex-shrink: 0;
  height: 360px;
  background: #fafbfc;
  border-radius: 4px;
}
.funnel-table {
  flex: 1;
  min-width: 0; /* 防止 flex 子项溢出 */
}

@media (max-width: 1280px) {
  .funnel-row { flex-direction: column; }
  .funnel-chart { width: 100%; height: 320px; }
}

/* ISSUE-143 V2: 部门-门店客户运营漏斗（FULL OUTER） */
.funnel-merged-panel .funnel-merged-tools {
  float: right;
  display: inline-flex;
  align-items: center;
  gap: 16px;
}
.funnel-merged-summary {
  background: #f8f9fb;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  padding: 14px 18px;
  margin-bottom: 16px;
  font-size: 13px;
  color: #303133;
  line-height: 1.9;
}
.funnel-merged-summary .summary-line { display: block; }
.funnel-merged-summary .num-strong { font-weight: 700; color: #303133; }
.funnel-merged-summary .badge {
  display: inline-block;
  padding: 1px 10px;
  border-radius: 12px;
  margin: 0 6px;
  font-weight: 500;
}
.funnel-merged-summary .badge-ok { background: #e7f7ec; color: #2c8a3a; }
.funnel-merged-summary .badge-warn { background: #fdf6e3; color: #b07d1a; }
.funnel-merged-summary .badge-mini { background: #ecf3fb; color: #2766b8; }
.funnel-merged-summary .sep { color: #c0c4cc; margin: 0 4px; }
.funnel-merged-summary .link-inline { padding: 0; font-size: 13px; }
.funnel-merged-summary .summary-line-funnel {
  margin-top: 6px;
  padding-top: 8px;
  border-top: 1px dashed #dcdfe6;
}
.funnel-merged-summary .funnel-label { color: #909399; margin-right: 4px; }
.funnel-merged-summary .funnel-stage { color: #303133; }
.funnel-merged-summary .funnel-stage b { color: #2766b8; font-weight: 700; padding: 0 2px; }
.funnel-merged-summary .funnel-arrow { color: #909399; margin: 0 10px; font-weight: 600; }

/* 行底色（4 类 row_kind） */
.funnel-merged-table ::v-deep .el-table__row.row-matched-both td { background: #ffffff; }
.funnel-merged-table ::v-deep .el-table__row.row-wecom-only td { background: #fdf6ec; }
.funnel-merged-table ::v-deep .el-table__row.row-store-with-touch td { background: #fef0f0; }
.funnel-merged-table ::v-deep .el-table__row.row-store-no-touch td { background: #f4f4f5; }

/* 漏斗指标双层（数字 + 进度条）单元格 */
.funnel-merged-table .rate-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
  align-items: stretch;
}
.funnel-merged-table .rate-cell .rate-num {
  font-weight: 600;
  color: #409eff;
  font-size: 13px;
}
</style>
