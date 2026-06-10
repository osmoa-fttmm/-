<template>
  <div class="wecom-tag">
    <div class="title">客户标签</div>
    <div style="margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
      <el-button size="small" type="primary" icon="el-icon-refresh" :loading="syncing" @click="syncData">
        {{ syncing ? '同步中...' : '同步客户标签' }}
      </el-button>
      <el-tag size="small" effect="plain">{{ groups.length }} 个标签组，{{ totalTags }} 个标签</el-tag>
      <el-tag size="small" type="success" effect="plain">{{ mappedTags }} 个已映射小程序</el-tag>
      <el-tag size="small" type="info" effect="plain" v-if="unmappedTags > 0">{{ unmappedTags }} 个未映射</el-tag>
    </div>

    <div class="tag-grid">
      <div class="tag-card" v-for="group in groups" :key="group.group_id" :class="{ 'mapped': group.mini_sort_id }">
        <div class="card-header">
          <div class="header-left">
            <span class="group-name">{{ group.group_name }}</span>
            <el-tag size="mini" type="info" effect="plain">{{ (group.tags || []).length }}</el-tag>
          </div>
          <div class="header-right">
            <el-tooltip v-if="group.mini_sort_id" :content="'关联小程序: ' + group.mini_sort_name" placement="top">
              <el-tag size="mini" type="success" effect="light">
                <i class="el-icon-link"></i> {{ group.mini_mapped_count }}/{{ (group.tags || []).length }}
              </el-tag>
            </el-tooltip>
            <el-tag v-else size="mini" type="info" effect="plain">未关联</el-tag>
          </div>
        </div>
        <div class="card-body">
          <el-tooltip
            v-for="tag in group.tags"
            :key="tag.id"
            :content="tag.mini_mapped ? '已映射 → ' + tag.mini_label_name : '未映射小程序标签'"
            placement="top"
          >
            <el-tag
              size="medium"
              :type="tag.mini_mapped ? getTagType(group.group_name) : 'info'"
              :effect="tag.mini_mapped ? 'plain' : 'light'"
              class="tag-item"
              :class="{ 'unmapped': !tag.mini_mapped }"
            >
              <i v-if="tag.mini_mapped" class="el-icon-link" style="margin-right: 2px;"></i>
              {{ tag.name }}
            </el-tag>
          </el-tooltip>
          <span v-if="!group.tags || group.tags.length === 0" class="empty-text">暂无标签</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

export default {
  name: 'wecom_tag_index',
  data() {
    return {
      groups: [],
      syncing: false
    }
  },
  computed: {
    totalTags() {
      return this.groups.reduce((sum, g) => sum + (g.tags || []).length, 0)
    },
    mappedTags() {
      return this.groups.reduce((sum, g) => sum + (g.mini_mapped_count || 0), 0)
    },
    unmappedTags() {
      return this.totalTags - this.mappedTags
    }
  },
  mounted() {
    this.fetchData()
  },
  methods: {
    fetchData() {
      mrzzapi._z.wecom.getCorpTagList().then(res => {
        if (res.code == 200) {
          this.groups = res.data || []
        }
      })
    },
    syncData() {
      this.syncing = true
      mrzzapi._z.wecom.syncCorpTags().then(res => {
        this.syncing = false
        if (res.code == 200) {
          this.$message.success('同步完成: ' + res.data.groups + ' 个标签组，' + res.data.tags + ' 个标签')
          this.fetchData()
        } else {
          this.$message.error(res.msg || '同步失败')
        }
      }).catch(() => { this.syncing = false })
    },
    getTagType(groupName) {
      const map = {
        '客户等级': '',
        '卡级': 'warning',
        '皮肤类型': 'success',
        '肌肤需求': 'success',
        '年龄段': 'info',
        '生日月份': 'info',
        '消费习惯': 'danger',
        '购买频次': 'danger',
        '活动偏好': 'warning',
        '主要使用系列': '',
        '沟通风格': 'warning',
        '过往选购途径': 'danger',
        '顾客类型': ''
      }
      return map[groupName] || ''
    }
  }
}
</script>

<style lang="scss" scoped>
.wecom-tag {
  padding: 20px;

  .title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 16px;
  }

  .tag-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }

  .tag-card {
    background: #fff;
    border: 1px solid #EBEEF5;
    border-radius: 8px;
    overflow: hidden;
    transition: border-color 0.2s;

    &.mapped {
      border-color: #c2e7b0;
    }

    .card-header {
      padding: 12px 16px;
      background: #FAFAFA;
      border-bottom: 1px solid #EBEEF5;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .header-left {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .group-name {
        font-size: 14px;
        font-weight: 600;
        color: #303133;
      }
    }

    .card-body {
      padding: 12px 16px;

      .tag-item {
        margin: 0 6px 8px 0;
        cursor: default;

        &.unmapped {
          opacity: 0.5;
          border-style: dashed;
        }
      }

      .empty-text {
        color: #C0C4CC;
        font-size: 13px;
      }
    }
  }
}
</style>
