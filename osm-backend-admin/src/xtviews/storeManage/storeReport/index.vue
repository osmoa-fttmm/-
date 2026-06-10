/**
  门店报表
 */
<template>
  <div class="todoList_main">
    <div class="title">门店管理</div>

    <!-- 运营自检 notice 板块 -->
    <div v-if="storeNoticeSummary" class="store-notice-panel" :class="{ 'is-all-clear': storeNoticeTotal === 0 }">
      <div class="snp-head">
        <i class="el-icon-warning-outline snp-icon" />
        <span class="snp-title">运营自检</span>
        <span v-if="storeNoticeTotal === 0" class="snp-sub-clear">✓ 数据完整，无异常</span>
        <span v-else class="snp-sub">共 <b>{{ storeNoticeTotal }}</b> 项数据异常待处理</span>
        <span class="snp-hint">（数字跟随上方筛选；「同 POS code 多门店」跨全表，不受筛选影响）</span>
        <span style="flex: 1" />
        <span class="snp-overview">筛选范围 <b>{{ storeNoticeSummary.total_stores }}</b> 家门店</span>
        <el-button size="mini" type="text" icon="el-icon-refresh" :loading="storeNoticesLoading" @click="fetchStoreNotices(true)">刷新</el-button>
      </div>
      <div v-if="storeNoticeTotal > 0" class="snp-cards">
        <div class="snp-card" :class="[storeNoticeSummary.unbound_wecom > 0 ? 'lv-warn' : 'lv-ok', { 'is-active': storeNoticeExpanded.unbound_wecom }]" @click="storeNoticeSummary.unbound_wecom > 0 && (storeNoticeExpanded.unbound_wecom = !storeNoticeExpanded.unbound_wecom)">
          <div class="snp-num">{{ storeNoticeSummary.unbound_wecom_pct }}%<span class="snp-frac">（{{ storeNoticeSummary.unbound_wecom }}/{{ storeNoticeSummary.total_stores }}）</span></div>
          <div class="snp-label">未关联企微部门</div>
        </div>
        <div class="snp-card" :class="[storeNoticeSummary.duplicate_counter_code > 0 ? 'lv-danger' : 'lv-ok', { 'is-active': storeNoticeExpanded.duplicate }]" @click="storeNoticeSummary.duplicate_counter_code > 0 && (storeNoticeExpanded.duplicate = !storeNoticeExpanded.duplicate)">
          <div class="snp-num">{{ storeNoticeSummary.duplicate_counter_code }}</div>
          <div class="snp-label">同 POS code 多门店</div>
          <i class="el-icon-arrow-down snp-arrow" :class="{ 'is-rotate': storeNoticeExpanded.duplicate }" />
        </div>
        <div class="snp-card" :class="[storeNoticeSummary.missing_counter_code > 0 ? 'lv-warn' : 'lv-ok', { 'is-active': storeNoticeExpanded.missing }]" @click="storeNoticeSummary.missing_counter_code > 0 && (storeNoticeExpanded.missing = !storeNoticeExpanded.missing)">
          <div class="snp-num">{{ storeNoticeSummary.missing_counter_code }}</div>
          <div class="snp-label">POS 编码缺失</div>
          <i class="el-icon-arrow-down snp-arrow" :class="{ 'is-rotate': storeNoticeExpanded.missing }" />
        </div>
        <div class="snp-card" :class="[storeNoticeSummary.incomplete_org > 0 ? 'lv-warn' : 'lv-ok', { 'is-active': storeNoticeExpanded.incomplete }]" @click="storeNoticeSummary.incomplete_org > 0 && (storeNoticeExpanded.incomplete = !storeNoticeExpanded.incomplete)">
          <div class="snp-num">{{ storeNoticeSummary.incomplete_org }}</div>
          <div class="snp-label">组织架构字段不全</div>
          <i class="el-icon-arrow-down snp-arrow" :class="{ 'is-rotate': storeNoticeExpanded.incomplete }" />
        </div>
      </div>
      <div v-if="storeNoticeExpanded.duplicate && storeNoticeSummary.duplicate_counter_code > 0" class="snp-expand">
        <el-alert title="同一 POS 编码挂在多个 osm_store 下，会让生日漏斗 / POS 漏斗等按门店统计可能错位归属。建议合并或清理重复门店。" type="error" :closable="false" style="margin-bottom: 8px" />
        <el-table :data="storeNotices.duplicate_counter_code_list" size="mini" border max-height="260">
          <el-table-column prop="counter_code" label="POS 编码" width="120" align="center" />
          <el-table-column prop="count" label="门店数" width="80" align="center" />
          <el-table-column prop="store_names" label="重复门店名（| 分隔）" min-width="220" show-overflow-tooltip />
          <el-table-column prop="store_ids" label="store_ids" min-width="200" show-overflow-tooltip />
        </el-table>
      </div>
      <div v-if="storeNoticeExpanded.missing && storeNoticeSummary.missing_counter_code > 0" class="snp-expand">
        <el-alert :title="`下列门店没有 POS 编码（虚拟门店 / POS 未下发），不会进入 POS / 生日漏斗统计。仅展示最近创建的 ${storeNotices.missing_counter_code_list.length} 条${storeNotices.missing_counter_code_truncated ? '（截断中，全量请用导出）' : ''}`" type="warning" :closable="false" style="margin-bottom: 8px" />
        <el-table :data="storeNotices.missing_counter_code_list" size="mini" border max-height="260">
          <el-table-column prop="name" label="门店名" min-width="180" show-overflow-tooltip />
          <el-table-column prop="create_at" label="创建时间" width="160" align="center" />
          <el-table-column prop="id" label="ID" min-width="200" show-overflow-tooltip />
        </el-table>
      </div>
      <div v-if="storeNoticeExpanded.incomplete && storeNoticeSummary.incomplete_org > 0" class="snp-expand">
        <el-alert :title="`下列门店缺失关键组织架构字段（品牌 / 战区 / 大区），会让组织架构筛选下拉漏门店、报表分组错位。仅展示前 ${storeNotices.incomplete_org_list.length} 条${storeNotices.incomplete_org_truncated ? '（截断中）' : ''}`" type="warning" :closable="false" style="margin-bottom: 8px" />
        <el-table :data="storeNotices.incomplete_org_list" size="mini" border max-height="260">
          <el-table-column prop="name" label="门店名" min-width="180" show-overflow-tooltip />
          <el-table-column prop="counter_code" label="POS 编码" width="120" align="center">
            <template slot-scope="{ row }">
              <span v-if="row.counter_code">{{ row.counter_code }}</span>
              <span v-else style="color: #c0c4cc">-</span>
            </template>
          </el-table-column>
          <el-table-column label="缺失字段" min-width="220">
            <template slot-scope="{ row }">
              <el-tag v-for="f in row.missing_fields" :key="f" size="mini" type="danger" style="margin-right: 4px">{{ f }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div v-if="storeNoticeExpanded.unbound_wecom && storeNoticeSummary.unbound_wecom > 0" class="snp-expand">
        <el-alert title="未关联企微部门的门店，无法在企微部门页通过组织树看到，也无法享受按部门维度的报表归集。请到「企业微信 → 部门管理」逐家手动绑定（或开启自动匹配）。" type="info" :closable="false" />
      </div>
    </div>

    <xt-table-page
      ref="tableRef"
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      table-title="门店列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :show-page-size="false"
      @on-change="getData"
      @on-reset="onResetSlotFilters"
    >
      <template slot="tableHeaderRight">
        <!-- ISSUE-111 门店状态筛选已移至顶部「筛选查询」区（columns 中 status 字段，searchable: true） -->
        <el-select
          v-model="searchForm.sortBrand"
          class="search"
          size="mini"
          placeholder="组织架构-品牌"
          clearable
          @change="getSelectData1($event, 'sortChannelList')"
        >
          <el-option v-for="ele in sortBrandList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
        </el-select>
        <!-- 渠道 -->
        <el-select
          v-model="searchForm.sortChannel"
          class="search"
          size="mini"
          placeholder="组织架构-渠道"
          clearable
          @change="getSelectData1($event, 'sortSellGroupList')"
        >
          <el-option v-for="ele in sortChannelList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
        </el-select>
        <!-- 战区/销售部 -->
        <el-select
          v-model="searchForm.sortSellGroup"
          class="search"
          size="mini"
          placeholder="组织架构-战区/销售部"
          clearable
          @change="getSelectData1($event, 'sortRegionList')"
        >
          <el-option v-for="ele in sortSellGroupList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
        </el-select>
        <!-- 大区 -->
        <el-select
          v-model="searchForm.sortRegion"
          class="search"
          size="mini"
          placeholder="组织架构-大区"
          clearable
          @change="getSelectData1($event, 'sortProvinceList')"
        >
          <el-option v-for="ele in sortRegionList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
        </el-select>
        <!-- 省份 -->
        <el-select
          v-model="searchForm.sortProvince"
          class="search"
          size="mini"
          placeholder="组织架构-省份"
          clearable
          @change="getSelectData1($event, 'sortCityGroupList')"
        >
          <el-option v-for="ele in sortProvinceList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
        </el-select>
        <!-- 城市组 -->
        <el-select
          v-model="searchForm.sortCityGroup"
          class="search1"
          size="mini"
          placeholder="组织架构-城市组"
          clearable
          @change="getSelectData1($event, 'sortCityList')"
        >
          <el-option v-for="ele in sortCityGroupList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
        </el-select>
        <!-- 城市 -->
        <el-select
          v-model="searchForm.sortCity"
          class="search"
          size="mini"
          placeholder="组织架构-城市"
          clearable
          @change="getSelectData1($event, 'sortStoreGroupList')"
        >
          <el-option v-for="ele in sortCityList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
        </el-select>
        <!-- 门店组 -->
        <el-select
          v-model="searchForm.sortStoreGroup"
          class="search"
          size="mini"
          placeholder="组织架构-门店组"
          clearable
          @change="getSelectData1($event, 'sortHeadOfficeList')"
        >
          <el-option v-for="ele in sortStoreGroupList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
        </el-select>
        <!-- 总店 -->
        <el-select
          v-model="searchForm.sortHeadOffice"
          class="search"
          size="mini"
          placeholder="组织架构-总店"
          clearable
          @change="getSelectData1($event, 'sortBranchGroupList')"
        >
          <el-option v-for="ele in sortHeadOfficeList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
        </el-select>
        <!-- 分店组 -->
        <el-select v-model="searchForm.sortBranchGroup" class="search1" size="mini" placeholder="组织架构-分店组" clearable>
          <el-option v-for="ele in sortBranchGroupList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
        </el-select>
        <el-button size="mini" type="primary" @click="addstore">新增虚拟门店</el-button>
        <el-button size="mini" type="primary" @click="onExport">导出数据</el-button>
        <el-button size="mini" type="warning" icon="el-icon-position" @click="openReportDialog">定位错误上报记录</el-button>
        <!-- [POS-NAME-REFRESH 2026-05-20] 全量刷新已绑定线下门店的 POS 名称 + offline_* 元数据（先 dry_run 预览） -->
        <el-button
          size="mini"
          type="success"
          icon="el-icon-refresh"
          :loading="refreshPreviewDialog.loading && refreshPreviewDialog.mode === 'all'"
          :disabled="refreshPreviewDialog.visible"
          @click="onRefreshAllPos"
        >刷新POS门店名称</el-button>
      </template>
    </xt-table-page>
    <AddStore ref="storeRef" :title="title" :is-show-footer="isShowFooter" @on-success="getDatas" />
    <!-- 绑定组织架构 -->
    <el-dialog
      :visible.sync="sortDialog"
      width="700px"
      custom-class="dialog"
      title="绑定组织架构"
      @close="clearForm('sortRef')"
    >
      <el-form
        ref="sortRef"
        v-loading="formLoading"
        label-position="top"
        label-width="110px"
        :model="sortForm"
        :rules="rules"
      >
        <el-form-item label="门店名称">
          <div>{{ rowData.name }}</div>
        </el-form-item>
        <el-form-item label="组织架构-品牌" prop="sortBrand">
          <el-select
            v-model="sortForm.sortBrand"
            style="width: 100%"
            size="small"
            placeholder="请选择组织架构-品牌"
            @change="getSelectData($event, 'sortChannelList')"
          >
            <el-option v-for="ele in sortBrandList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="组织架构-渠道" prop="sortChannel">
          <el-select
            v-model="sortForm.sortChannel"
            style="width: 100%"
            size="small"
            placeholder="请选择组织架构-渠道"
            @change="getSelectData($event, 'sortSellGroupList')"
          >
            <el-option v-for="ele in sortChannelList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="组织架构-战区/销售部" prop="sortSellGroup">
          <el-select
            v-model="sortForm.sortSellGroup"
            style="width: 100%"
            size="small"
            placeholder="请选择组织架构-战区/销售部"
            @change="getSelectData($event, 'sortRegionList')"
          >
            <el-option v-for="ele in sortSellGroupList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="组织架构-大区" prop="sortRegion">
          <el-select
            v-model="sortForm.sortRegion"
            style="width: 100%"
            size="small"
            placeholder="请选择组织架构-大区"
            @change="getSelectData($event, 'sortProvinceList')"
          >
            <el-option v-for="ele in sortRegionList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="组织架构-省份" prop="sortProvince">
          <el-select
            v-model="sortForm.sortProvince"
            style="width: 100%"
            size="small"
            placeholder="请选择组织架构-省份"
            @change="getSelectData($event, 'sortCityGroupList')"
          >
            <el-option v-for="ele in sortProvinceList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="组织架构-城市组" prop="sortCityGroup">
          <el-select
            v-model="sortForm.sortCityGroup"
            style="width: 100%"
            size="small"
            placeholder="请选择组织架构-城市组"
            @change="getSelectData($event, 'sortCityList')"
          >
            <el-option v-for="ele in sortCityGroupList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="组织架构-城市" prop="sortCity">
          <el-select
            v-model="sortForm.sortCity"
            style="width: 100%"
            size="small"
            placeholder="请选择组织架构-城市"
            @change="getSelectData($event, 'sortStoreGroupList')"
          >
            <el-option v-for="ele in sortCityList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="组织架构-门店组" prop="sortStoreGroup">
          <el-select
            v-model="sortForm.sortStoreGroup"
            style="width: 100%"
            size="small"
            placeholder="请选择组织架构-门店组"
            @change="getSelectData($event, 'sortHeadOfficeList')"
          >
            <el-option v-for="ele in sortStoreGroupList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="组织架构-总店" prop="sortHeadOffice">
          <el-select
            v-model="sortForm.sortHeadOffice"
            style="width: 100%"
            size="small"
            placeholder="请选择组织架构-总店"
            @change="getSelectData($event, 'sortBranchGroupList')"
          >
            <el-option v-for="ele in sortHeadOfficeList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="组织架构-分店组" prop="sortBranchGroup">
          <el-select v-model="sortForm.sortBranchGroup" style="width: 100%" size="small" placeholder="请选择组织架构-分店组">
            <el-option v-for="ele in sortBranchGroupList" :key="ele.id" :label="ele.sortName" :value="ele.id" />
          </el-select>
        </el-form-item>
        <!-- <el-form-item label="组织架构" prop="sort">
          <el-cascader
            ref="cascaderRef"
            style="width: 100%"
            v-model="sortForm.sort"
            :options="dataTree"
            :props="defaultProps"
            clearable
          ></el-cascader>
        </el-form-item> -->
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="sortDialog = false">取 消</el-button>
        <el-button size="mini" type="primary" :loading="btnLoading" @click="submit">确 定</el-button>
      </span>
    </el-dialog>
    <!-- 绑定线下门店 -->
    <el-dialog
      :visible.sync="offlineStoreDialog"
      width="700px"
      custom-class="dialog offlineDialog"
      title="绑定线下门店"
      @close="clearForm('offlineStoreRef')"
    >
      <el-form
        ref="offlineStoreRef"
        v-loading="formLoading"
        label-position="top"
        label-width="110px"
        :model="offlineStoreForm"
        :rules="offlineStoreRules"
      >
        <el-form-item label="是否有线下门店" prop="storeType">
          <el-radio-group v-model="offlineStoreForm.storeType">
            <el-radio label="1"> 否 </el-radio>
            <el-radio label="2"> 是 </el-radio>
          </el-radio-group>
        </el-form-item>
        <template v-if="offlineStoreForm.storeType == 2">
          <el-form-item label="线下门店名称" prop="counterName">
            <el-input v-model="offlineStoreForm.counterName" placeholder="输入线下门店ID后自动填入" readonly class="counter-name-readonly" size="small" />
          </el-form-item>
          <el-form-item label="线下门店ID" prop="counterCode">
            <el-input v-model="offlineStoreForm.counterCode" placeholder="请输入线下门店ID" :disabled="posLookupLoading" size="small" @blur="onCounterCodeBlur" />
          </el-form-item>
          <!-- ISSUE-152 N3：与 storeReport selectlist L817-826 文案对齐（"是/否"+"线下实体门店" 双语义补充） -->
          <el-alert
            v-if="dupCheckResult && dupCheckResult.duplicates && dupCheckResult.duplicates.length"
            type="error"
            :closable="false"
            show-icon
            style="margin: 10px 0;"
          >
            <template slot="title">
              <strong>该 POS 门店已被绑定，不能重复绑定：</strong>
              <ul style="margin: 6px 0 0 0; padding-left: 20px;">
                <li v-for="d in dupCheckResult.duplicates" :key="d.id">
                  小程序门店：<b>{{ d.name }}</b> ·
                  状态：{{ statusLabel(d.status) }} ·
                  {{ d.is_offline == 1 ? '是' : '否' }}（线下实体门店） ·
                  {{ d.type == 1 ? '实体' : '虚拟' }}
                </li>
              </ul>
            </template>
          </el-alert>
          <el-alert
            v-else-if="dupCheckResult && !dupCheckResult.posFound"
            type="warning"
            :closable="false"
            show-icon
            title="POS 系统未找到该门店ID，请核对后重试"
            style="margin: 10px 0;"
          />
        </template>
      </el-form>
      <div class="demo-drawer__footer">
        <el-button size="mini" @click="offlineStoreDialog = false">取 消</el-button>
        <el-button size="mini" type="primary" :loading="btnLoading || posLookupLoading" :disabled="posLookupLoading" @click="saveOfflineStore">确 定</el-button>
      </div>
    </el-dialog>
    <GuideRecord ref="guideRef" />

    <!-- ISSUE-111 切换门店状态弹窗 -->
    <el-dialog
      :visible.sync="changeStatusDialog"
      width="460px"
      custom-class="change-status-dialog"
      title="切换门店状态"
      :close-on-click-modal="false"
    >
      <el-form label-width="120px" size="small">
        <el-form-item label="门店名称">
          <span class="status-store-name">{{ changeStatusForm.name }}</span>
        </el-form-item>
        <el-form-item label="当前状态">
          <el-tag :type="statusTagType(changeStatusForm.currentStatus)" size="small">
            {{ statusLabel(changeStatusForm.currentStatus) }}
          </el-tag>
        </el-form-item>
        <el-form-item label="切换为" required>
          <el-select v-model="changeStatusForm.targetStatus" style="width: 100%" placeholder="请选择目标状态">
            <el-option
              v-for="item in changeStatusTargetOptions"
              :key="`t-${item.value}`"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="changeStatusDialog = false">取 消</el-button>
        <el-button size="mini" type="primary" :loading="changeStatusLoading" @click="submitChangeStatus">确 定</el-button>
      </span>
    </el-dialog>

    <!-- 门店详情抽屉 -->
    <el-drawer
      :visible.sync="detailDrawer"
      direction="rtl"
      size="480px"
      title="门店详情"
      :wrapper-closable="false"
      :destroy-on-close="true"
      custom-class="store-detail-drawer"
    >
      <div v-loading="detailLoading" class="detail-content">
        <div class="detail-section">
          <div class="detail-label">门店名称</div>
          <div class="detail-value">{{ detailForm.name }}</div>
        </div>

        <div class="detail-section">
          <div class="detail-label">门头照</div>
          <img v-if="detailForm.headimage" :src="detailForm.headimage" class="detail-image" alt="门头照">
          <div v-else class="detail-value">暂无图片</div>
        </div>

        <div class="detail-section">
          <div class="detail-label">缩略图</div>
          <img v-if="detailForm.thumbimage" :src="detailForm.thumbimage" class="detail-image" alt="缩略图">
          <div v-else class="detail-value">暂无图片</div>
        </div>

        <div class="detail-section">
          <div class="detail-label">关联POS门店</div>
          <div v-if="detailForm.counterCode" class="pos-info">
            <el-tag type="success" size="small">已关联</el-tag>
            <span class="pos-detail">{{ detailForm.counterName }} ({{ detailForm.counterCode }})</span>
          </div>
          <div v-else class="pos-info">
            <el-tag type="info" size="small">暂未关联</el-tag>
          </div>
        </div>

        <div class="detail-section">
          <div class="detail-label">线下实体门店</div>
          <el-tag v-if="detailForm.isOffline === 1" type="success" size="small">是</el-tag>
          <el-tag v-else type="info" size="small">否</el-tag>
        </div>

        <div class="detail-section">
          <div class="detail-label">经纬度</div>
          <div class="detail-value detail-latlng">
            <template v-if="detailForm.lat && detailForm.lng">
              <i class="el-icon-map-location" />
              <span>{{ detailForm.lat }}, {{ detailForm.lng }}</span>
            </template>
            <span v-else>--</span>
          </div>
          <div v-if="detailForm.lat && detailForm.lng" class="map-preview-link">
            <el-button type="text" size="small" @click="openMapLink(detailForm)">
              <i class="el-icon-location" /> 在腾讯地图中查看
            </el-button>
          </div>
        </div>
      </div>

      <div class="detail-footer">
        <el-button size="small" @click="detailDrawer = false">关 闭</el-button>
      </div>
    </el-drawer>

    <!-- 地图预览弹窗 -->
    <el-dialog
      :visible.sync="mapDialogVisible"
      :title="mapRow ? mapRow.name + ' - 位置预览' : '位置预览'"
      width="660px"
      :close-on-click-modal="false"
      custom-class="map-dialog"
    >
      <div v-if="mapRow" class="map-content">
        <div class="map-info">
          <div class="map-info-item">
            <span class="map-info-label">经度：</span>
            <span>{{ mapRow.lng }}</span>
          </div>
          <div class="map-info-item">
            <span class="map-info-label">纬度：</span>
            <span>{{ mapRow.lat }}</span>
          </div>
          <div v-if="mapRow.address" class="map-info-item">
            <span class="map-info-label">地址：</span>
            <span>{{ mapRow.address }}</span>
          </div>
        </div>
        <div class="map-actions">
          <el-button type="primary" size="small" @click="openMapLink()">
            <i class="el-icon-position" /> 在腾讯地图中打开
          </el-button>
        </div>
      </div>
    </el-dialog>

    <!-- 定位错误上报弹窗 -->
    <el-dialog
      :visible.sync="reportDialogVisible"
      title="门店定位错误上报"
      width="1140px"
      :close-on-click-modal="false"
      custom-class="report-dialog"
      @open="fetchReportList"
    >
      <div class="report-filter">
        <el-select v-model="reportFilter.status" placeholder="状态" size="small" clearable style="width: 120px; margin-right: 10px;" @change="fetchReportList">
          <el-option label="待处理" value="pending" />
          <el-option label="已处理" value="approved" />
        </el-select>
        <el-select v-model="reportFilter.reportType" placeholder="类型" size="small" clearable style="width: 120px;" @change="fetchReportList">
          <el-option label="位置纠错" value="location" />
          <el-option label="地址修正" value="address" />
          <el-option label="门头照" value="headimage" />
          <el-option label="其他" value="other" />
        </el-select>
      </div>
      <el-table v-loading="reportLoading" :data="reportList" border size="small" max-height="450" empty-text="暂无上报记录">
        <el-table-column prop="store_name" label="门店名称" min-width="150" show-overflow-tooltip />
        <el-table-column label="类型" width="90" align="center">
          <template slot-scope="{ row }">{{ reportTypeMap[row.report_type] || row.report_type }}</template>
        </el-table-column>
        <el-table-column label="上报坐标" width="200" align="center">
          <template slot-scope="{ row }">
            <template v-if="row.reported_lat && row.reported_lng">
              {{ row.reported_lat }}, {{ row.reported_lng }}
              <a :href="`https://apis.map.qq.com/uri/v1/marker?marker=coord:${row.reported_lat},${row.reported_lng};title:${encodeURIComponent(row.store_name || '')}&referer=osmadmin`" target="_blank" class="map-link"><i class="el-icon-map-location" /></a>
            </template>
            <span v-else style="color: #c0c4cc">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="140" show-overflow-tooltip />
        <el-table-column label="图片" width="80" align="center">
          <template slot-scope="{ row }">
            <el-image v-if="row.images" :src="row.images.split(',')[0]" :preview-src-list="row.images.split(',')" fit="cover" style="width: 32px; height: 32px; border-radius: 4px; cursor: pointer;" />
            <span v-else style="color: #c0c4cc">-</span>
          </template>
        </el-table-column>
        <el-table-column label="上报人 / 时间" width="150" align="center">
          <template slot-scope="{ row }">
            <div>{{ row.report_by_name || '-' }}</div>
            <div style="color: #909399; font-size: 12px; line-height: 1.4">{{ row.create_at }}</div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="80" align="center">
          <template slot-scope="{ row }">
            <el-tag :type="row.status === 'pending' ? 'warning' : 'success'" size="mini">
              {{ row.status === 'pending' ? '待处理' : '已处理' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" align="center" fixed="right">
          <template slot-scope="{ row }">
            <el-tag v-if="row.status === 'pending'" size="small" type="warning" class="action-tag" @click.native="markReportDone(row)">标记处理</el-tag>
            <el-tag v-else size="small" type="info" effect="plain">已处理</el-tag>
            <el-tag v-if="row.reported_lat && row.reported_lng" size="small" type="primary" class="action-tag" style="margin-left: 4px" @click.native="applyReportCoord(row)">覆盖坐标</el-tag>
          </template>
        </el-table-column>
      </el-table>
      <div style="text-align: right; margin-top: 12px;">
        <el-pagination
          small
          background
          layout="total, prev, pager, next"
          :total="reportTotal"
          :page-size="reportPageSize"
          :current-page.sync="reportPage"
          @current-change="fetchReportList"
        />
      </div>
    </el-dialog>

    <!-- [POS-NAME-REFRESH 2026-05-20] POS 名称刷新预览弹窗（左右分栏对比） -->
    <el-dialog
      :visible.sync="refreshPreviewDialog.visible"
      :title="refreshPreviewDialogTitle"
      width="80%"
      top="6vh"
      :close-on-click-modal="false"
      custom-class="pos-refresh-preview-dialog"
    >
      <div v-if="refreshPreviewDialog.loading" v-loading="true" element-loading-text="正在调 POS 拉取最新数据..." style="height: 200px" />
      <template v-else>
        <el-alert
          v-if="refreshPreviewDialog.mode === 'all'"
          :title="`共扫描 ${refreshPreviewDialog.summary.total} 家已绑定线下门店，POS 命中 ${refreshPreviewDialog.summary.pos_found} 家，其中 ${refreshPreviewDialog.summary.changed_stores} 家需要更新（涉及 ${refreshPreviewDialog.summary.changed_fields_total} 项字段差异）`"
          type="info"
          :closable="false"
          style="margin-bottom: 12px"
        />
        <el-alert
          v-else
          :title="`门店：${refreshPreviewDialog.summary.store_name}（${refreshPreviewDialog.summary.counter_code}），${refreshPreviewDialog.summary.changed_fields_total || 0} 项字段将变更`"
          :type="refreshPreviewDialog.previewRows.length > 0 ? 'warning' : 'success'"
          :closable="false"
          style="margin-bottom: 12px"
        />

        <div v-if="refreshPreviewDialog.previewRows.length === 0" style="text-align: center; color: #67c23a; padding: 24px 0">
          <i class="el-icon-success" style="font-size: 28px" />
          <div style="margin-top: 8px">所有字段已与 POS 一致，无需刷新</div>
        </div>

        <!-- 一家店一行：左右分栏对比；多字段差异在同行内堆叠 -->
        <el-table
          v-else
          :data="refreshPreviewDialog.previewRows"
          size="mini"
          border
          :row-style="{ verticalAlign: 'top' }"
        >
          <el-table-column prop="store_name" label="门店名称" min-width="160" show-overflow-tooltip />
          <el-table-column prop="counter_code" label="POS 编码" width="110" align="center" />
          <el-table-column label="变更项" width="90" align="center">
            <template slot-scope="{ row }">
              <el-tag size="mini" type="warning">{{ row.changed_count }} 项</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="当前值（本地）" min-width="240">
            <template slot-scope="{ row }">
              <div v-for="f in row.changed_fields" :key="`${f.key}-old`" class="pos-diff-line">
                <span class="pos-diff-key">{{ f.label }}</span>
                <span v-if="f.old !== null && f.old !== ''" class="pos-diff-old">{{ f.old }}</span>
                <span v-else class="pos-diff-empty">（空）</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="" width="36" align="center">
            <template slot-scope="{}">
              <i class="el-icon-right" style="color: #409eff; font-size: 18px" />
            </template>
          </el-table-column>
          <el-table-column label="POS 新值（即将写入）" min-width="240">
            <template slot-scope="{ row }">
              <div v-for="f in row.changed_fields" :key="`${f.key}-new`" class="pos-diff-line">
                <span class="pos-diff-key">{{ f.label }}</span>
                <span v-if="f.new !== null && f.new !== ''" class="pos-diff-new">{{ f.new }}</span>
                <span v-else class="pos-diff-empty">（清空）</span>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </template>

      <span slot="footer" class="dialog-footer">
        <el-button size="small" @click="refreshPreviewDialog.visible = false">取消</el-button>
        <el-button
          size="small"
          type="primary"
          :loading="refreshPreviewDialog.committing"
          :disabled="refreshPreviewDialog.loading || refreshPreviewDialog.previewRows.length === 0"
          @click="onConfirmRefresh"
        >
          {{ refreshPreviewDialog.previewRows.length === 0 ? '无需刷新' : `确认刷新（${refreshPreviewDialog.previewRows.length} 家门店 · ${refreshPreviewDialog.summary.changed_fields_total || 0} 项字段）` }}
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import subapi from '@/api/subapi'
import mrzzapi from '@/api/mrzzapi'
import XtTablePage from '_c/XtTablePage/index'
import AddStore from './addStore.vue'
import GuideRecord from './guideRecord.vue'
import UpAvatar from '_c/xtComps/xUpAvatar'
import { exportData, formatDateTime, filterForm } from '@/utils/utils'
export default {
  components: { XtTablePage, AddStore, GuideRecord, UpAvatar },
  data() {
    return {
      defaultHeadimage: 'https://osm-content-miniapp.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/220559d8-d319-4e95-827e-d38b844d1f48.png',
      defaultThumbimage: 'https://osm-content-miniapp.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/50b6b6da-b432-40db-a9d2-33c4d6d7630c.png',
      title: '',
      total: 0,
      id: '',
      datas: [],
      dataTree: [],
      routeData: { name: 'storeManage_storeReport_index' },
      contributeDetailDialog: false, // 投稿详情弹窗
      searchForm: {
        // ISSUE-111 门店状态筛选（默认"全部门店"，即 status='all' sentinel，发请求时删除 status）
        status: 'all',
        // ISSUE-148 进入页默认筛选三件套（与 status='all' 组合 = 「全部 / 虚拟门店 / 有百货秉坤专柜 / 线下实体」）：
        // 类型用 number 与 selectlist value 严格对齐（type/storeType/isOffline selectlist value 是 number；
        // status 用 string 因其 selectlist value 是 string '1'/'0'/'3'/'all'）。
        // tableRef.vars 缺这些 key 时本兜底生效，URL 显式 query 仍优先（XtTablePage.created 先解析 URL 灌入 vars，
        // mounted 注入只在 vars 为 falsy 时补默认值；getData merge 顺序 { ...searchForm, ...vars } vars 也胜出）。
        type: 2,
        storeType: 2,
        isOffline: 1,
        sortChannel: '',
        sortSellGroup: '',
        sortRegion: '',
        sortProvince: '',
        sortCityGroup: '',
        sortCity: '',
        sortStoreGroup: '',
        sortHeadOffice: '',
        sortBranchGroup: ''
      },
      pageOpitons: {
        currpage: 1,
        pagesize: 10
      },
      // ISSUE-111 门店状态枚举（与 osm_store.status + NearbyStore.php $statusMap 对齐）
      // 数据库实际分布：0=已关闭(15627) / 1=正常(365) / 3=待审核(5)
      // 2=已删除由 del_flag 表达，列表已过滤，故不展示
      storeStatusOptions: [
        { label: '正常门店', value: '1' },
        { label: '已关闭', value: '0' },
        { label: '待审核', value: '3' },
        { label: '全部状态', value: '' }
      ],
      // ISSUE-111 切换门店状态弹窗
      changeStatusDialog: false,
      changeStatusLoading: false,
      changeStatusForm: {
        id: '',
        name: '',
        currentStatus: '',
        targetStatus: '1'
      },
      offlineStoreForm: {
        storeType: '1',
        counterCode: '',
        counterName: ''
      },
      offlineStoreDialog: false, // 线下门店弹窗
      dupCheckResult: null, // ISSUE-152 lookup 结果 { posFound, posName, duplicates }
      posLookupLoading: false, // ISSUE-152 lookup 进行中标志
      sortBrandList: [], // 品牌
      sortChannelList: [], // 渠道
      sortSellGroupList: [], // 战区/销售部
      sortRegionList: [], // 大区
      sortProvinceList: [], // 省份
      sortCityGroupList: [], // 城市组
      sortCityList: [], // 城市
      sortStoreGroupList: [], // 门店组
      sortHeadOfficeList: [], // 总店
      sortBranchGroupList: [], // 分店组
      defaultProps: {
        checkStrictly: true,
        children: 'children',
        label: 'sortName',
        value: 'id'
      },
      dialogTitle: '',
      currentKey: '',
      expandedKey: [],
      checkedKey: [],
      sortForm: {
        sortHeadquarters: '4fe0542e011246cabbfb9ea1ba590266',
        sortChannel: '',
        sortSellGroup: '',
        sortRegion: '',
        sortProvince: '',
        sortCityGroup: '',
        sortCity: '',
        sortStoreGroup: '',
        sortHeadOffice: '',
        sortBranchGroup: ''
      },
      rowData: {}, // 当前行数据
      btnLoading: false,
      sortDialog: false, // 组织架构
      isShowFooter: false,
      formLoading: false, //
      offlineStoreRules: {
        storeType: [{ required: true, message: '请选择是否绑定线下门店' }],
        counterCode: [{ required: true, message: '请输入线下门店ID' }],
        counterName: [{ required: true, message: '请输入线下门店名称' }]
      },
      rules: {
        sortBrand: [{ required: true, message: '请选择组织架构-品牌' }],
        sortChannel: [{ required: true, message: '请选择组织架构-渠道' }],
        sortSellGroup: [{ required: true, message: '请选择组织架构-战区/销售部' }],
        sortRegion: [{ required: true, message: '请选择组织架构-大区' }],
        sortProvince: [{ required: true, message: '请选择组织架构-省份' }],
        sortCityGroup: [{ required: true, message: '请选择组织架构-城市组' }],
        sortCity: [{ required: true, message: '请选择组织架构-城市' }]
        // sortStoreGroup:   [{ required: true, message: "请选择组织架构-门店组" }],
        // sortHeadOffice:   [{ required: true, message: "请选择组织架构-总店" }],
        // sortBranchGroup:  [{ required: true, message: "请选择组织架构-分店组" }],
      },
      mapStatus: {
        0: '关闭',
        1: '开启',
        2: '删除'
      },
      // 门店详情抽屉
      detailDrawer: false,
      detailLoading: false,
      detailSaving: false,
      detailForm: {
        id: '',
        headimage: '',
        thumbimage: '',
        lat: '',
        lng: '',
        isOffline: 1
      },
      // 地图预览弹窗
      mapDialogVisible: false,
      mapRow: null,
      // 定位上报弹窗
      reportDialogVisible: false,
      reportLoading: false,
      reportList: [],
      reportTotal: 0,
      reportPage: 1,
      reportPageSize: 10,
      reportFilter: { status: '', reportType: '' },
      reportTypeMap: { location: '位置纠错', address: '地址修正', headimage: '门头照', other: '其他' },
      // 图片预览列表（el-image preview 使用）
      previewSrcList: [],
      // 运营自检 notices
      storeNoticesLoading: false,
      storeNotices: {},
      storeNoticeSummary: null,
      storeNoticeExpanded: { unbound_wecom: false, duplicate: false, missing: false, incomplete: false },
      // [POS-NAME-REFRESH 2026-05-20] 预览弹窗状态
      refreshPreviewDialog: {
        visible: false,
        mode: '', // 'all' | 'one'
        loading: false, // dry_run 拉取中
        committing: false, // 真正写库中
        summary: {}, // 全量: {total,pos_found,changed_stores} / 单店: {store_name,counter_code,store_id}
        diffs: [], // 原始 diffs（保留 store_id 用于真改时定位）
        previewRows: [] // flatten 后的字段级 diff（仅 changed=1）
      }
    }
  },
  computed: {
    storeNoticeTotal() {
      const s = this.storeNoticeSummary || {}
      return (s.unbound_wecom || 0) + (s.duplicate_counter_code || 0) + (s.missing_counter_code || 0) + (s.incomplete_org || 0)
    },
    // ISSUE-111 切换状态弹窗目标选项（排除"全部"占位）
    changeStatusTargetOptions() {
      return this.storeStatusOptions.filter(item => item.value !== '')
    },
    // [POS-NAME-REFRESH 2026-05-20] 预览弹窗标题
    refreshPreviewDialogTitle() {
      const d = this.refreshPreviewDialog
      if (d.mode === 'all') return '刷新POS门店名称 · 全量预览'
      if (d.mode === 'one') return `刷新POS门店名称 · 单店预览（${d.summary.store_name || ''}）`
      return '刷新POS门店名称 · 预览'
    },
    columns() {
      const arr = [
        {
          title: '店铺名称',
          key: 'name',
          minWidth: 200,
          align: 'center',
          fixed: 'left',
          showOverflowTooltip: true,
          searchable: true
        },
        {
          // ISSUE-111 门店状态：筛选区 + 表格列双展示
          // 表格列复用 statusLabel / statusTagType（约 L1755-1762），禁止新建第 5 处状态字典
          title: '门店状态',
          key: 'status',
          width: 100,
          align: 'center',
          searchable: true,
          // ISSUE-111 "全部"使用 sentinel 'all' 而非空字符串：
          // XtTablePage.makeData() 用 `if (this.vars[s])` falsy 检查会吞掉 ''，
          // 导致 status 字段从未传到父组件。改用 'all' truthy 字符串保证字段透传，
          // 并与 searchForm / mounted / reset 的默认"全部门店"语义保持一致，
          // 在 getData 里识别 'all' 后从请求 params 中 delete status，让后端不加 WHERE 过滤。
          selectlist: [
            { name: '全部', value: 'all' },
            { name: '已关闭', value: '0' },
            { name: '正常门店', value: '1' },
            { name: '待审核', value: '3' }
          ],
          render: (h, params) => {
            const val = String(params.row.status ?? '')
            return h(
              'el-tag',
              {
                props: {
                  type: this.statusTagType(val),
                  size: 'mini'
                }
              },
              this.statusLabel(val)
            )
          }
        },
        {
          title: '门头照',
          key: 'headimage',
          width: 140,
          align: 'center',
          formatter: function(row) {
            const url = row.headimage || 'https://osm-content-miniapp.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/220559d8-d319-4e95-827e-d38b844d1f48.png'
            return `<img loading="lazy" src="${url}" style="width:120px;height:68px;object-fit:contain;border-radius:4px;" />`
          }
        },
        {
          title: '缩略图',
          key: 'thumbimage',
          width: 140,
          align: 'center',
          formatter: function(row) {
            const url = row.thumbimage || 'https://osm-content-miniapp.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/50b6b6da-b432-40db-a9d2-33c4d6d7630c.png'
            return `<img loading="lazy" src="${url}" style="width:120px;height:68px;object-fit:contain;border-radius:4px;" />`
          }
        },
        {
          title: '位置',
          key: 'location',
          width: 100,
          align: 'center',
          render: (h, params) => {
            const { lat, lng } = params.row
            if (lat && lng) {
              return h('el-button', {
                props: { size: 'mini', type: 'text' },
                on: {
                  click: () => {
                    this.mapRow = params.row
                    this.mapDialogVisible = true
                  }
                }
              }, [
                h('i', { class: 'el-icon-location', style: { marginRight: '2px' }}),
                '查看'
              ])
            }
            return h('span', { style: { color: '#c0c4cc', fontSize: '12px' }}, '暂无')
          }
        },
        {
          title: '组织架构-总部',
          key: 'sortHeadquartersName',
          width: 120,
          align: 'center',
          formatter: function(row) {
            return row.sortHeadquartersName ? row.sortHeadquartersName : '暂无'
          }
        },
        {
          title: '组织架构-品牌',
          key: 'sortBrandName',
          width: 120,
          align: 'center',
          formatter: function(row) {
            return row.sortBrandName ? row.sortBrandName : '暂无'
          }
        },
        {
          title: '组织架构-渠道',
          key: 'sortChannelName',
          width: 120,
          align: 'center',
          formatter: function(row) {
            return row.sortChannelName ? row.sortChannelName : '暂无'
          }
        },
        {
          title: '组织架构-战区/销售部',
          key: 'sortSellGroupName',
          width: 120,
          align: 'center',
          formatter: function(row) {
            return row.sortSellGroupName ? row.sortSellGroupName : '暂无'
          }
        },
        {
          title: '组织架构-大区',
          key: 'sortRegionName',
          width: 120,
          align: 'center',
          formatter: function(row) {
            return row.sortRegionName ? row.sortRegionName : '暂无'
          }
        },
        {
          title: '组织架构-省份',
          key: 'sortProvinceName',
          width: 120,
          align: 'center',
          formatter: function(row) {
            return row.sortProvinceName ? row.sortProvinceName : '暂无'
          }
        },
        {
          title: '组织架构-城市组',
          key: 'sortCityGroupName',
          width: 130,
          align: 'center',
          formatter: function(row) {
            return row.sortCityGroupName ? row.sortCityGroupName : '暂无'
          }
        },
        {
          title: '组织架构-城市',
          key: 'sortCityName',
          width: 120,
          align: 'center',
          formatter: function(row) {
            return row.sortCityName ? row.sortCityName : '暂无'
          }
        },
        {
          title: '组织架构-门店组',
          key: 'sortStoreGroupName',
          width: 130,
          align: 'center',
          formatter: function(row) {
            return row.sortStoreGroupName ? row.sortStoreGroupName : '暂无'
          }
        },
        {
          title: '组织架构-总店',
          key: 'sortHeadOfficeName',
          width: 120,
          align: 'center',
          formatter: function(row) {
            return row.sortHeadOfficeName ? row.sortHeadOfficeName : '暂无'
          }
        },
        {
          title: '组织架构-分店组',
          key: 'sortBranchGroupName',
          width: 130,
          align: 'center',
          formatter: function(row) {
            return row.sortBranchGroupName ? row.sortBranchGroupName : '暂无'
          }
        },
        {
          title: '类型',
          key: 'type',
          width: 120,
          align: 'center',
          searchable: true,
          formatter: function(row) {
            return row.type == 1 ? '实体门店' : '虚拟门店'
          },
          selectlist: [
            {
              name: '实体门店',
              value: 1
            },
            {
              name: '虚拟门店',
              value: 2
            }
          ]
        },
        {
          title: '门店ID',
          key: 'relationId',
          minWidth: 120,
          align: 'center',
          sortable: true,
          searchable: true,
          formatter: function(row) {
            return row.relationId ? row.relationId : '暂无'
          }
        },
        {
          title: '是否有百货秉坤专柜门店',
          key: 'storeType',
          width: 120,
          align: 'center',
          searchable: true,
          selectlist: [
            {
              name: '否',
              value: 1
            },
            {
              name: '是',
              value: 2
            }
          ],
          formatter: function(row) {
            return row.storeType == 1 ? '否' : '是'
          }
        },
        {
          title: '线下实体门店',
          key: 'isOffline',
          width: 120,
          align: 'center',
          searchable: true,
          selectlist: [
            {
              name: '是',
              value: 1
            },
            {
              name: '否',
              value: 2
            }
          ],
          formatter: function(row) {
            return row.isOffline == 2
              ? '<span class="status-tag status-tag--danger">否</span>'
              : '<span class="status-tag status-tag--success">是</span>'
          }
        },
        {
          title: '百货秉坤专柜门店名称',
          key: 'counterName',
          width: 120,
          searchable: true,
          align: 'center'
        },
        {
          title: '百货秉坤专柜门店ID',
          key: 'counterCode',
          width: 120,
          searchable: true,
          align: 'center'
        },
        {
          title: '线下POS OrgId',
          key: 'offlineOrgId',
          width: 140,
          align: 'center',
          formatter: (row) => row.offlineOrgId || row.offline_org_id || '-'
        },
        {
          title: '线下POS渠道',
          key: 'offlineChannelName',
          width: 120,
          align: 'center',
          formatter: (row) => row.offlineChannelName || '-'
        },
        {
          title: '线下经营模式',
          key: 'offlineBusinessModel',
          width: 120,
          align: 'center',
          formatter: (row) => ({ direct: '直营', join: '加盟', ZK: '折扣' }[row.offlineBusinessModel] || row.offlineBusinessModel || '-')
        },
        {
          title: '线下POS状态',
          key: 'offlineStatus',
          width: 110,
          align: 'center',
          render: (h, params) => {
            const s = params.row.offlineStatus
            if (!s) return h('span', '-')
            return h('el-tag', { props: { size: 'mini', type: s === 'active' ? 'success' : 'danger' }}, s === 'active' ? '启用' : '停用')
          }
        },
        {
          title: '省份',
          key: 'province',
          minWidth: 120,
          align: 'center',
          showOverflowTooltip: true,
          searchable: false
        },
        {
          title: '城市',
          key: 'city',
          minWidth: 120,
          align: 'center',
          showOverflowTooltip: true,
          searchable: false
        },
        {
          title: '区',
          key: 'area',
          minWidth: 120,
          align: 'center',
          searchable: false
        },
        {
          title: '联系地址',
          key: 'address',
          minWidth: 200,
          align: 'center',
          showOverflowTooltip: true,
          searchable: false
        },
        {
          title: '联系人',
          key: 'linkman',
          minWidth: 120,
          align: 'center',
          searchable: false
        },
        {
          title: '联系电话',
          key: 'telephone',
          minWidth: 120,
          align: 'center',
          searchable: false
        },
        {
          title: '操作',
          key: 'handleBtn',
          width: 360,
          align: 'center',
          fixed: 'right',
          render: (h, params) => {
            let btns = []
            const btnDetail = h(
              'el-button',
              {
                props: {
                  size: 'mini',
                  type: 'text'
                },
                on: {
                  click: () => {
                    this.openDetailDrawer(params.row)
                  }
                }
              },
              '门店详情'
            )
            const btn = h(
              'el-button',
              {
                props: {
                  size: 'mini',
                  type: 'text'
                },
                on: {
                  click: () => {
                    this.rowData = params.row
                    this.sortDialog = true
                  }
                }
              },
              '部门架构绑定'
            )
            const btn0 = h(
              'el-button',
              {
                props: {
                  size: 'mini',
                  type: 'text'
                },
                on: {
                  click: () => {
                    this.unbindStore(params.row.id)
                  }
                }
              },
              '部门架构解绑'
            )
            const btn1 = h(
              'el-button',
              {
                props: {
                  size: 'mini',
                  type: 'text',
                  disabled: params.row.type == 1
                },
                on: {
                  click: () => {
                    if (params.row.type == 1) return
                    this.title = '编辑'
                    this.isShowFooter = false
                    this.$refs.storeRef.openDialog(params.row)
                  }
                }
              },
              '编辑'
            )
            const btn2 = h(
              'el-button',
              {
                props: {
                  size: 'mini',
                  type: 'text'
                },
                on: {
                  click: () => {
                    this.$refs.guideRef.openDialog({
                      shopId: params.row.relationId
                    })
                  }
                }
              },
              '门店导购'
            )
            const btn3 = h(
              'el-button',
              {
                props: {
                  size: 'mini',
                  type: 'text'
                },
                on: {
                  click: () => {
                    this.closeStore(params.row.id)
                  }
                }
              },
              '关闭门店'
            )
            const btn4 = h(
              'el-button',
              {
                props: {
                  size: 'mini',
                  type: 'text'
                },
                on: {
                  click: () => {
                    this.getStoreDetail(params.row.id)
                    this.offlineStoreForm.id = params.row.id
                    this.offlineStoreDialog = true
                  }
                }
              },
              '绑定线下门店'
            )
            // ISSUE-111 切换门店状态按钮
            const btn5 = h(
              'el-button',
              {
                props: {
                  size: 'mini',
                  type: 'text'
                },
                on: {
                  click: () => {
                    this.openChangeStatusDialog(params.row)
                  }
                }
              },
              '切换门店状态'
            )
            // [POS-NAME-REFRESH 2026-05-20] 单店刷新 POS 名称
            // 仅当门店绑定了线下门店（store_type=2 且 counter_code 非空）才显示该按钮
            const canRefreshPos = String(params.row.storeType) === '2' && !!(params.row.counterCode && String(params.row.counterCode).trim())
            let btn6 = null
            if (canRefreshPos) {
              btn6 = h(
                'el-button',
                {
                  props: {
                    size: 'mini',
                    type: 'text',
                    loading: !!params.row._refreshPosLoading
                  },
                  on: {
                    click: () => {
                      this.onRefreshOnePos(params.row)
                    }
                  }
                },
                '刷新POS'
              )
            }
            btns = [btnDetail, btn, btn0, btn1, btn2, btn3, btn4, btn5]
            if (btn6) btns.push(btn6)
            return h('div', btns)
          }
        }
      ]
      return arr
    }
  },
  created() {
    this.getTree()
  },
  mounted() {
    // ISSUE-111 默认 status='all'（首次进入 / reset 后均生效，发请求时删除 status）
    // ISSUE-148 同步补 type=2 / storeType=2 / isOffline=1 三件套作为进入页默认筛选条件
    //   组合语义 = 「全部门店 + 虚拟门店 + 有百货秉坤专柜 + 线下实体门店」
    // 浏览器刷新场景由 XtTablePage.created 内部 reload 检测处理（自动清 URL + 不还原 vars），
    // 这里只在 vars 当前 falsy 时才补默认值，保证 URL 显式 query 灌入的值（XtTablePage.created
    // 先于本 mounted 执行）能正常胜出 —— 譬如运营复制 ?status=0 的链接进入时 status 应保持 '0' 不被覆盖。
    this.$nextTick(() => {
      const tableRef = this.$refs.tableRef
      if (!tableRef || !tableRef.vars) return
      const defaults = { status: 'all', type: 2, storeType: 2, isOffline: 1 }
      Object.keys(defaults).forEach((key) => {
        const cur = tableRef.vars[key]
        // 仅当 vars 当前为空（undefined / '' / null）时注入默认值；
        // URL 显式给的 number 0 / string '0' 是 truthy 字符串 '0'，不会被吞。
        if (cur === undefined || cur === '' || cur === null) {
          this.$set(tableRef.vars, key, defaults[key])
        }
      })
    })
    this.fetchStoreNotices()
  },
  methods: {
    // 抽取当前生效的筛选条件（与 nearby_store/getAdminStoreList 同名同语义）
    buildNoticeFilterPayload() {
      // 优先用 pageOpitons（getData 已合并 searchForm + vars，已 strip 'all' sentinel）；
      // 首次进入 mounted 时 pageOpitons 还没初始化，回落到 searchForm 并手动 strip 'all'。
      const src = (this.pageOpitons && Object.keys(this.pageOpitons).length > 0)
        ? this.pageOpitons
        : { ...this.searchForm }
      const allowed = ['name', 'type', 'storeType', 'relationId', 'counterCode', 'counterName',
        'status', 'isOffline',
        'sortBrand', 'sortChannel', 'sortSellGroup', 'sortRegion', 'sortProvince',
        'sortCityGroup', 'sortCity', 'sortStoreGroup', 'sortHeadOffice', 'sortBranchGroup']
      const out = {}
      allowed.forEach(k => {
        const v = src[k]
        if (v === undefined || v === null || v === '' || v === 'all') return
        out[k] = v
      })
      return out
    },
    fetchStoreNotices(force = false) {
      this.storeNoticesLoading = true
      const payload = { ...this.buildNoticeFilterPayload(), force: force ? 1 : 0 }
      mrzzapi._z.wecom.getStoreReportNotices(payload).then(res => {
        this.storeNoticesLoading = false
        if (res && res.code === 200 && res.data) {
          this.storeNotices = res.data
          this.storeNoticeSummary = res.data.summary || null
        }
      }).catch(e => {
        this.storeNoticesLoading = false
        console.error('[fetchStoreNotices] failed', e)
      })
    },
    // [POS-NAME-REFRESH 2026-05-20] 把后端 diffs 聚合成「每家店一行」预览结构
    // 只保留 any_changed=1 的门店；同店多字段差异堆叠到 changed_fields 数组
    flattenDiffsToPreviewRows(diffs) {
      return (diffs || []).filter(d => d.any_changed).map(d => {
        const changed = (d.fields || []).filter(f => f.changed)
        return {
          store_id: d.id,
          store_name: d.store_name,
          counter_code: d.counter_code,
          changed_fields: changed,
          changed_count: changed.length
        }
      })
    },
    // [POS-NAME-REFRESH 2026-05-20] 全量刷新 - 第 1 步：dry_run 预览
    onRefreshAllPos() {
      this.refreshPreviewDialog = {
        visible: true, mode: 'all', loading: true, committing: false,
        summary: {}, diffs: [], previewRows: []
      }
      mrzzapi._z.bingkunStore.syncOrg({ dry_run: 1 }).then(res => {
        if (res && res.code === 1) {
          const d = res.data || {}
          const diffs = d.diffs || []
          const previewRows = this.flattenDiffsToPreviewRows(diffs)
          const changedFieldsTotal = previewRows.reduce((s, r) => s + r.changed_count, 0)
          this.refreshPreviewDialog.loading = false
          this.refreshPreviewDialog.diffs = diffs
          this.refreshPreviewDialog.previewRows = previewRows
          this.refreshPreviewDialog.summary = {
            total: d.total || 0,
            pos_found: d.pos_found || 0,
            changed_stores: previewRows.length,
            changed_fields_total: changedFieldsTotal
          }
        } else {
          this.refreshPreviewDialog.visible = false
          this.$message.error((res && res.msg) || '预览失败')
        }
      }).catch(e => {
        this.refreshPreviewDialog.visible = false
        console.error('[onRefreshAllPos preview] failed', e)
        this.$message.error('预览失败：' + (e && e.message ? e.message : '网络异常'))
      })
    },
    // [POS-NAME-REFRESH 2026-05-20] 单店刷新 - 第 1 步：dry_run 预览
    onRefreshOnePos(row) {
      if (!row || !row.id) return
      this.$set(row, '_refreshPosLoading', true)
      this.refreshPreviewDialog = {
        visible: true, mode: 'one', loading: true, committing: false,
        summary: { store_id: row.id, store_name: row.name, counter_code: row.counterCode },
        diffs: [], previewRows: []
      }
      mrzzapi._z.bingkunStore.refreshOneStore({ id: row.id, dry_run: 1 }).then(res => {
        this.$set(row, '_refreshPosLoading', false)
        if (res && res.code === 1) {
          const d = res.data || {}
          const singleDiff = {
            id: d.id,
            store_name: d.store_name,
            counter_code: d.counter_code,
            fields: d.fields || [],
            any_changed: d.any_changed
          }
          const previewRows = this.flattenDiffsToPreviewRows([singleDiff])
          const changedFieldsTotal = previewRows.reduce((s, r) => s + r.changed_count, 0)
          this.refreshPreviewDialog.loading = false
          this.refreshPreviewDialog.diffs = [singleDiff]
          this.refreshPreviewDialog.previewRows = previewRows
          this.refreshPreviewDialog.summary = {
            store_id: d.id,
            store_name: d.store_name || row.name,
            counter_code: d.counter_code || row.counterCode,
            changed_fields_total: changedFieldsTotal
          }
        } else {
          this.refreshPreviewDialog.visible = false
          this.$message.error((res && res.msg) || '预览失败')
        }
      }).catch(e => {
        this.$set(row, '_refreshPosLoading', false)
        this.refreshPreviewDialog.visible = false
        console.error('[onRefreshOnePos preview] failed', e)
        this.$message.error('预览失败：' + (e && e.message ? e.message : '网络异常'))
      })
    },
    // [POS-NAME-REFRESH 2026-05-20] 第 2 步：用户在预览弹窗点"确认刷新" → 真改库
    onConfirmRefresh() {
      const d = this.refreshPreviewDialog
      if (d.previewRows.length === 0 || d.committing) return
      d.committing = true
      const isAll = d.mode === 'all'
      const req = isAll
        ? mrzzapi._z.bingkunStore.syncOrg({})
        : mrzzapi._z.bingkunStore.refreshOneStore({ id: d.summary.store_id })
      req.then(res => {
        d.committing = false
        if (res && res.code === 1) {
          const data = res.data || {}
          if (isAll) {
            this.$message.success(`刷新成功：写入 ${data.synced || 0} 家 / 共 ${data.total || 0} 家，POS 命中 ${data.pos_found || 0} 家`)
          } else {
            this.$message.success(`已刷新：${data.store_name || ''}（${data.counter_code || ''}）`)
          }
          d.visible = false
          this.getDatas()
        } else {
          this.$message.error((res && res.msg) || '刷新失败')
        }
      }).catch(e => {
        d.committing = false
        console.error('[onConfirmRefresh] failed', e)
        this.$message.error('刷新失败：' + (e && e.message ? e.message : '网络异常'))
      })
    },
    // 分页获取门店列表（已切换到 PHP API）
    getDatas() {
      this.$store.commit('user/SET_TABLELOADING', true)
      mrzzapi._z.adminStore.getStoreList(this.pageOpitons).then((res) => {
        this.$store.commit('user/SET_TABLELOADING', false)
        if (res.code === 200) {
          // PHP API 返回 snake_case，需映射为已有列的 camelCase key
          const list = (res.data.list || []).map(item => ({
            ...item,
            relationId: item.relation_id,
            storeType: item.store_type,
            isOffline: item.is_offline,
            counterCode: item.counter_code,
            counterName: item.counter_name,
            offlineChannelName: item.offline_channel_name || '',
            offlineBusinessModel: item.offline_business_model || '',
            offlineStatus: item.offline_status || '',
            offlineSyncTime: item.offline_sync_time || ''
          }))
          this.datas = list
          this.total = res.data.total
        } else {
          this.$message.error(res.msg || '获取门店列表失败')
        }
      }).catch(() => {
        this.$store.commit('user/SET_TABLELOADING', false)
      })
    },
    getData(val) {
      console.log(val)
      if (val) {
        // ISSUE-111: status 默认 'all'（全部门店）由 searchForm 兜底，
        // 顶部「筛选查询」区用户操作的 vars 优先覆盖。
        // 用户选"全部"时 vars.status='all'（sentinel）→ 这里转换为不传 status key，
        // 让后端 isset==false 跳过 status WHERE 过滤，返回所有状态门店。
        const merged = { ...this.searchForm, ...val }
        if (merged.status === 'all') {
          delete merged.status
        }
        this.pageOpitons = merged
        this.getDatas()
        // notice 随筛选刷新（同 POS code 多门店一项后端永远全局，前端透传无影响）
        this.fetchStoreNotices()
      }
    },
    // 删除用户
    closeStore(id) {
      this.$confirm('确定删除该门店 ?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          subapi._w.storeManage.closeStore({ id }).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg)
              this.getDatas()
            } else {
              this.$message.error(res.msg)
            }
          })
        })
        .catch(() => { })
    },
    submit() {
      this.$refs.sortRef.validate((valid) => {
        if (valid) {
          const obj = JSON.parse(JSON.stringify(this.sortForm))
          this.btnLoading = true
          obj.sortType = '1'
          obj.id = this.rowData.id
          subapi._w.storeManage.setBindUnbindStore(obj).then((res) => {
            if (res.err === 0) {
              this.getDatas()
              this.btnLoading = false
              this.sortDialog = false
              this.$message.success(res.msg)
            } else {
              this.$message.error(res.msg)
            }
          })
        } else {
          this.btnLoading = false
          this.$message.error('请校验表单项')
        }
      })
    },
    getStoreDetail(id) {
      this.formLoading = true
      subapi._w.storeManage.getStoreDetails({ id }).then((res) => {
        this.formLoading = false
        if (res.err === 0) {
          this.offlineStoreForm.storeType = res.data.storeType
          this.offlineStoreForm.counterCode = res.data.counterCode
            ? res.data.counterCode
            : ''
          this.offlineStoreForm.counterName = res.data.counterName
            ? res.data.counterName
            : ''
        }
      })
    },
    // ISSUE-152: 线下门店ID 失焦 → 查 POS 真名 + 重复绑定校验
    onCounterCodeBlur() {
      const code = (this.offlineStoreForm.counterCode || '').trim()
      if (!code) {
        this.dupCheckResult = null
        this.offlineStoreForm.counterName = ''
        return
      }
      this.posLookupLoading = true
      mrzzapi.storeTransfer.lookupPosByCode({
        counter_code: code,
        exclude_store_id: this.offlineStoreForm.id || ''
      }).then(res => {
        this.posLookupLoading = false
        if (res && (res.code === 1 || res.code === 200)) {
          const d = res.data || {}
          this.dupCheckResult = {
            posFound: !!d.pos_store,
            posName: d.pos_store ? d.pos_store.counter_name : '',
            duplicates: d.exists_in_mp_stores || []
          }
          this.offlineStoreForm.counterName = this.dupCheckResult.posName || ''
        } else {
          this.dupCheckResult = null
          this.$message.error('POS 名称查询失败')
        }
      }).catch(() => {
        this.posLookupLoading = false
        this.dupCheckResult = null
        this.$message.error('POS 名称查询失败')
      })
    },
    // 绑定线下门店
    saveOfflineStore() {
      // ISSUE-152: 提交前再校验一次（防 race / 防绕过 blur）
      if (this.offlineStoreForm.storeType == 2) {
        // ISSUE-152 N1: lookup 在飞 → 直接拦，避免 (新 code, 旧 name) 不一致对
        if (this.posLookupLoading) {
          this.$message.warning('POS 名称查询中，请稍候...')
          return
        }
        if (this.dupCheckResult && this.dupCheckResult.duplicates && this.dupCheckResult.duplicates.length) {
          this.$message.error('该 POS 门店已被其他小程序门店绑定，请先解绑或修改 ID')
          return
        }
        if (!this.offlineStoreForm.counterName) {
          this.$message.error('请先输入线下门店ID并等待 POS 名称查询返回')
          return
        }
      }
      this.$refs.offlineStoreRef.validate((valid) => {
        if (valid) {
          this.btnLoading = true
          subapi._w.storeManage
            .setOfflineStoreCode(this.offlineStoreForm)
            .then((res) => {
              if (res.err === 0) {
                this.getDatas()
                this.offlineStoreDialog = false
                this.$message.success(res.msg)
              } else {
                this.$message.error(res.msg)
              }
              this.btnLoading = false
            })
        } else {
          this.$message.error('请校验表单项')
        }
      })
    },
    // 解绑组织架构
    unbindStore(id) {
      this.$confirm('确定解绑该组织架构 ?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          subapi._w.storeManage
            .setBindUnbindStore({ id, sortType: '2' })
            .then((res) => {
              if (res.err === 0) {
                this.$message.success(res.msg)
                this.getDatas()
              } else {
                this.$message.error(res.msg)
              }
            })
        })
        .catch(() => { })
    },
    getSelectData1(parentId, name) {
      // console.log(parentId, name);
      // 渠道
      if (name == 'sortChannelList') {
        this.searchForm.sortChannel = ''
        this.searchForm.sortSellGroup = ''
        this.searchForm.sortRegion = ''
        this.searchForm.sortProvince = ''
        this.searchForm.sortCityGroup = ''
        this.searchForm.sortCity = ''
        this.searchForm.sortStoreGroup = ''
        this.searchForm.sortHeadOffice = ''
        this.searchForm.sortBranchGroup = ''
      }
      if (name == 'sortSellGroupList') {
        this.searchForm.sortSellGroup = ''
        this.searchForm.sortRegion = ''
        this.searchForm.sortProvince = ''
        this.searchForm.sortCityGroup = ''
        this.searchForm.sortCity = ''
        this.searchForm.sortStoreGroup = ''
        this.searchForm.sortHeadOffice = ''
        this.searchForm.sortBranchGroup = ''
      }
      if (name == 'sortRegionList') {
        this.searchForm.sortRegion = ''
        this.searchForm.sortProvince = ''
        this.searchForm.sortCityGroup = ''
        this.searchForm.sortCity = ''
        this.searchForm.sortStoreGroup = ''
        this.searchForm.sortHeadOffice = ''
        this.searchForm.sortBranchGroup = ''
      }
      if (name == 'sortProvinceList') {
        this.searchForm.sortProvince = ''
        this.searchForm.sortCityGroup = ''
        this.searchForm.sortCity = ''
        this.searchForm.sortStoreGroup = ''
        this.searchForm.sortHeadOffice = ''
        this.searchForm.sortBranchGroup = ''
      }
      if (name == 'sortCityGroupList') {
        this.searchForm.sortCityGroup = ''
        this.searchForm.sortCity = ''
        this.searchForm.sortStoreGroup = ''
        this.searchForm.sortHeadOffice = ''
        this.searchForm.sortBranchGroup = ''
      }
      if (name == 'sortCityList') {
        this.searchForm.sortCity = ''
        this.searchForm.sortStoreGroup = ''
        this.searchForm.sortHeadOffice = ''
        this.searchForm.sortBranchGroup = ''
      }
      if (name == 'sortStoreGroupList') {
        this.searchForm.sortStoreGroup = ''
        this.searchForm.sortHeadOffice = ''
        this.searchForm.sortBranchGroup = ''
      }
      if (name == 'sortHeadOfficeList') {
        this.searchForm.sortHeadOffice = ''
        this.searchForm.sortBranchGroup = ''
      }
      if (name == 'sortBranchGroupList') {
        this.searchForm.sortBranchGroup = ''
      }
      if (!parentId) {
        if (name == 'sortChannelList') {
          this.sortChannelList = [] // 渠道
          this.sortSellGroupList = [] // 战区/销售部
          this.sortRegionList = [] // 大区
          this.sortProvinceList = [] // 省份
          this.sortCityGroupList = [] // 城市组
          this.sortCityList = [] // 城市
          this.sortStoreGroupList = [] // 门店组
          this.sortHeadOfficeList = [] // 总店
          this.sortBranchGroupList = [] // 分店组
        }
        if (name == 'sortSellGroupList') {
          this.sortSellGroupList = [] // 战区/销售部
          this.sortRegionList = [] // 大区
          this.sortProvinceList = [] // 省份
          this.sortCityGroupList = [] // 城市组
          this.sortCityList = [] // 城市
          this.sortStoreGroupList = [] // 门店组
          this.sortHeadOfficeList = [] // 总店
          this.sortBranchGroupList = [] // 分店组
        }
        if (name == 'sortRegionList') {
          this.sortRegionList = [] // 大区
          this.sortProvinceList = [] // 省份
          this.sortCityGroupList = [] // 城市组
          this.sortCityList = [] // 城市
          this.sortStoreGroupList = [] // 门店组
          this.sortHeadOfficeList = [] // 总店
          this.sortBranchGroupList = [] // 分店组
        }
        if (name == 'sortProvinceList') {
          this.sortProvinceList = [] // 省份
          this.sortCityGroupList = [] // 城市组
          this.sortCityList = [] // 城市
          this.sortStoreGroupList = [] // 门店组
          this.sortHeadOfficeList = [] // 总店
          this.sortBranchGroupList = [] // 分店组
        }
        if (name == 'sortCityGroupList') {
          this.sortCityGroupList = [] // 城市组
          this.sortCityList = [] // 城市
          this.sortStoreGroupList = [] // 门店组
          this.sortHeadOfficeList = [] // 总店
          this.sortBranchGroupList = [] // 分店组
        }
        if (name == 'sortCityList') {
          this.sortCityList = [] // 城市
          this.sortStoreGroupList = [] // 门店组
          this.sortHeadOfficeList = [] // 总店
          this.sortBranchGroupList = [] // 分店组
        }
        if (name == 'sortStoreGroupList') {
          this.sortStoreGroupList = [] // 门店组
          this.sortHeadOfficeList = [] // 总店
          this.sortBranchGroupList = [] // 分店组
        }
        if (name == 'sortHeadOfficeList') {
          this.sortHeadOfficeList = [] // 总店
          this.sortBranchGroupList = [] // 分店组
        }
        if (name == 'sortBranchGroupList') {
          this.sortBranchGroupList = [] // 分店组
        }
        this.getData({
          currpage: 1,
          pagesize: 10
        })
        return
      }
      this.getData({
        currpage: 1,
        pagesize: 10
      })
      console.log(parentId, name)
      subapi._w.storeManage.getOtherList({ parentId }).then((res) => {
        if (res.err === 0) {
          this[name] = res.data.list
        } else {
          this.$message.error(res.msg)
        }
      })
    },
    getSelectData(parentId, name) {
      this.formLoading = true
      // console.log(parentId, name);
      subapi._w.storeManage.getOtherList({ parentId }).then((res) => {
        if (res.err === 0) {
          // console.log(res.data.list);
          this.formLoading = false
          this[name] = res.data.list
          // console.log(this[name]);
          // 渠道
          if (name == 'sortChannelList') {
            this.sortForm.sortChannel = ''
            this.sortForm.sortSellGroup = ''
            this.sortForm.sortRegion = ''
            this.sortForm.sortProvince = ''
            this.sortForm.sortCityGroup = ''
            this.sortForm.sortCity = ''
            this.sortForm.sortStoreGroup = ''
            this.sortForm.sortHeadOffice = ''
            this.sortForm.sortBranchGroup = ''
            this.sortSellGroupList = [] // 战区/销售部
            this.sortRegionList = [] // 大区
            this.sortProvinceList = [] // 省份
            this.sortCityGroupList = [] // 城市组
            this.sortCityList = [] // 城市
            this.sortStoreGroupList = [] // 门店组
            this.sortHeadOfficeList = [] // 总店
            this.sortBranchGroupList = [] // 分店组
          }
          if (name == 'sortSellGroupList') {
            this.sortForm.sortSellGroup = ''
            this.sortForm.sortRegion = ''
            this.sortForm.sortProvince = ''
            this.sortForm.sortCityGroup = ''
            this.sortForm.sortCity = ''
            this.sortForm.sortStoreGroup = ''
            this.sortForm.sortHeadOffice = ''
            this.sortForm.sortBranchGroup = ''
            this.sortRegionList = [] // 大区
            this.sortProvinceList = [] // 省份
            this.sortCityGroupList = [] // 城市组
            this.sortCityList = [] // 城市
            this.sortStoreGroupList = [] // 门店组
            this.sortHeadOfficeList = [] // 总店
            this.sortBranchGroupList = [] // 分店组
          }
          if (name == 'sortRegionList') {
            this.sortForm.sortRegion = ''
            this.sortForm.sortProvince = ''
            this.sortForm.sortCityGroup = ''
            this.sortForm.sortCity = ''
            this.sortForm.sortStoreGroup = ''
            this.sortForm.sortHeadOffice = ''
            this.sortForm.sortBranchGroup = ''
            this.sortProvinceList = [] // 省份
            this.sortCityGroupList = [] // 城市组
            this.sortCityList = [] // 城市
            this.sortStoreGroupList = [] // 门店组
            this.sortHeadOfficeList = [] // 总店
            this.sortBranchGroupList = [] // 分店组
          }
          if (name == 'sortProvinceList') {
            this.sortForm.sortProvince = ''
            this.sortForm.sortCityGroup = ''
            this.sortForm.sortCity = ''
            this.sortForm.sortStoreGroup = ''
            this.sortForm.sortHeadOffice = ''
            this.sortForm.sortBranchGroup = ''
            this.sortCityGroupList = [] // 城市组
            this.sortCityList = [] // 城市
            this.sortStoreGroupList = [] // 门店组
            this.sortHeadOfficeList = [] // 总店
            this.sortBranchGroupList = [] // 分店组
          }
          if (name == 'sortCityGroupList') {
            this.sortForm.sortCityGroup = ''
            this.sortForm.sortCity = ''
            this.sortForm.sortStoreGroup = ''
            this.sortForm.sortHeadOffice = ''
            this.sortForm.sortBranchGroup = ''
            this.sortCityList = [] // 城市
            this.sortStoreGroupList = [] // 门店组
            this.sortHeadOfficeList = [] // 总店
            this.sortBranchGroupList = [] // 分店组
          }
          if (name == 'sortCityList') {
            this.sortForm.sortCity = ''
            this.sortForm.sortStoreGroup = ''
            this.sortForm.sortHeadOffice = ''
            this.sortForm.sortBranchGroup = ''
            this.sortStoreGroupList = [] // 门店组
            this.sortHeadOfficeList = [] // 总店
            this.sortBranchGroupList = [] // 分店组
          }
          if (name == 'sortStoreGroupList') {
            this.sortForm.sortStoreGroup = ''
            this.sortForm.sortHeadOffice = ''
            this.sortForm.sortBranchGroup = ''
            this.sortHeadOfficeList = [] // 总店
            this.sortBranchGroupList = [] // 分店组
          }
          if (name == 'sortHeadOfficeList') {
            this.sortForm.sortHeadOffice = ''
            this.sortForm.sortBranchGroup = ''
            this.sortBranchGroupList = [] // 分店组
          }
          if (name == 'sortBranchGroupList') {
            this.sortForm.sortBranchGroup = ''
          }
        } else {
          this.$message.error(res.msg)
        }
      })
    },
    // 打开门店详情抽屉
    openDetailDrawer(row) {
      this.detailForm = {
        id: row.id,
        headimage: row.headimage || '',
        thumbimage: row.thumbimage || '',
        lat: row.lat || '',
        lng: row.lng || '',
        name: row.name || '',
        isOffline: row.is_offline || row.isOffline || 1,
        counterCode: row.counter_code || row.counterCode || '',
        counterName: row.counter_name || row.counterName || ''
      }
      this.detailDrawer = true
      this.loadStoreDetail(row.id)
    },
    // 加载门店详情（从 PHP API 获取最新数据）
    loadStoreDetail(id) {
      this.detailLoading = true
      mrzzapi._z.adminStore.getStoreDetail({ id }).then((res) => {
        this.detailLoading = false
        if (res.code === 200) {
          const d = res.data
          this.detailForm = {
            id: d.id,
            headimage: d.headimage || '',
            thumbimage: d.thumbimage || '',
            lat: d.lat || '',
            lng: d.lng || '',
            name: d.name || '',
            isOffline: d.is_offline || 1,
            counterCode: d.counter_code || '',
            counterName: d.counter_name || ''
          }
        }
      }).catch(() => {
        this.detailLoading = false
      })
    },
    // 保存门店详情
    saveStoreDetail() {
      this.detailSaving = true
      const params = {
        id: this.detailForm.id,
        headimage: this.detailForm.headimage,
        thumbimage: this.detailForm.thumbimage,
        lat: this.detailForm.lat,
        lng: this.detailForm.lng,
        is_offline: this.detailForm.isOffline
      }
      mrzzapi._z.adminStore.updateStore(params).then((res) => {
        this.detailSaving = false
        if (res.code === 200) {
          this.$message.success('保存成功')
          this.detailDrawer = false
          this.getDatas()
        } else {
          this.$message.error(res.msg || '保存失败')
        }
      }).catch(() => {
        this.detailSaving = false
        this.$message.error('网络错误，保存失败')
      })
    },
    // 打开腾讯地图外链
    openMapLink(row) {
      const r = row || this.mapRow
      if (r && r.lng && r.lat) {
        window.open(`https://apis.map.qq.com/uri/v1/marker?marker=coord:${r.lat},${r.lng};title:${encodeURIComponent(r.name || '门店位置')}&referer=osmadmin`, '_blank')
      }
    },
    // 定位上报相关
    openReportDialog() {
      this.reportDialogVisible = true
    },
    fetchReportList() {
      this.reportLoading = true
      const params = { page: this.reportPage, pageSize: this.reportPageSize }
      if (this.reportFilter.status) params.status = this.reportFilter.status
      if (this.reportFilter.reportType) params.reportType = this.reportFilter.reportType
      mrzzapi._z.storeReport.getReportList(params).then(res => {
        this.reportLoading = false
        if (res.code == 200) {
          this.reportList = res.data.data || []
          this.reportTotal = res.data.total || 0
        }
      }).catch(() => { this.reportLoading = false })
    },
    markReportDone(row) {
      this.$confirm('确认标记此上报为已处理？', '提示', {
        confirmButtonText: '确认', cancelButtonText: '取消', type: 'info'
      }).then(() => {
        mrzzapi._z.storeReport.handleReport({
          id: row.id, status: 'approved',
          handleBy: this.$store.getters.name || 'admin',
          handleNote: '运营已知悉并处理'
        }).then(res => {
          if (res.code == 200) {
            this.$message.success('已标记为已处理')
            row.status = 'approved'
            this.fetchReportList()
          } else {
            this.$message.error(res.msg || '操作失败')
          }
        })
      }).catch(() => {})
    },
    applyReportCoord(row) {
      this.$confirm(
        `确认将门店「${row.store_name}」的坐标覆盖为上报坐标？\n\n上报坐标：${row.reported_lat}, ${row.reported_lng}`,
        '覆盖门店坐标',
        { confirmButtonText: '确认覆盖', cancelButtonText: '取消', type: 'warning' }
      ).then(() => {
        if (row.status === 'pending') {
          // 待处理：走 handleReport，后端自动覆盖坐标 + 标记已处理
          mrzzapi._z.storeReport.handleReport({
            id: row.id, status: 'approved',
            handleBy: this.$store.getters.name || 'admin',
            handleNote: '覆盖门店坐标：' + row.reported_lat + ',' + row.reported_lng
          }).then(res => {
            if (res.code == 200) {
              this.$message.success('坐标已覆盖，上报已处理')
              row.status = 'approved'
              this.fetchReportList()
              this.getDatas()
            } else {
              this.$message.error(res.msg || '操作失败')
            }
          })
        } else {
          // 已处理：直接更新门店坐标
          mrzzapi._z.adminStore.updateStore({
            id: row.store_id,
            lat: row.reported_lat,
            lng: row.reported_lng
          }).then(res => {
            if (res.code === 200) {
              this.$message.success('门店坐标已覆盖')
              this.getDatas()
            } else {
              this.$message.error(res.msg || '操作失败')
            }
          })
        }
      }).catch(() => {})
    },
    filterData(source, id) {
      for (const key in source) {
        if (source[key].id == id) {
          return source[key]
        }
        if (source[key].children) {
          this.filterData(source[key].children, id)
        }
      }
    },
    getTree() {
      return subapi._w.storeManage.getTreeStoreSort().then((res) => {
        if (res.err == 0) {
          if (res.data && res.data[0]) {
            const arr = this.test_parse(res.data)
            this.dataTree = arr
            this.sortBrandList =
              arr[0].children && arr[0].children.length > 0
                ? arr[0].children
                : []
          }
        } else {
          vm.$message.error(res.msg)
        }
      })
    },
    test_parse(source) {
      for (const key in source) {
        if (source[key].type == '12') {
          delete source[key].children
        }
        if (source[key].children) {
          this.test_parse(source[key].children)
        }
      }
      return source
    },
    // ISSUE-? 重置按钮触发：XtTablePage 内部 vars 已自清，
    // 但 searchForm 内 slot 自管字段（10 个组织架构 + status 兜底）
    // 与级联下游 list 需在父组件同步清空，避免顶部组织架构筛选残留。
    onResetSlotFilters() {
      // 同步 XtTablePage 内部 vars 4 件套回到默认值，避免 UI 空 / 请求带默认值的分裂
      // （XtTablePage.onResetSearch 已先把 vars 全字段清空，此处补回 ISSUE-111 + ISSUE-148 默认值）
      const tableRef = this.$refs.tableRef
      if (tableRef && tableRef.vars) {
        this.$set(tableRef.vars, 'status', 'all')
        // ISSUE-148 重置后回到 4 件套默认（与 mounted 注入 + searchForm 兜底一致）
        this.$set(tableRef.vars, 'type', 2)
        this.$set(tableRef.vars, 'storeType', 2)
        this.$set(tableRef.vars, 'isOffline', 1)
      }

      // 1) status 回到 ISSUE-111 默认 'all'（与 mounted 注入一致）
      this.$set(this.searchForm, 'status', 'all')
      // ISSUE-148 type / storeType / isOffline 回到默认（与 mounted 注入一致）
      this.$set(this.searchForm, 'type', 2)
      this.$set(this.searchForm, 'storeType', 2)
      this.$set(this.searchForm, 'isOffline', 1)

      // 2) 清空 10 个组织架构筛选值（sortBrand 在 data 中未声明，用 $set 保证响应式）
      this.$set(this.searchForm, 'sortBrand', '')
      this.searchForm.sortChannel = ''
      this.searchForm.sortSellGroup = ''
      this.searchForm.sortRegion = ''
      this.searchForm.sortProvince = ''
      this.searchForm.sortCityGroup = ''
      this.searchForm.sortCity = ''
      this.searchForm.sortStoreGroup = ''
      this.searchForm.sortHeadOffice = ''
      this.searchForm.sortBranchGroup = ''

      // 3) 清空级联下游 list（sortBrandList 是 getTree 预加载的一级品牌列表，不清）
      this.sortChannelList = []
      this.sortSellGroupList = []
      this.sortRegionList = []
      this.sortProvinceList = []
      this.sortCityGroupList = []
      this.sortCityList = []
      this.sortStoreGroupList = []
      this.sortHeadOfficeList = []
      this.sortBranchGroupList = []

      // 4) notice 跟着重置后的默认筛选刷新（pageOpitons 此时已被 XtTablePage 的 onResetSearch 清空，
      //    走 searchForm 回落分支）
      this.pageOpitons = {}
      this.fetchStoreNotices()
    },
    onExport() {
      const merged = { ...this.searchForm, ...this.$refs.tableRef.vars }
      if (merged.status === 'all') delete merged.status
      const obj = this.filterForm(merged)
      const len = Object.keys(obj).length
      if (len > 0) {
        this.doExport(obj)
      } else {
        this.$confirm(
          '您没选择任何筛选条件，导出时间可能会很慢，确定要导出吗？',
          '提示',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )
          .then(() => {
            this.openNotify()
            this.doExport(obj)
          })
          .catch(() => { })
      }
    },
    doExport(obj) {
      mrzzapi.storeExport.exportStore(obj).then((res) => {
        const link = document.createElement('a')
        const blob = new Blob([res], {
          type: 'text/csv;charset=utf-8'
        })
        link.style.display = 'none'
        link.href = URL.createObjectURL(blob)
        link.download = `门店数据.csv`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      })
    },
    openNotify() {
      const h = this.$createElement
      this.$notify({
        title: '提示',
        message: h(
          'i',
          { style: 'color: teal' },
          '全量导出会耗时 0-2 分钟,请耐心等待...'
        ),
        type: 'info',
        offset: 45,
        duration: 0
      })
    },
    addstore() {
      this.title = '新增'
      this.isShowFooter = false
      this.$refs.storeRef.openDialog()
    },
    // ISSUE-111 打开"切换门店状态"弹窗
    openChangeStatusDialog(row) {
      const cur = String(row.status != null ? row.status : '1')
      this.changeStatusForm = {
        id: row.id,
        name: row.name || '',
        currentStatus: cur,
        // 默认目标 = 当前状态的"反向常用值"：正常->已关闭，其它->正常
        targetStatus: cur === '1' ? '0' : '1'
      }
      this.changeStatusDialog = true
    },
    // ISSUE-111 提交状态切换（复用 adminUpdateStore 接口，已在白名单加 status 字段）
    // 弹窗本体已是确认对话，外层不再二次 $confirm，避免双弹窗
    submitChangeStatus() {
      const { id, currentStatus, targetStatus } = this.changeStatusForm
      if (!id) {
        this.$message.error('门店 ID 缺失')
        return
      }
      if (currentStatus === targetStatus) {
        this.$message.warning('当前状态与目标状态相同，无需切换')
        return
      }
      this.changeStatusLoading = true
      mrzzapi._z.adminStore.updateStore({ id, status: targetStatus }).then((res) => {
        this.changeStatusLoading = false
        if (res.code === 200) {
          this.$message.success('门店状态已切换')
          this.changeStatusDialog = false
          this.getDatas()
        } else {
          this.$message.error(res.msg || '切换失败')
        }
      }).catch(() => {
        this.changeStatusLoading = false
        this.$message.error('网络错误，切换失败')
      })
    },
    statusLabel(val) {
      const map = { '0': '已关闭', '1': '正常', '3': '待审核' }
      return map[String(val)] || `状态${val}`
    },
    statusTagType(val) {
      const map = { '0': 'info', '1': 'success', '3': 'warning' }
      return map[String(val)] || ''
    },
    clearForm(ref) {
      this.btnLoading = false
      this.sortForm = this.$options.data().sortForm
      this.offlineStoreForm = this.$options.data().offlineStoreForm
      // ISSUE-152: 关闭弹窗清理 lookup 状态
      this.dupCheckResult = null
      this.posLookupLoading = false
      this.$refs[ref].resetFields()
    },
    exportData,
    filterForm,
    formatDateTime
  }
}
</script>
<style lang="scss" scoped>
.store-notice-panel {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  padding: 12px 16px;
  margin: 0 0 12px 0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

  &.is-all-clear {
    background: #f0f9eb;
    border-color: #e1f3d8;
  }
  .snp-head {
    display: flex;
    align-items: center;
    gap: 8px;
    .snp-icon { color: #e6a23c; font-size: 16px; }
    .snp-title { font-weight: 600; font-size: 14px; color: #303133; }
    .snp-sub { color: #606266; font-size: 12px; b { color: #f56c6c; } }
    .snp-sub-clear { color: #67c23a; font-size: 12px; }
    .snp-overview { color: #909399; font-size: 12px; margin-right: 12px; b { color: #303133; } }
    .snp-hint { color: #c0c4cc; font-size: 11px; margin-left: 8px; }
  }
  .snp-cards {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-top: 10px;
  }
  .snp-card {
    cursor: pointer;
    border-radius: 4px;
    padding: 8px 12px;
    border: 1px solid;
    transition: all 0.18s;
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 2px;
    &.lv-warn   { background: #fff8e6; border-color: #faecd8; color: #e6a23c; }
    &.lv-danger { background: #fef0f0; border-color: #fbc4c4; color: #f56c6c; }
    &.lv-ok     { background: #f4f4f5; border-color: #e9e9eb; color: #909399; cursor: default; }
    &.is-active { box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.25); border-color: #409eff; }
    .snp-num { font-size: 20px; font-weight: 600; line-height: 1.1; }
    .snp-frac { font-size: 12px; font-weight: 400; margin-left: 4px; color: #909399; }
    .snp-label { font-size: 12px; color: #606266; }
    .snp-arrow {
      position: absolute;
      top: 10px;
      right: 10px;
      transition: transform 0.2s;
      &.is-rotate { transform: rotate(180deg); }
    }
  }
  .snp-expand {
    margin-top: 10px;
    border-top: 1px dashed #ebeef5;
    padding-top: 10px;
  }
}
.todoList_main {
  .search {
    width: 125px;
    margin-bottom: 5px;
  }

  .search1 {
    width: 135px;
  }

  ::v-deep.offlineDialog {
    height: auto;

    .el-dialog__body {
      max-height: calc(80vh - 130px);
      overflow-y: auto;
      padding-right: 12px;
    }

    // R1: counterName readonly 强制灰底 + cursor + 弱化字色
    .counter-name-readonly .el-input__inner {
      background-color: #f5f7fa;
      color: #606266;
      cursor: not-allowed;
    }
  }

  padding: 0 14px;

  ::v-deep.el-form-item {
    margin-bottom: 10px;
  }

  ::v-deep.el-form-item__label {
    padding: 0 0 5px;
  }

  .el-form {
    padding-bottom: 15px;
  }
}

// 门店详情抽屉
::v-deep .store-detail-drawer {
  .el-drawer__body {
    display: flex;
    flex-direction: column;
    height: calc(100% - 54px);
    overflow: hidden;
  }
}

.detail-content {
  flex: 1;
  overflow-y: auto;
  padding: 0 20px 16px;
}

.detail-section {
  margin-bottom: 20px;

  .detail-label {
    font-size: 14px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 8px;
  }

  .pos-info {
    display: flex;
    align-items: center;
    gap: 8px;
    .pos-detail {
      font-size: 13px;
      color: #606266;
    }
  }

  .detail-value {
    font-size: 14px;
    color: #606266;
    padding: 6px 0;
  }

  .detail-latlng {
    display: flex;
    align-items: center;
    gap: 6px;
    i {
      color: #909399;
    }
  }
}

.detail-image-box {
  margin-bottom: 8px;
}

.detail-image {
  width: 160px;
  height: 160px;
  border-radius: 6px;
  border: 1px dashed #d9d9d9;
  object-fit: contain;
  background: #fff;
  display: block;
}

.detail-image-empty {
  width: 160px;
  height: 160px;
  border-radius: 6px;
  background: #f5f7fa;
  border: 1px dashed #d9d9d9;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #c0c4cc;

  i {
    font-size: 28px;
    margin-bottom: 4px;
  }

  span {
    font-size: 12px;
  }
}

.detail-input {
  margin-top: 4px;
}

.map-preview-link {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.pick-point-link {
  color: #e6a23c;
  font-size: 13px;
  text-decoration: none;
  &:hover {
    color: #cf9236;
    text-decoration: underline;
  }
  i {
    margin-right: 2px;
  }
}

.detail-footer {
  padding: 12px 20px;
  border-top: 1px solid #ebeef5;
  text-align: right;
}

// 地图弹窗
.report-filter {
  margin-bottom: 12px;
}

.action-tag {
  cursor: pointer;
  &:hover {
    opacity: 0.8;
  }
}

.map-link {
  color: #409eff;
  margin-left: 4px;
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
}

::v-deep .dialog {
  .el-dialog__body {
    max-height: 60vh;
    overflow-y: auto;
  }
}

::v-deep .report-dialog {
  .el-dialog__body {
    padding: 14px 20px;
  }
}

::v-deep .map-dialog {
  .el-dialog__body {
    padding: 16px 20px;
  }
}

.map-content {
  .map-info {
    background: #f5f7fa;
    border-radius: 4px;
    padding: 12px 16px;
    margin-bottom: 16px;
  }

  .map-info-item {
    margin-bottom: 6px;
    font-size: 14px;
    color: #606266;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .map-info-label {
    color: #909399;
    display: inline-block;
    width: 50px;
  }

  .map-actions {
    text-align: center;
  }

  // ISSUE-111 切换状态弹窗样式
  .change-status-dialog {
    .status-store-name {
      font-size: 14px;
      color: #303133;
      font-weight: 500;
    }
  }

  // 修复 el-table fixed="right" 列 hover 闪烁：
  // 强制 overlay 不透明背景 + hover 同步色 + 按钮 hover 无过渡
  ::v-deep .el-table__fixed-right {
    // overlay 本体不透明
    background-color: #fff;

    // 普通行 td 强制不透明
    td {
      background-color: #fff;
    }

    // hover 行 td 显式同步主表 hover 色（Element UI 默认 #f5f7fa）
    .el-table__row.hover-row > td,
    tr:hover > td {
      background-color: #f5f7fa !important;
    }

    // overlay 内按钮 hover 不再触发过渡（消除重绘闪烁）
    .el-button {
      transition: none !important;
    }

    // Fix: 全局 .el-table tr:hover 的 transform translateY(-1px) + z-index 在 fixed-right overlay
    // 上同时命中，导致主表与 fixed 列两份 tr 各创建 stacking context，hover 时 1px 错位让
    // 下方行从缝隙透出。本页 scoped 下让 fixed-right overlay 的 tr 不参与上抬，仅保留背景色变化。
    .el-table__body tr:hover {
      transform: none !important;
      box-shadow: none !important;
      position: static !important;
      z-index: auto !important;
    }
  }
}

/* [POS-NAME-REFRESH 2026-05-20] 刷新预览弹窗：body 内部滚动 + 字段差异堆叠样式 */
::v-deep .pos-refresh-preview-dialog {
  display: flex;
  flex-direction: column;
  max-height: 88vh;

  .el-dialog__body {
    flex: 1 1 auto;
    overflow-y: auto;
    overflow-x: hidden;
    padding-top: 16px;
    padding-bottom: 16px;
  }
  .el-dialog__footer {
    border-top: 1px solid #ebeef5;
    padding: 12px 20px;
  }
}

.pos-diff-line {
  display: flex;
  align-items: baseline;
  margin: 2px 0;
  line-height: 1.5;
  font-size: 12px;

  .pos-diff-key {
    flex: 0 0 auto;
    min-width: 86px;
    margin-right: 6px;
    padding: 1px 6px;
    background: #f4f6f9;
    color: #606266;
    border-radius: 3px;
    font-size: 11px;
    white-space: nowrap;
  }
  .pos-diff-old {
    color: #909399;
    text-decoration: line-through;
    word-break: break-all;
  }
  .pos-diff-new {
    color: #67c23a;
    font-weight: 600;
    word-break: break-all;
  }
  .pos-diff-empty {
    color: #c0c4cc;
    font-style: italic;
  }
}
</style>
