<!-- refs ISSUE-167 转盘活动领取记录 -->
<!-- follow-up · 多列展示 + 服务端 CSV 导出 + 7 类筛选（活动/手机号/中奖/核销/奖品/企微/POS/身份） -->
<template>
  <div class="userTag_main">
    <div class="title">领取记录</div>
    <xt-table-page class="xt_table_page" :columns="columns" :data="datas" :total="total" tableTitle="领取记录" :route-data="routeData" :buttons-in-row="false" :showPageSize="false" @on-change="getData">
      <template slot="tableHeaderRight">
        <el-button size="mini" type="primary" plain icon="el-icon-download" :disabled="total === 0" @click="exportData">导出 CSV（最多 5 万行）</el-button>
      </template>
    </xt-table-page>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import XtTablePage from '_c/XtTablePage/index'

export default {
  components: { XtTablePage },
  data() {
    return {
      routeData: { name: 'activityManage_lotteryAct_record_index' },
      total: 0,
      datas: [],
      pageOpitons: { currpage: 1, pagesize: 10 },
      activityList: [],
      giftList: []
    }
  },
  computed: {
    columns() {
      const esc = (s) => (s == null || s === '' ? '/' : String(s).replace(/</g, '&lt;'))
      const sgText = (sg) => {
        sg = String(sg || '').trim()
        if (sg === '2') return '普通用户'
        if (sg === '1') return '门店BA'
        if (sg === '') return '/'
        return '工作人员'
      }
      const activityOptions = (this.activityList || []).map(a => ({ name: a.name + (a.status === 'offline' ? '（下线）' : ''), value: a.id }))
      const giftOptions = (this.giftList || []).map(g => ({ name: g.title, value: g.id }))
      return [
        {
          title: '活动名称', key: 'activity_name', minWidth: 140, align: 'center',
          searchable: true, searchKey: 'lottery_activity_id', searchtype: 'select', selectlist: activityOptions,
          formatter: (row) => `<span>${esc(row.activity_info && row.activity_info.name)}</span>`
        },
        {
          title: '用户', key: 'fans_id', minWidth: 220, align: 'left',
          searchable: true, searchKey: 'fans_id', searchPlaceholder: '输入用户 openid',
          formatter: (row) => {
            const f = row.fans_info || {}
            return `<div style="line-height:1.6;font-size:12px">
              <div><b>${esc(f.nick_name)}</b> <span style="color:#909399">[${sgText(f.shopping_guide)}]</span></div>
              <div style="color:#666">📱 ${esc(f.phone)}</div>
              <div style="color:#999;font-size:11px">openid: ${esc(row.fans_id)}</div>
            </div>`
          }
        },
        {
          title: '手机号', key: 'phone', hideintabel: true, searchable: true, searchKey: 'phone', searchPlaceholder: '手机号模糊匹配'
        },
        {
          title: '用户身份', key: 'shopping_guide', hideintabel: true, searchable: true, searchKey: 'shopping_guide', searchtype: 'select',
          selectlist: [
            { name: '普通用户（粉丝）', value: '2' },
            { name: '门店 BA', value: '1' },
            { name: '工作人员', value: 'staff' },
            { name: '未标记', value: 'unset' }
          ]
        },
        {
          title: '门店 / 组织', key: 'store_info', minWidth: 200, align: 'left',
          formatter: (row) => {
            const s = row.store_info || {}
            return `<div style="line-height:1.6;font-size:12px">
              <div><b>${esc(s.name)}</b></div>
              <div style="color:#666">战区：${esc(s.sort_sell_group_name)}</div>
              <div style="color:#666">大区：${esc(s.sort_region_name)}</div>
              <div style="color:#666">代理商：${esc(s.sort_city_group_name)}</div>
            </div>`
          }
        },
        {
          title: 'POS 会员', key: 'pos_member', width: 180, align: 'left',
          searchable: true, searchKey: 'is_pos', searchtype: 'select',
          selectlist: [
            { name: '已入会', value: '1' },
            { name: '未入会', value: '0' }
          ],
          formatter: (row) => {
            const f = row.fans_info || {}
            const isPos = String(f.is_offline_data || '') === '1'
            if (!isPos) return `<span style="color:#909399">未入会</span>`
            return `<div style="line-height:1.6;font-size:12px">
              <div><b>${esc(f.offline_member_name)}</b></div>
              <div style="color:#666">会员号：${esc(f.member_code)}</div>
              <div style="color:#666">等级：${esc(f.offline_level_name)}</div>
              <div style="color:#666">积分：${esc(f.offline_current_point)}</div>
            </div>`
          }
        },
        {
          title: '企微', key: 'is_wecom_friend', width: 80, align: 'center',
          searchable: true, searchKey: 'is_wecom', searchtype: 'select',
          selectlist: [
            { name: '已加企微', value: '1' },
            { name: '未加企微', value: '0' }
          ],
          formatter: (row) => {
            const isFriend = Number(row.is_wecom_friend) === 1
            const cls = isFriend ? 'el-tag--success' : 'el-tag--info'
            const txt = isFriend ? '已加' : '未加'
            return `<span class="el-tag el-tag--medium ${cls}">${txt}</span>`
          }
        },
        {
          title: '奖品', key: 'gift_id', minWidth: 140, align: 'center',
          searchable: true, searchKey: 'gift_id', searchtype: 'select', selectlist: giftOptions,
          formatter: (row) => `<span>${esc(row.gift_name || (row.lottery_status === '1' ? '谢谢参与' : ''))}</span>`
        },
        {
          title: '中奖状态', key: 'lottery_status', width: 90, align: 'center',
          searchable: true, searchKey: 'lottery_status', searchtype: 'select',
          selectlist: [
            { name: '已中奖', value: '2' },
            { name: '未中奖', value: '1' }
          ],
          formatter: (row) => {
            const v = String(row.lottery_status || '')
            const cls = v === '2' ? 'el-tag--success' : v === '1' ? 'el-tag--info' : 'el-tag--warning'
            const txt = v === '2' ? '已中奖' : v === '1' ? '未中奖' : '待开奖'
            return `<span class="el-tag el-tag--medium ${cls}">${txt}</span>`
          }
        },
        {
          title: '核销人 / 信息', key: 'verify_fans', minWidth: 220, align: 'left',
          searchable: true, searchKey: 'exchange_status', searchtype: 'select',
          selectlist: [
            { name: '已核销', value: '2' },
            { name: '未核销', value: '1' }
          ],
          formatter: (row) => {
            const v = row.verify_fans || {}
            const vs = row.verify_store || {}
            const es = String(row.exchange_status || '')
            const stateTag = es === '2'
              ? `<span class="el-tag el-tag--medium el-tag--success">已核销</span>`
              : `<span class="el-tag el-tag--medium el-tag--info">未核销</span>`
            if (es !== '2' || !row.write_off_openid) {
              return `<div style="line-height:1.6;font-size:12px">${stateTag}</div>`
            }
            return `<div style="line-height:1.6;font-size:12px">
              ${stateTag}
              <div style="margin-top:4px"><b>${esc(v.nick_name)}</b> <span style="color:#909399">[${sgText(v.shopping_guide)}]</span></div>
              <div style="color:#666">📱 ${esc(v.phone)}</div>
              <div style="color:#666">🏬 ${esc(vs.name)}</div>
              <div style="color:#999;font-size:11px">openid: ${esc(row.write_off_openid)}</div>
            </div>`
          }
        },
        {
          title: '中奖 / 核销时间', key: 'createAt', minWidth: 160, align: 'center', searchable: true, searchtype: 'daterange',
          formatter: (row) => {
            const award = row.award_time || row.create_at
            const verify = row.receive_time
            return `<div style="line-height:1.6;font-size:12px">
              <div>中奖：${esc(award)}</div>
              ${verify ? `<div style="color:#67c23a">核销：${esc(verify)}</div>` : ''}
            </div>`
          }
        }
      ]
    }
  },
  created() {
    this.loadFilterOptions()
  },
  methods: {
    loadFilterOptions() {
      mrzzapi._z.lotteryAct.getExchangeFilterOptions({}).then((res) => {
        if (res.err === 0) {
          this.activityList = res.data.activities || []
          this.giftList = res.data.gifts || []
        }
      })
    },
    getDatas() {
      this.$store.commit('user/SET_TABLELOADING', true)
      mrzzapi._z.lotteryAct.getExchangePageRecord(this.pageOpitons).then((res) => {
        this.$store.commit('user/SET_TABLELOADING', false)
        if (res.err === 0) {
          this.datas = res.data.list
          this.total = res.data.total
        }
      })
    },
    getData(val) {
      if (val) { this.pageOpitons = val; this.getDatas() }
    },
    exportData() {
      const baseUrl = process.env.VUE_APP_MRZZ_URL || 'https://mrzz.osmyxy.com/api/'
      const token = document.cookie.replace(/(?:(?:^|.*;\s*)Mrzz-Token\s*=\s*([^;]*).*$)|^.*$/, '$1')
      const params = ['token=' + encodeURIComponent(token)]
      const opt = this.pageOpitons || {}
      const fields = ['lottery_activity_id', 'fans_id', 'phone', 'shopping_guide', 'is_pos', 'is_wecom', 'gift_id', 'lottery_status', 'exchange_status']
      fields.forEach(f => {
        if (opt[f] !== undefined && opt[f] !== '' && opt[f] !== null) {
          params.push(f + '=' + encodeURIComponent(opt[f]))
        }
      })
      if (opt.createAt && opt.createAt.length === 2) {
        params.push('createAt[]=' + encodeURIComponent(opt.createAt[0]))
        params.push('createAt[]=' + encodeURIComponent(opt.createAt[1]))
      }
      window.open(baseUrl + 'zfs.lottery_activity/exportRecord?' + params.join('&'), '_blank')
    }
  }
}
</script>

<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
  .title { font-weight: 600; font-size: 24px; color: #409EFF; letter-spacing: 4px; }
}
</style>
