<template>
  <div class="top-mini-bar" v-loading="loading">
    <div class="card-header">
      <span class="title">{{ title }}</span>
      <el-button v-if="linkTo" type="text" size="mini" @click="$emit('view-more')">
        查看更多 <i class="el-icon-arrow-right" />
      </el-button>
    </div>
    <div class="card-body">
      <div v-if="!loading && list.length === 0" class="empty-state">
        <i class="el-icon-s-data" />
        <span>暂无数据</span>
      </div>
      <div v-for="(item, idx) in list" :key="idx" class="bar-item" @click="$emit('item-click', item)">
        <div class="bar-label">
          <span class="rank" :class="'rank-' + (idx + 1)">{{ idx + 1 }}</span>
          <span class="name" :title="item.name">{{ item.name }}</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" :style="{ width: barWidth(item) + '%', background: barColor(idx) }" />
        </div>
        <span class="bar-value">{{ formatAmount(item.amount) }}</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TopMiniBar',
  props: {
    title: { type: String, default: 'TOP5' },
    list: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    linkTo: { type: String, default: '' }
  },
  methods: {
    barWidth(item) {
      if (!this.list.length) return 0
      const max = this.list[0].amount || 1
      return Math.max(5, (item.amount / max) * 100)
    },
    barColor(idx) {
      const colors = ['#409EFF', '#53a8ff', '#66b1ff', '#79bbff', '#8cc5ff']
      return colors[idx] || '#a0cfff'
    },
    formatAmount(val) {
      const num = Number(val)
      if (num >= 10000) return (num / 10000).toFixed(1) + '万'
      return num.toLocaleString('zh-CN', { maximumFractionDigits: 0 })
    }
  }
}
</script>

<style lang="scss" scoped>
.top-mini-bar {
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.06);
  padding: 16px 20px;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;

    .title { font-size: 15px; font-weight: 600; color: #303133; }
  }

  .card-body { min-height: 160px; }

  .empty-state {
    text-align: center; padding: 40px 0; color: #C0C4CC;
    i { font-size: 36px; display: block; margin-bottom: 8px; }
  }

  .bar-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 0;
    cursor: pointer;

    &:hover { background: #f5f7fa; margin: 0 -8px; padding: 6px 8px; border-radius: 3px; }

    .bar-label {
      display: flex;
      align-items: center;
      gap: 6px;
      width: 120px;
      flex-shrink: 0;

      .rank {
        display: inline-flex;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: #DCDFE6;
        color: #fff;
        font-size: 11px;
        font-weight: 700;
        align-items: center;
        justify-content: center;

        &.rank-1 { background: #409EFF; }
        &.rank-2 { background: #53a8ff; }
        &.rank-3 { background: #66b1ff; }
      }

      .name {
        font-size: 13px;
        color: #303133;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    .bar-track {
      flex: 1;
      height: 14px;
      background: #F2F6FC;
      border-radius: 7px;
      overflow: hidden;

      .bar-fill {
        height: 100%;
        border-radius: 7px;
        transition: width 0.6s ease;
      }
    }

    .bar-value {
      font-size: 12px;
      color: #606266;
      font-weight: 600;
      width: 60px;
      text-align: right;
      flex-shrink: 0;
    }
  }
}
</style>
