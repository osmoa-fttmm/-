/**
 * 活动记录
 */
<template>
  <div class="activity-record-main">
    <div class="title">活动记录</div>
    <div class="container">
      <!-- 活动选择 -->
      <div class="filter-bar">
        <el-select
          v-model="searchActivityId"
          size="mini"
          filterable
          placeholder="请选择活动"
          style="width: 260px; margin-right: 8px"
          @change="handleActivityChange"
        >
          <el-option v-for="item in activityOptions" :key="item.id" :label="item.title" :value="item.id" />
        </el-select>
        <span v-if="currentActivity" class="mode-tag" :class="currentActivity.mode === 1 ? 'mode-card' : 'mode-pearl'">
          {{ currentActivity.mode === 1 ? '集卡模式' : '珍珠模式' }}
        </span>
      </div>
      <!-- 筛选条件 — 选择活动后才显示 -->
      <div v-if="searchActivityId" class="filter-bar">
        <el-input
          v-model="searchOpenid"
          size="mini"
          clearable
          placeholder="OpenID"
          style="width: 200px; margin-right: 8px"
          @clear="handleSearch"
          @keyup.enter.native="handleSearch"
        />
        <el-input
          v-model="searchNickName"
          size="mini"
          clearable
          placeholder="昵称"
          style="width: 140px; margin-right: 8px"
          @clear="handleSearch"
          @keyup.enter.native="handleSearch"
        />
        <el-input
          v-model="searchPhone"
          size="mini"
          clearable
          placeholder="手机号"
          style="width: 140px; margin-right: 8px"
          @clear="handleSearch"
          @keyup.enter.native="handleSearch"
        />
        <el-date-picker
          v-model="searchDateRange"
          type="daterange"
          size="mini"
          range-separator="至"
          start-placeholder="开始"
          end-placeholder="结束"
          value-format="yyyy-MM-dd"
          style="width: 260px; margin-right: 8px"
          @change="handleSearch"
        />
        <el-button size="mini" type="primary" icon="el-icon-search" @click="handleSearch">搜索</el-button>
      </div>

      <!-- 已选活动 — 显示 Tabs -->
      <template v-if="searchActivityId">
        <el-tabs v-model="activeTab" @tab-click="onTabClick">
          <!-- 敲击明细 — 两种模式都显示 -->
          <el-tab-pane label="敲击明细" name="beat">
            <el-table :data="beatList" border size="small" v-loading="currentTabLoading" style="width:100%">
              <el-table-column prop="openid" label="OpenID" min-width="200" align="center" />
              <el-table-column label="昵称" min-width="100" align="center">
                <template slot-scope="scope">{{ scope.row.nick_name || '-' }}</template>
              </el-table-column>
              <el-table-column label="手机号" width="120" align="center">
                <template slot-scope="scope">{{ scope.row.phone || '-' }}</template>
              </el-table-column>
              <el-table-column label="会员等级" width="100" align="center">
                <template slot-scope="scope">{{ scope.row.fans_level || '-' }}</template>
              </el-table-column>
              <el-table-column label="门店" min-width="120" align="center">
                <template slot-scope="scope">{{ scope.row.store_name || '-' }}</template>
              </el-table-column>
              <el-table-column label="大区" width="100" align="center">
                <template slot-scope="scope">{{ scope.row.sort_region || '-' }}</template>
              </el-table-column>
              <el-table-column label="代理商" width="100" align="center">
                <template slot-scope="scope">{{ scope.row.sort_city_group || '-' }}</template>
              </el-table-column>
              <el-table-column label="敲击次数" width="90" align="center">
                <template slot-scope="scope">{{ scope.row.beat_count || 0 }}</template>
              </el-table-column>
              <el-table-column label="敲击时间" width="170" align="center">
                <template slot-scope="scope">{{ scope.row.create_at || '-' }}</template>
              </el-table-column>
              <el-table-column label="操作" width="80" align="center" fixed="right">
                <template slot-scope="scope">
                  <el-button size="mini" type="text" @click="goUserDetail(scope.row.openid)">详情</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="pagination-wrap">
              <el-pagination
                :current-page="beatPage.page"
                :page-size="beatPage.limit"
                :total="beatPage.total"
                layout="total, prev, pager, next"
                @current-change="(p) => { beatPage.page = p; loadBeat() }"
              />
            </div>
          </el-tab-pane>

          <!-- 奖励记录 — 仅集卡模式 -->
          <el-tab-pane v-if="isCardMode" label="奖励记录" name="prize">
            <el-table :data="prizeList" border size="small" v-loading="currentTabLoading" style="width:100%">
              <el-table-column prop="openid" label="OpenID" min-width="200" align="center" />
              <el-table-column prop="nickName" label="昵称" min-width="100" align="center" />
              <el-table-column prop="phone" label="手机号" width="120" align="center" />
              <el-table-column prop="fansLevel" label="粉丝等级" width="90" align="center">
                <template slot-scope="scope">{{ scope.row.fansLevel || '-' }}</template>
              </el-table-column>
              <el-table-column prop="storeName" label="门店" min-width="120" align="center">
                <template slot-scope="scope">{{ scope.row.storeName || '-' }}</template>
              </el-table-column>
              <el-table-column prop="region" label="大区" width="80" align="center">
                <template slot-scope="scope">{{ scope.row.region || '-' }}</template>
              </el-table-column>
              <el-table-column prop="agentCity" label="代理商" width="100" align="center">
                <template slot-scope="scope">{{ scope.row.agentCity || '-' }}</template>
              </el-table-column>
              <el-table-column label="类型" width="100" align="center">
                <template slot-scope="scope">
                  <el-tag v-if="scope.row.giftCategory == '1'" type="success" size="mini">福卡</el-tag>
                  <el-tag v-else-if="scope.row.giftCategory == '2'" type="info" size="mini">珍珠币</el-tag>
                  <el-tag v-else size="mini">合成大福卡</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="福卡名称" min-width="100" align="center">
                <template slot-scope="scope">{{ scope.row.giftCategory == '1' ? (scope.row.name || '-') : '-' }}</template>
              </el-table-column>
              <el-table-column label="来源" width="100" align="center">
                <template slot-scope="scope">
                  <el-tag :type="scope.row.isGive == '1' ? 'success' : 'info'" size="mini">{{ scope.row.isGive == '1' ? '赠送获得' : '敲蚌获得' }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="已使用" width="80" align="center">
                <template slot-scope="scope">
                  <el-tag :type="scope.row.isUsed == '1' ? 'success' : 'info'" size="mini">{{ scope.row.isUsed == '1' ? '是' : '否' }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="score" label="珍珠币" width="80" align="center">
                <template slot-scope="scope">{{ scope.row.score || '-' }}</template>
              </el-table-column>
              <el-table-column prop="createAt" label="时间" width="170" align="center">
                <template slot-scope="scope">{{ scope.row.createAt ? formatDateTime(scope.row.createAt) : '-' }}</template>
              </el-table-column>
              <el-table-column label="操作" width="80" align="center" fixed="right">
                <template slot-scope="scope">
                  <el-button size="mini" type="text" @click="goUserDetail(scope.row.openid)">详情</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="pagination-wrap">
              <el-pagination
                :current-page="prizePage.page"
                :page-size="prizePage.limit"
                :total="prizePage.total"
                layout="total, prev, pager, next"
                @current-change="(p) => { prizePage.page = p; loadPrize() }"
              />
            </div>
          </el-tab-pane>

          <!-- 卡片流转 — 仅集卡模式 -->
          <el-tab-pane v-if="isCardMode" label="卡片流转" name="cardFlow">
            <div style="margin-bottom:8px">
              <el-radio-group v-model="cardFlowType" size="mini" @change="loadCardFlow">
                <el-radio-button label="send">赠送记录</el-radio-button>
                <el-radio-button label="receive">领取记录</el-radio-button>
              </el-radio-group>
            </div>
            <el-table :data="cardFlowList" border size="small" v-loading="currentTabLoading" style="width:100%">
              <el-table-column prop="giveOpenid" label="赠送人OpenID" min-width="200" align="center" />
              <el-table-column label="状态" width="100" align="center">
                <template slot-scope="scope">
                  <el-tag :type="scope.row.status == '1' ? 'warning' : scope.row.status == '2' ? 'success' : 'danger'" size="mini">
                    {{ scope.row.status == '1' ? '待领取' : scope.row.status == '2' ? '已领取' : '已撤回' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="openid" label="领取人OpenID" min-width="200" align="center" />
              <el-table-column label="福卡名称" min-width="100" align="center">
                <template slot-scope="scope">{{ (scope.row.woodenFishAwardedRecord && scope.row.woodenFishAwardedRecord.name) || '-' }}</template>
              </el-table-column>
              <el-table-column label="福卡图片" width="100" align="center">
                <template slot-scope="scope">
                  <img v-if="scope.row.woodenFishAwardedRecord && scope.row.woodenFishAwardedRecord.woodenFishPrizeCard && scope.row.woodenFishAwardedRecord.woodenFishPrizeCard.picture" :src="scope.row.woodenFishAwardedRecord.woodenFishPrizeCard.picture" style="max-height:60px;max-width:60px;object-fit:contain;" />
                  <span v-else>-</span>
                </template>
              </el-table-column>
              <el-table-column prop="createAt" label="时间" width="170" align="center">
                <template slot-scope="scope">{{ scope.row.createAt ? formatDateTime(scope.row.createAt) : '-' }}</template>
              </el-table-column>
            </el-table>
            <div class="pagination-wrap">
              <el-pagination
                :current-page="cardFlowPage.page"
                :page-size="cardFlowPage.limit"
                :total="cardFlowPage.total"
                layout="total, prev, pager, next"
                @current-change="(p) => { cardFlowPage.page = p; loadCardFlow() }"
              />
            </div>
          </el-tab-pane>

          <!-- 抽奖记录 — 仅珍珠模式 -->
          <el-tab-pane v-if="isPearlMode" label="抽奖记录" name="lottery">
            <el-table :data="lotteryList" border size="small" v-loading="currentTabLoading" style="width:100%">
              <el-table-column prop="openid" label="OpenID" min-width="200" align="center" />
              <el-table-column label="昵称" min-width="100" align="center">
                <template slot-scope="scope">{{ scope.row.nick_name || '-' }}</template>
              </el-table-column>
              <el-table-column label="手机号" width="120" align="center">
                <template slot-scope="scope">{{ scope.row.phone || '-' }}</template>
              </el-table-column>
              <el-table-column label="会员等级" width="100" align="center">
                <template slot-scope="scope">{{ scope.row.fans_level || '-' }}</template>
              </el-table-column>
              <el-table-column label="门店" min-width="120" align="center">
                <template slot-scope="scope">{{ scope.row.store_name || '-' }}</template>
              </el-table-column>
              <el-table-column label="大区" width="100" align="center">
                <template slot-scope="scope">{{ scope.row.sort_region || '-' }}</template>
              </el-table-column>
              <el-table-column label="代理商" width="100" align="center">
                <template slot-scope="scope">{{ scope.row.sort_city_group || '-' }}</template>
              </el-table-column>
              <el-table-column label="中奖等级" width="100" align="center">
                <template slot-scope="scope">
                  <el-tag v-if="scope.row.prize_level === 1" type="danger" size="mini">一等奖</el-tag>
                  <el-tag v-else-if="scope.row.prize_level === 2" type="warning" size="mini">二等奖</el-tag>
                  <el-tag v-else-if="scope.row.prize_level === 3" size="mini">三等奖</el-tag>
                  <el-tag v-else type="info" size="mini">参与奖</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="prize_name" label="奖品名称" min-width="150" align="center" />
              <el-table-column prop="gift_id" label="关联礼品ID" min-width="120" align="center">
                <template slot-scope="scope">{{ scope.row.gift_id || '-' }}</template>
              </el-table-column>
              <el-table-column prop="create_at" label="时间" width="170" align="center" />
              <el-table-column label="操作" width="80" align="center" fixed="right">
                <template slot-scope="scope">
                  <el-button size="mini" type="text" @click="goUserDetail(scope.row.openid)">详情</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="pagination-wrap">
              <el-pagination
                :current-page="lotteryPage.page"
                :page-size="lotteryPage.limit"
                :total="lotteryPage.total"
                layout="total, prev, pager, next"
                @current-change="(p) => { lotteryPage.page = p; loadLottery() }"
              />
            </div>
          </el-tab-pane>

          <!-- 珍珠记录 — 仅珍珠模式 -->
          <el-tab-pane v-if="isPearlMode" label="珍珠记录" name="pearl">
            <div style="margin-bottom:8px">
              <el-select v-model="searchPearlType" size="mini" clearable placeholder="珍珠类型" style="width:120px" @change="loadPearl">
                <el-option label="白珍珠" :value="1" />
                <el-option label="金珍珠" :value="2" />
                <el-option label="黑珍珠" :value="3" />
              </el-select>
            </div>
            <el-table :data="pearlList" border size="small" v-loading="currentTabLoading" style="width:100%">
              <el-table-column prop="openid" label="OpenID" min-width="200" align="center" />
              <el-table-column label="昵称" min-width="100" align="center">
                <template slot-scope="scope">{{ scope.row.nick_name || '-' }}</template>
              </el-table-column>
              <el-table-column label="手机号" width="120" align="center">
                <template slot-scope="scope">{{ scope.row.phone || '-' }}</template>
              </el-table-column>
              <el-table-column label="会员等级" width="100" align="center">
                <template slot-scope="scope">{{ scope.row.fans_level || '-' }}</template>
              </el-table-column>
              <el-table-column label="门店" min-width="120" align="center">
                <template slot-scope="scope">{{ scope.row.store_name || '-' }}</template>
              </el-table-column>
              <el-table-column label="大区" width="100" align="center">
                <template slot-scope="scope">{{ scope.row.sort_region || '-' }}</template>
              </el-table-column>
              <el-table-column label="代理商" width="100" align="center">
                <template slot-scope="scope">{{ scope.row.sort_city_group || '-' }}</template>
              </el-table-column>
              <el-table-column label="珍珠类型" width="100" align="center">
                <template slot-scope="scope">
                  <el-tag v-if="scope.row.pearl_type === 1" size="mini">白珍珠</el-tag>
                  <el-tag v-else-if="scope.row.pearl_type === 2" type="warning" size="mini">金珍珠</el-tag>
                  <el-tag v-else type="info" size="mini">黑珍珠</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="来源" width="80" align="center">
                <template slot-scope="scope">
                  <el-tag :type="scope.row.source === 1 ? '' : 'success'" size="mini">{{ scope.row.source === 1 ? '敲蚌' : '兑换' }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="状态" width="80" align="center">
                <template slot-scope="scope">
                  <el-tag :type="scope.row.del_flag == 0 ? 'success' : 'danger'" size="mini">{{ scope.row.del_flag == 0 ? '正常' : '已消耗' }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="create_at" label="时间" width="170" align="center" />
              <el-table-column label="操作" width="80" align="center" fixed="right">
                <template slot-scope="scope">
                  <el-button size="mini" type="text" @click="goUserDetail(scope.row.openid)">详情</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="pagination-wrap">
              <el-pagination
                :current-page="pearlPage.page"
                :page-size="pearlPage.limit"
                :total="pearlPage.total"
                layout="total, prev, pager, next"
                @current-change="(p) => { pearlPage.page = p; loadPearl() }"
              />
            </div>
          </el-tab-pane>

          <!-- 音乐关联 — 两种模式都显示 -->
          <el-tab-pane label="音乐关联" name="music">
            <el-table :data="musicRelList" border size="small" v-loading="currentTabLoading" style="width:100%">
              <el-table-column prop="openid" label="OpenID" min-width="200" align="center" />
              <el-table-column prop="nickName" label="昵称" min-width="100" align="center" />
              <el-table-column prop="phone" label="手机号" width="120" align="center" />
              <el-table-column prop="fansLevel" label="粉丝等级" width="90" align="center">
                <template slot-scope="scope">{{ scope.row.fansLevel || '-' }}</template>
              </el-table-column>
              <el-table-column prop="storeName" label="门店" min-width="120" align="center">
                <template slot-scope="scope">{{ scope.row.storeName || '-' }}</template>
              </el-table-column>
              <el-table-column prop="region" label="大区" width="80" align="center">
                <template slot-scope="scope">{{ scope.row.region || '-' }}</template>
              </el-table-column>
              <el-table-column prop="agentCity" label="代理商" width="100" align="center">
                <template slot-scope="scope">{{ scope.row.agentCity || '-' }}</template>
              </el-table-column>
              <el-table-column prop="musicName" label="音乐名称" min-width="150" align="center">
                <template slot-scope="scope">{{ scope.row.musicName || '-' }}</template>
              </el-table-column>
            </el-table>
            <div class="pagination-wrap">
              <el-pagination
                :current-page="musicRelPage.page"
                :page-size="musicRelPage.limit"
                :total="musicRelPage.total"
                layout="total, prev, pager, next"
                @current-change="(p) => { musicRelPage.page = p; loadMusicRel() }"
              />
            </div>
          </el-tab-pane>
        </el-tabs>
      </template>

      <!-- 未选择活动提示 -->
      <div v-else class="empty-tip">
        <i class="el-icon-document empty-icon"></i>
        <p v-if="activityOptions.length === 0">暂无活动数据</p>
        <p v-else>请先选择活动查看记录</p>
      </div>
    </div>
  </div>
</template>

<script>
import subapi from '@/api/subapi'
import { formatDateTime } from '@/utils/utils.js'

export default {
  computed: {
    // 当前选中的活动对象
    currentActivity() {
      if (!this.searchActivityId) return null
      return this.activityOptions.find(a => String(a.id) === String(this.searchActivityId)) || null
    },
    // 集卡模式
    isCardMode() {
      return this.currentActivity && this.currentActivity.mode === 1
    },
    // 珍珠模式
    isPearlMode() {
      return this.currentActivity && this.currentActivity.mode === 2
    },
    // 当前 Tab 可见列表（用于切换活动时重置到第一个可见 Tab）
    visibleTabs() {
      const tabs = ['beat']
      if (this.isCardMode) {
        tabs.push('prize', 'cardFlow')
      }
      if (this.isPearlMode) {
        tabs.push('lottery', 'pearl')
      }
      tabs.push('music')
      return tabs
    },
    // 当前 Tab 的 loading 状态
    currentTabLoading() {
      const map = {
        beat: this.beatLoading,
        prize: this.prizeLoading,
        cardFlow: this.cardFlowLoading,
        lottery: this.lotteryLoading,
        pearl: this.pearlLoading,
        music: this.musicRelLoading
      }
      return map[this.activeTab] || false
    }
  },
  data() {
    return {
      activeTab: 'beat',
      beatLoading: false,
      prizeLoading: false,
      cardFlowLoading: false,
      lotteryLoading: false,
      pearlLoading: false,
      musicRelLoading: false,
      // 筛选
      searchActivityId: '',
      searchOpenid: '',
      searchNickName: '',
      searchPhone: '',
      searchDateRange: [],
      searchPearlType: '',
      activityOptions: [],
      // 卡片流转子类型
      cardFlowType: 'send',
      // 各 tab 数据 + 分页
      beatList: [],
      beatPage: { page: 1, limit: 10, total: 0 },
      prizeList: [],
      prizePage: { page: 1, limit: 10, total: 0 },
      cardFlowList: [],
      cardFlowPage: { page: 1, limit: 10, total: 0 },
      lotteryList: [],
      lotteryPage: { page: 1, limit: 10, total: 0 },
      pearlList: [],
      pearlPage: { page: 1, limit: 10, total: 0 },
      musicRelList: [],
      musicRelPage: { page: 1, limit: 10, total: 0 }
    }
  },
  created() {
    this.loadActivityOptions()
  },
  methods: {
    // 加载活动列表（保留完整对象以获取 mode 字段）
    loadActivityOptions() {
      subapi._w.muyuActivity.getActivityList({ page: 1, limit: 100 }).then((res) => {
        if (res.code === 1) {
          this.activityOptions = res.data.list || []
        }
      })
    },
    // 切换活动
    handleActivityChange() {
      this.resetAllData()
      // 重置到第一个可见 Tab
      this.$nextTick(() => {
        if (!this.visibleTabs.includes(this.activeTab)) {
          this.activeTab = this.visibleTabs[0] || 'beat'
        }
        if (this.searchActivityId) {
          this.loadCurrentTab()
        }
      })
    },
    // 搜索
    handleSearch() {
      if (!this.searchActivityId) {
        this.$message.warning('请先选择活动')
        return
      }
      this.resetAllPages()
      this.loadCurrentTab()
    },
    // 重置所有分页
    resetAllPages() {
      this.beatPage.page = 1
      this.prizePage.page = 1
      this.cardFlowPage.page = 1
      this.lotteryPage.page = 1
      this.pearlPage.page = 1
      this.musicRelPage.page = 1
    },
    // 重置所有数据和分页（切换活动时用）
    resetAllData() {
      this.beatList = []
      this.prizeList = []
      this.cardFlowList = []
      this.lotteryList = []
      this.pearlList = []
      this.musicRelList = []
      this.resetAllPages()
      this.beatPage.total = 0
      this.prizePage.total = 0
      this.cardFlowPage.total = 0
      this.lotteryPage.total = 0
      this.pearlPage.total = 0
      this.musicRelPage.total = 0
    },
    onTabClick() {
      if (!this.searchActivityId) {
        this.$message.warning('请先选择活动')
        return
      }
      this.loadCurrentTab()
    },
    loadCurrentTab() {
      const map = {
        beat: this.loadBeat,
        prize: this.loadPrize,
        cardFlow: this.loadCardFlow,
        lottery: this.loadLottery,
        pearl: this.loadPearl,
        music: this.loadMusicRel
      }
      if (map[this.activeTab]) map[this.activeTab]()
    },
    // 构建 Java 后端搜索参数
    buildJavaParams(pageObj) {
      const params = {
        currpage: pageObj.page,
        pagesize: pageObj.limit
      }
      if (this.searchActivityId) params.activityId = this.searchActivityId
      if (this.searchOpenid) params.openid = this.searchOpenid
      if (this.searchNickName) params.nickName = this.searchNickName
      if (this.searchPhone) params.phone = this.searchPhone
      if (this.searchDateRange && this.searchDateRange.length === 2) {
        params.startTime = this.searchDateRange[0]
        params.endTime = this.searchDateRange[1]
      }
      return params
    },
    // 构建 PHP 后端搜索参数
    buildPhpParams(pageObj) {
      const params = {
        page: pageObj.page,
        limit: pageObj.limit
      }
      if (this.searchActivityId) params.activityId = this.searchActivityId
      if (this.searchOpenid) params.openid = this.searchOpenid
      return params
    },
    loadBeat() {
      this.beatLoading = true
      subapi._w.muyuActivity.getBeatRecordList(this.buildPhpParams(this.beatPage)).then((res) => {
        this.beatLoading = false
        if (res.code === 1 && res.data) {
          this.beatList = res.data.list || []
          this.beatPage.total = res.data.total || 0
        }
      }).catch(() => { this.beatLoading = false })
    },
    loadPrize() {
      this.prizeLoading = true
      subapi._w.clockInGame.getAwardedPageList(this.buildJavaParams(this.prizePage)).then((res) => {
        this.prizeLoading = false
        if (res.err === 0 && res.data) {
          this.prizeList = res.data.list || []
          this.prizePage.total = parseInt(res.data.total) || 0
        }
      }).catch(() => { this.prizeLoading = false })
    },
    loadCardFlow() {
      this.cardFlowLoading = true
      const params = this.buildJavaParams(this.cardFlowPage)
      const api = this.cardFlowType === 'send'
        ? subapi._w.clockInGame.getSendPageList(params)
        : subapi._w.clockInGame.getReceivePageList(params)
      api.then((res) => {
        this.cardFlowLoading = false
        if (res.err === 0 && res.data) {
          this.cardFlowList = res.data.list || []
          this.cardFlowPage.total = parseInt(res.data.total) || 0
        }
      }).catch(() => { this.cardFlowLoading = false })
    },
    loadLottery() {
      this.lotteryLoading = true
      subapi._w.muyuActivity.getLotteryRecordList(this.buildPhpParams(this.lotteryPage)).then((res) => {
        this.lotteryLoading = false
        if (res.code === 1 && res.data) {
          this.lotteryList = res.data.list || []
          this.lotteryPage.total = res.data.total || 0
        }
      }).catch(() => { this.lotteryLoading = false })
    },
    loadPearl() {
      this.pearlLoading = true
      const params = this.buildPhpParams(this.pearlPage)
      if (this.searchPearlType) params.pearl_type = this.searchPearlType
      subapi._w.muyuActivity.getPearlRecordList(params).then((res) => {
        this.pearlLoading = false
        if (res.code === 1 && res.data) {
          this.pearlList = res.data.list || []
          this.pearlPage.total = res.data.total || 0
        }
      }).catch(() => { this.pearlLoading = false })
    },
    loadMusicRel() {
      this.musicRelLoading = true
      subapi._w.clockInGame.getMusicRelationPageList(this.buildJavaParams(this.musicRelPage)).then((res) => {
        this.musicRelLoading = false
        if (res.err === 0 && res.data) {
          this.musicRelList = res.data.list || []
          this.musicRelPage.total = parseInt(res.data.total) || 0
        }
      }).catch(() => { this.musicRelLoading = false })
    },
    goUserDetail(openid) {
      if (!openid) return
      this.$router.push({
        path: '/activityManage/clockInGame/activityRecord/userDetail',
        query: { openid, activityId: this.searchActivityId || '' }
      })
    },
    formatDateTime
  }
}
</script>

<style lang="scss" scoped>
.activity-record-main {
  padding: 0 14px;

  .title {
    padding-top: 10px;
    padding-bottom: 10px;
    font-size: 16px;
    font-weight: 500;
  }

  .container {
    background: #fff;
    padding: 16px;
    border-radius: 4px;
  }

  .filter-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    margin-bottom: 16px;
    gap: 4px 0;

    .mode-tag {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 500;
      line-height: 1.5;

      &.mode-card {
        background: #e6f7ff;
        color: #1890ff;
      }

      &.mode-pearl {
        background: #fff7e6;
        color: #fa8c16;
      }
    }
  }

  .pagination-wrap {
    margin-top: 12px;
    text-align: right;
  }

  .empty-tip {
    text-align: center;
    padding: 80px 0;
    color: #909399;

    .empty-icon {
      font-size: 48px;
      color: #c0c4cc;
    }

    p {
      margin-top: 16px;
      font-size: 14px;
    }
  }
}
</style>
