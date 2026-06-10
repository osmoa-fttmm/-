<template>
  <div class="wechatoa-fans">
    <div class="title">公众号用户</div>
    <xt-table-page
      ref="tableRef"
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="公众号用户列表"
      :route-data="routeData"
      :buttons-in-row="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button
          size="mini"
          type="primary"
          icon="el-icon-refresh"
          :loading="syncLoading"
          @click="handleSyncAll"
        >
          {{ syncLoading ? syncProgressText : '同步全部用户' }}
        </el-button>
      </template>
    </xt-table-page>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import XtTablePage from '_c/XtTablePage/index'

export default {
  name: 'wechatOA_fans_index',
  components: { XtTablePage },
  data() {
    return {
      total: 0,
      datas: [],
      syncLoading: false,
      syncProgressText: '同步中...',
      syncTimer: null,
      routeData: { name: 'wechatOA_fans_index' },
      pageOptions: {
        currpage: 1,
        pagesize: 10
      }
    }
  },
  beforeDestroy() {
    this.clearSyncTimer()
  },
  computed: {
    columns() {
      return [
        {
          title: '头像/昵称',
          key: 'nickname',
          minWidth: 160,
          align: 'center',
          formatter: (row) => {
            const safeAvatar = row.avatar ? this.escapeHtml(row.avatar) : ''
            const avatar = safeAvatar
              ? `<img src="${safeAvatar}" alt="${this.escapeHtml(row.nickname) || '用户头像'}" onerror="this.style.display='none'" style="width:28px;height:28px;border-radius:50%;vertical-align:middle;margin-right:6px;" />`
              : '<i class="el-icon-user-solid" style="font-size:22px;vertical-align:middle;margin-right:6px;color:#C0C4CC;"></i>'
            const name = this.escapeHtml(row.nickname) || '未设置昵称'
            return avatar + '<span style="vertical-align:middle;">' + name + '</span>'
          }
        },
        {
          title: 'OpenID',
          key: 'openid',
          minWidth: 220,
          align: 'center',
          searchable: true,
          showOverflowTooltip: true
        },
        {
          title: '关注状态',
          key: 'subscribe',
          width: 100,
          align: 'center',
          searchable: true,
          selectlist: [
            { name: '已关注', value: '1' },
            { name: '已取关', value: '0' }
          ],
          formatter: function(row) {
            if (row.subscribe === 1 || row.subscribe === '1') {
              return '<span class="status-tag status-tag--success">已关注</span>'
            }
            return '<span class="status-tag status-tag--danger">已取关</span>'
          }
        },
        {
          title: '关注时间',
          key: 'subscribe_time_fmt',
          width: 170,
          align: 'center',
          searchable: true,
          searchtype: 'daterange',
          formatter: function(row) {
            return row.subscribe_time_fmt || '--'
          }
        },
        {
          title: '关注来源',
          key: 'subscribe_scene',
          width: 160,
          align: 'center',
          formatter: function(row) {
            const sceneMap = {
              ADD_SCENE_SEARCH: '搜索',
              ADD_SCENE_ACCOUNT_MIGRATION: '公众号迁移',
              ADD_SCENE_PROFILE_CARD: '名片分享',
              ADD_SCENE_QR_CODE: '扫二维码',
              ADD_SCENE_PROFILE_LINK: '图文页链接',
              ADD_SCENE_PROFILE_ITEM: '图文页右上角菜单',
              ADD_SCENE_PAID: '支付后关注',
              ADD_SCENE_WECHAT_ADVERTISEMENT: '微信广告',
              ADD_SCENE_REPRINT: '转载',
              ADD_SCENE_LIVESTREAM: '视频号直播',
              ADD_SCENE_CHANNELS: '视频号',
              ADD_SCENE_OTHERS: '其他'
            }
            return sceneMap[row.subscribe_scene] || row.subscribe_scene || '--'
          }
        },
        {
          title: '小程序匹配',
          key: 'has_mini_match',
          width: 110,
          align: 'center',
          searchable: true,
          selectlist: [
            { name: '已匹配', value: '1' },
            { name: '未匹配', value: '0' }
          ],
          formatter: function(row) {
            if (row.has_mini_match === 1 || row.has_mini_match === '1') {
              return '<span class="status-tag status-tag--success">已匹配</span>'
            }
            return '<span class="status-tag status-tag--info">未匹配</span>'
          }
        },
        {
          title: 'UnionID',
          key: 'unionid',
          minWidth: 200,
          align: 'center',
          searchable: true,
          showOverflowTooltip: true,
          formatter: function(row) {
            return row.unionid || '--'
          }
        }
      ]
    }
  },
  methods: {
    escapeHtml(str) {
      if (!str) return str
      return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    },
    getDatas() {
      this.$store.commit('user/SET_TABLELOADING', true)
      mrzzapi._z.wechatOA.getUserList(this.pageOptions).then(res => {
        if (res.code === 200 && res.data) {
          this.datas = res.data.list || []
          this.total = res.data.total || 0
        } else {
          this.$message.error(res.msg || '获取用户列表失败')
        }
      }).catch(() => {
        this.$message.error('获取用户列表失败')
      }).finally(() => {
        this.$store.commit('user/SET_TABLELOADING', false)
      })
    },
    getData(val) {
      if (val) {
        this.pageOptions = { ...val }
        // XtTablePage 的 makeData 只会自动处理 createAt 字段的日期范围
        // 对于 subscribe_time_fmt 日期范围，值不会被 makeData 传递过来
        // 所以我们从 XtTablePage 的 vars 中手动取值
        const tableVars = this.$refs.tableRef && this.$refs.tableRef.vars
        if (tableVars && Array.isArray(tableVars.subscribe_time_fmt) && tableVars.subscribe_time_fmt.length === 2) {
          this.pageOptions.subscribe_time_start = tableVars.subscribe_time_fmt[0]
          this.pageOptions.subscribe_time_end = tableVars.subscribe_time_fmt[1]
        } else {
          // 重置时清除日期参数
          delete this.pageOptions.subscribe_time_start
          delete this.pageOptions.subscribe_time_end
        }
        // 如果 XtTablePage 因为 createAt 映射传了 startTime/endTime，也移除
        if (this.pageOptions.startTime) delete this.pageOptions.startTime
        if (this.pageOptions.endTime) delete this.pageOptions.endTime
        this.getDatas()
      }
    },
    handleSyncAll() {
      this.$confirm('确定要同步全部公众号用户吗？用户量较大时需要几分钟。', '确认同步', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }).then(() => {
        this.syncLoading = true
        this.syncProgressText = '正在获取用户列表...'
        mrzzapi._z.wechatOA.syncAllUsers().then(res => {
          if (res.code === 200 && res.data) {
            if (res.data.async) {
              // 异步模式：后台处理中，开始轮询进度
              this.syncProgressText = '正在获取用户列表...'
              this.startSyncPolling()
            } else {
              // 同步模式（用户量小时直接返回结果）
              this.syncLoading = false
              this.$message.success(`同步完成：共 ${res.data.total || 0} 人，本次同步 ${res.data.synced || 0} 人`)
              this.getDatas()
            }
          } else if (res.code === 429) {
            this.syncLoading = false
            this.$message.warning(res.msg || '同步正在进行中，请稍后再试')
            this.startSyncPolling()
            this.syncLoading = true
          } else {
            this.syncLoading = false
            this.$message.error(res.msg || '同步失败')
          }
        }).catch(() => {
          // 请求可能超时但后台已开始同步，尝试轮询进度
          this.syncProgressText = '同步中...'
          this.startSyncPolling()
        })
      }).catch(() => {})
    },
    startSyncPolling() {
      this.clearSyncTimer()
      this.syncTimer = setInterval(() => {
        mrzzapi._z.wechatOA.syncStatus().then(res => {
          if (res.code === 200 && res.data) {
            const d = res.data
            if (d.status === 'running') {
              if (d.phase === 'fetching_openids' || !d.total) {
                this.syncProgressText = '正在获取用户列表...'
              } else {
                this.syncProgressText = `同步中 ${d.synced || 0}/${d.total}...`
              }
            } else if (d.status === 'done') {
              this.clearSyncTimer()
              this.syncLoading = false
              this.$message.success(`同步完成：共 ${d.total || 0} 人，已同步 ${d.synced || 0} 人`)
              this.getDatas()
            } else if (d.status === 'error') {
              this.clearSyncTimer()
              this.syncLoading = false
              this.$message.error(d.message || '同步异常')
            } else {
              // idle
              this.clearSyncTimer()
              this.syncLoading = false
            }
          }
        }).catch(() => {})
      }, 3000)
    },
    clearSyncTimer() {
      if (this.syncTimer) {
        clearInterval(this.syncTimer)
        this.syncTimer = null
      }
    }
  }
}
</script>

<style lang="scss" scoped>
@import "~@/styles/variables.scss";

.wechatoa-fans {
  padding: 0 14px;
}
</style>
