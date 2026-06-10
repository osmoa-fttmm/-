<template>
  <div class="ai-insight-card">
    <div class="card-header">
      <div class="title-area">
        <i class="el-icon-cpu" />
        <span class="title">{{ title }}</span>
        <el-tag v-if="fromCache" size="mini" type="info">缓存</el-tag>
      </div>
      <div class="action-area">
        <span v-if="cachedAt" class="cache-time">{{ cachedAt }}</span>
        <el-button
          type="text"
          size="mini"
          icon="el-icon-refresh"
          :loading="loading"
          @click="$emit('refresh')"
        >刷新</el-button>
      </div>
    </div>
    <div v-loading="loading" class="card-body" :element-loading-text="'AI 正在分析...'">
      <div v-if="!loading && insights.length === 0" class="empty-state">
        <i class="el-icon-data-analysis" />
        <span>点击刷新获取 AI 洞察</span>
      </div>
      <div v-for="(item, idx) in insights" :key="idx" class="insight-item">
        <div class="insight-header">
          <i :class="typeIcon(item.type)" :style="{ color: typeColor(item.type) }" />
          <span class="insight-title">{{ item.title }}</span>
        </div>
        <div class="insight-content">{{ item.content }}</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AiInsightCard',
  props: {
    title: { type: String, default: 'AI 经营洞察' },
    insights: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    cachedAt: { type: String, default: '' },
    fromCache: { type: Boolean, default: false }
  },
  methods: {
    typeIcon(type) {
      const map = {
        positive: 'el-icon-success',
        warning: 'el-icon-warning',
        suggestion: 'el-icon-info'
      }
      return map[type] || 'el-icon-info'
    },
    typeColor(type) {
      const map = {
        positive: '#67C23A',
        warning: '#E6A23C',
        suggestion: '#409EFF'
      }
      return map[type] || '#909399'
    }
  }
}
</script>

<style lang="scss" scoped>
.ai-insight-card {
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.06);
  border-left: 3px solid #409EFF;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 14px 20px 10px;
    border-bottom: 1px solid #EBEEF5;

    .title-area {
      display: flex;
      align-items: center;
      gap: 8px;

      .el-icon-cpu { font-size: 18px; color: #409EFF; }
      .title { font-size: 15px; font-weight: 600; color: #303133; }
    }

    .action-area {
      display: flex;
      align-items: center;
      gap: 8px;

      .cache-time { font-size: 12px; color: #C0C4CC; }
    }
  }

  .card-body {
    padding: 16px 20px;
    min-height: 120px;
  }

  .empty-state {
    text-align: center;
    padding: 30px 0;
    color: #C0C4CC;

    i { font-size: 36px; display: block; margin-bottom: 8px; }
    span { font-size: 13px; }
  }

  .insight-item {
    padding: 10px 0;

    & + .insight-item { border-top: 1px dashed #EBEEF5; }

    .insight-header {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 6px;

      i { font-size: 16px; }
      .insight-title { font-size: 14px; font-weight: 600; color: #303133; }
    }

    .insight-content {
      font-size: 13px;
      color: #606266;
      line-height: 1.7;
      padding-left: 22px;
    }
  }
}
</style>
