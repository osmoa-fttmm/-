/**
 * 用户活动详情
 */
<template>
  <div class="user-detail-main">
    <div class="head">
      <el-button size="medium" @click="goBack" icon="el-icon-back" type="primary">返回活动记录</el-button>
    </div>

    <!-- 用户信息 -->
    <div class="user-card">
      <div class="user-info-item"><span class="label">OpenID:</span> {{ openid }}</div>
      <div class="user-info-item" v-if="activityId"><span class="label">活动ID:</span> {{ activityId }}</div>
      <div class="user-info-item" v-if="userInfo.nickName"><span class="label">昵称:</span> {{ userInfo.nickName }}</div>
      <div class="user-info-item" v-if="userInfo.phone"><span class="label">手机号:</span> {{ userInfo.phone }}</div>
      <div class="user-info-item" v-if="userInfo.avatarUrl">
        <span class="label">头像:</span>
        <img :src="userInfo.avatarUrl" class="user-avatar" />
      </div>
    </div>

    <!-- Tabs -->
    <el-tabs v-model="activeTab" @tab-click="onTabClick">
      <el-tab-pane label="敲击记录" name="beat">
        <el-table :data="beatList" border size="small" v-loading="beatLoading" style="width:100%">
          <el-table-column prop="createAt" label="敲击时间" width="170" align="center">
            <template slot-scope="scope">{{ scope.row.createAt ? formatDateTime(scope.row.createAt) : '-' }}</template>
          </el-table-column>
          <el-table-column prop="beatCount" label="敲击次数" width="100" align="center">
            <template slot-scope="scope">{{ scope.row.beatCount || 0 }}</template>
          </el-table-column>
          <el-table-column prop="remark" label="备注" min-width="150" align="center">
            <template slot-scope="scope">{{ scope.row.remark || '-' }}</template>
          </el-table-column>
        </el-table>
        <div class="pagination-wrap">
          <el-pagination :current-page="beatPage.page" :page-size="beatPage.limit" :total="beatPage.total" layout="total, prev, pager, next" @current-change="(p) => { beatPage.page = p; loadBeat() }" />
        </div>
      </el-tab-pane>

      <el-tab-pane label="获奖记录" name="prize">
        <el-table :data="prizeList" border size="small" v-loading="prizeLoading" style="width:100%">
          <el-table-column prop="createAt" label="时间" width="170" align="center">
            <template slot-scope="scope">{{ scope.row.createAt ? formatDateTime(scope.row.createAt) : '-' }}</template>
          </el-table-column>
          <el-table-column label="类型" width="100" align="center">
            <template slot-scope="scope">
              <el-tag v-if="scope.row.giftCategory == '1'" type="success" size="mini">福卡</el-tag>
              <el-tag v-else-if="scope.row.giftCategory == '2'" type="info" size="mini">珍珠币</el-tag>
              <el-tag v-else size="mini">合成大福卡</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="name" label="名称" min-width="100" align="center">
            <template slot-scope="scope">{{ scope.row.name || '-' }}</template>
          </el-table-column>
          <el-table-column label="来源" width="100" align="center">
            <template slot-scope="scope">
              <el-tag :type="scope.row.isGive == '1' ? 'success' : 'info'" size="mini">{{ scope.row.isGive == '1' ? '赠送获得' : '敲蚌获得' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="已使用" width="80" align="center">
            <template slot-scope="scope">{{ scope.row.isUsed == '1' ? '是' : '否' }}</template>
          </el-table-column>
          <el-table-column prop="score" label="珍珠币" width="80" align="center">
            <template slot-scope="scope">{{ scope.row.score || '-' }}</template>
          </el-table-column>
        </el-table>
        <div class="pagination-wrap">
          <el-pagination :current-page="prizePage.page" :page-size="prizePage.limit" :total="prizePage.total" layout="total, prev, pager, next" @current-change="(p) => { prizePage.page = p; loadPrize() }" />
        </div>
      </el-tab-pane>

      <el-tab-pane label="卡片流转" name="cardFlow">
        <div style="margin-bottom:8px">
          <el-radio-group v-model="cardFlowType" size="mini" @change="loadCardFlow">
            <el-radio-button label="send">赠送</el-radio-button>
            <el-radio-button label="receive">领取</el-radio-button>
          </el-radio-group>
        </div>
        <el-table :data="cardFlowList" border size="small" v-loading="cardFlowLoading" style="width:100%">
          <el-table-column prop="giveOpenid" label="赠送人" min-width="200" align="center" />
          <el-table-column label="状态" width="100" align="center">
            <template slot-scope="scope">
              <el-tag :type="scope.row.status == '1' ? 'warning' : scope.row.status == '2' ? 'success' : 'danger'" size="mini">
                {{ scope.row.status == '1' ? '待领取' : scope.row.status == '2' ? '已领取' : '已撤回' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="openid" label="领取人" min-width="200" align="center" />
          <el-table-column label="福卡" min-width="100" align="center">
            <template slot-scope="scope">{{ (scope.row.woodenFishAwardedRecord && scope.row.woodenFishAwardedRecord.name) || '-' }}</template>
          </el-table-column>
          <el-table-column prop="createAt" label="时间" width="170" align="center">
            <template slot-scope="scope">{{ scope.row.createAt ? formatDateTime(scope.row.createAt) : '-' }}</template>
          </el-table-column>
        </el-table>
        <div class="pagination-wrap">
          <el-pagination :current-page="cardFlowPage.page" :page-size="cardFlowPage.limit" :total="cardFlowPage.total" layout="total, prev, pager, next" @current-change="(p) => { cardFlowPage.page = p; loadCardFlow() }" />
        </div>
      </el-tab-pane>

      <el-tab-pane label="抽奖记录" name="lottery">
        <div v-if="!activityId" style="text-align:center;padding:40px 0;color:#909399;font-size:14px;">
          请从活动记录页选择具体活动后查看抽奖记录
        </div>
        <el-table v-else :data="lotteryList" border size="small" v-loading="lotteryLoading" style="width:100%">
          <el-table-column label="等级" width="100" align="center">
            <template slot-scope="scope">
              <el-tag v-if="scope.row.prize_level === 1" type="danger" size="mini">一等奖</el-tag>
              <el-tag v-else-if="scope.row.prize_level === 2" type="warning" size="mini">二等奖</el-tag>
              <el-tag v-else-if="scope.row.prize_level === 3" size="mini">三等奖</el-tag>
              <el-tag v-else type="info" size="mini">参与奖</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="prize_name" label="奖品" min-width="150" align="center" />
          <el-table-column prop="gift_id" label="礼品ID" min-width="120" align="center">
            <template slot-scope="scope">{{ scope.row.gift_id || '-' }}</template>
          </el-table-column>
          <el-table-column prop="create_at" label="时间" width="170" align="center" />
        </el-table>
        <div v-if="activityId" class="pagination-wrap">
          <el-pagination :current-page="lotteryPage.page" :page-size="lotteryPage.limit" :total="lotteryPage.total" layout="total, prev, pager, next" @current-change="(p) => { lotteryPage.page = p; loadLottery() }" />
        </div>
      </el-tab-pane>

      <el-tab-pane label="珍珠记录" name="pearl">
        <div v-if="!activityId" style="text-align:center;padding:40px 0;color:#909399;font-size:14px;">
          请从活动记录页选择具体活动后查看珍珠记录
        </div>
        <el-table v-else :data="pearlList" border size="small" v-loading="pearlLoading" style="width:100%">
          <el-table-column label="类型" width="100" align="center">
            <template slot-scope="scope">
              <el-tag v-if="scope.row.pearl_type === 1" size="mini">白珍珠</el-tag>
              <el-tag v-else-if="scope.row.pearl_type === 2" type="warning" size="mini">金珍珠</el-tag>
              <el-tag v-else type="info" size="mini">黑珍珠</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="来源" width="80" align="center">
            <template slot-scope="scope">{{ scope.row.source === 1 ? '敲蚌' : '兑换' }}</template>
          </el-table-column>
          <el-table-column label="状态" width="80" align="center">
            <template slot-scope="scope">{{ scope.row.del_flag == 0 ? '正常' : '已消耗' }}</template>
          </el-table-column>
          <el-table-column prop="create_at" label="时间" width="170" align="center" />
        </el-table>
        <div v-if="activityId" class="pagination-wrap">
          <el-pagination :current-page="pearlPage.page" :page-size="pearlPage.limit" :total="pearlPage.total" layout="total, prev, pager, next" @current-change="(p) => { pearlPage.page = p; loadPearl() }" />
        </div>
      </el-tab-pane>

      <el-tab-pane label="音乐偏好" name="music">
        <el-table :data="musicRelList" border size="small" v-loading="musicLoading" style="width:100%">
          <el-table-column prop="musicName" label="选用音乐" min-width="200" align="center">
            <template slot-scope="scope">{{ scope.row.musicName || '-' }}</template>
          </el-table-column>
        </el-table>
        <div class="pagination-wrap">
          <el-pagination :current-page="musicRelPage.page" :page-size="musicRelPage.limit" :total="musicRelPage.total" layout="total, prev, pager, next" @current-change="(p) => { musicRelPage.page = p; loadMusicRel() }" />
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import subapi from '@/api/subapi'
import { formatDateTime } from '@/utils/utils.js'

export default {
  data() {
    return {
      openid: '',
      activityId: '',
      userInfo: { nickName: '', phone: '', avatarUrl: '' },
      activeTab: 'beat',
      cardFlowType: 'send',
      // 各 tab
      beatList: [], beatLoading: false, beatPage: { page: 1, limit: 10, total: 0 },
      prizeList: [], prizeLoading: false, prizePage: { page: 1, limit: 10, total: 0 },
      cardFlowList: [], cardFlowLoading: false, cardFlowPage: { page: 1, limit: 10, total: 0 },
      lotteryList: [], lotteryLoading: false, lotteryPage: { page: 1, limit: 10, total: 0 },
      pearlList: [], pearlLoading: false, pearlPage: { page: 1, limit: 10, total: 0 },
      musicRelList: [], musicLoading: false, musicRelPage: { page: 1, limit: 10, total: 0 }
    }
  },
  created() {
    this.openid = this.$route.query.openid || ''
    this.activityId = this.$route.query.activityId || ''
    if (this.openid) {
      this.loadCurrentTab()
      this.loadUserInfo()
    }
  },
  methods: {
    loadUserInfo() {
      subapi._w.clockInGame.getUserInfo({ openid: this.openid }).then((res) => {
        if ((res.err === 0 || res.code === 1) && res.data) {
          this.userInfo = {
            nickName: res.data.nickName || res.data.nickname || '',
            phone: res.data.phone || res.data.mobile || '',
            avatarUrl: res.data.avatarUrl || res.data.avatar || ''
          }
        }
      }).catch(() => {})
    },
    goBack() {
      this.$router.push({ path: '/activityManage/clockInGame/activityRecord/index' })
    },
    onTabClick() {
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
    buildJavaParams(pageObj) {
      return {
        currpage: pageObj.page,
        pagesize: pageObj.limit,
        openid: this.openid
      }
    },
    loadBeat() {
      this.beatLoading = true
      subapi._w.clockInGame.getBeatPageList(this.buildJavaParams(this.beatPage)).then((res) => {
        this.beatLoading = false
        if (res.err === 0 && res.data) {
          this.beatList = res.data.list || []
          this.beatPage.total = parseInt(res.data.total) || 0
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
      subapi._w.muyuActivity.getLotteryRecordList({
        activityId: this.activityId,
        page: this.lotteryPage.page,
        limit: this.lotteryPage.limit,
        openid: this.openid
      }).then((res) => {
        this.lotteryLoading = false
        if (res.code === 1 && res.data) {
          this.lotteryList = res.data.list || []
          this.lotteryPage.total = res.data.total || 0
        }
      }).catch(() => { this.lotteryLoading = false })
    },
    loadPearl() {
      this.pearlLoading = true
      subapi._w.muyuActivity.getPearlRecordList({
        activityId: this.activityId,
        page: this.pearlPage.page,
        limit: this.pearlPage.limit,
        openid: this.openid
      }).then((res) => {
        this.pearlLoading = false
        if (res.code === 1 && res.data) {
          this.pearlList = res.data.list || []
          this.pearlPage.total = res.data.total || 0
        }
      }).catch(() => { this.pearlLoading = false })
    },
    loadMusicRel() {
      this.musicLoading = true
      subapi._w.clockInGame.getMusicRelationPageList(this.buildJavaParams(this.musicRelPage)).then((res) => {
        this.musicLoading = false
        if (res.err === 0 && res.data) {
          this.musicRelList = res.data.list || []
          this.musicRelPage.total = parseInt(res.data.total) || 0
        }
      }).catch(() => { this.musicLoading = false })
    },
    formatDateTime
  }
}
</script>

<style lang="scss" scoped>
.user-detail-main {
  padding: 0 14px;

  .head {
    padding: 10px 0;
  }

  .user-card {
    background: #fff;
    padding: 16px 20px;
    border-radius: 4px;
    margin-bottom: 16px;
    box-shadow: 0 1px 4px rgba(0,0,0,0.08);
    display: flex;
    gap: 32px;
    flex-wrap: wrap;

    .user-info-item {
      font-size: 14px;
      color: #303133;

      .label {
        font-weight: 600;
        color: #606266;
      }

      .user-avatar {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        vertical-align: middle;
        margin-left: 4px;
      }
    }
  }

  .pagination-wrap {
    margin-top: 12px;
    text-align: right;
  }
}
</style>
