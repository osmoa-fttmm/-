<template>
  <div class="memberPolicy_main">
    <div class="title">秉坤会员政策</div>
    <el-card class="cardbox" v-loading="loading">
      <div slot="header">
        <span>模块开关管理</span>
        <span style="color: #999; font-size: 12px; margin-left: 12px">控制小程序会员政策页各模块及段落的显示/隐藏</span>
      </div>

      <div class="section-list">
        <div v-for="section in tree" :key="section.id" class="section-block">
          <!-- 章节头 -->
          <div class="section-header">
            <span class="section-num">{{ chineseNum(section._index) }}</span>
            <span class="section-title">{{ section.title }}</span>
            <el-switch
              :value="section.is_visible === 1 || section.is_visible === '1'"
              active-text="显示"
              inactive-text="隐藏"
              @change="handleToggle(section, $event)"
            />
          </div>
          <!-- 子项列表 -->
          <div class="child-list" v-if="section.children && section.children.length">
            <div
              v-for="child in section.children"
              :key="child.id"
              class="child-row"
              :class="{ 'is-hidden': !(child.is_visible === 1 || child.is_visible === '1') }"
            >
              <span class="child-title">{{ child.title }}</span>
              <el-switch
                size="small"
                :value="child.is_visible === 1 || child.is_visible === '1'"
                :disabled="!(section.is_visible === 1 || section.is_visible === '1')"
                @change="handleToggle(child, $event)"
              />
            </div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

const CHINESE_NUMS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十']

export default {
  name: 'ThirdpartyMemberPolicy',
  data() {
    return {
      loading: false,
      tree: []
    }
  },
  mounted() {
    this.loadTree()
  },
  methods: {
    chineseNum(index) {
      return index < CHINESE_NUMS.length ? CHINESE_NUMS[index] : String(index + 1)
    },
    loadTree() {
      this.loading = true
      mrzzapi.memberPolicy.getTree().then(res => {
        if (res && res.data) {
          // 给可见的章节分配序号
          let idx = 0
          this.tree = res.data.map(s => {
            s._index = idx++
            return s
          })
        }
      }).finally(() => {
        this.loading = false
      })
    },
    handleToggle(item, val) {
      mrzzapi.memberPolicy.toggleVisible({ id: item.id, is_visible: val ? 1 : 0 }).then(res => {
        if (res && res.code === 1) {
          this.$message.success('已' + (val ? '显示' : '隐藏') + '「' + item.title + '」')
          this.loadTree()
        } else {
          this.$message.error(res.msg || '操作失败')
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.memberPolicy_main {
  padding: 20px;
  .title {
    font-size: 20px;
    font-weight: bold;
    margin-bottom: 20px;
  }
}

.section-list {
  max-width: 700px;
}

.section-block {
  margin-bottom: 24px;
  border: 1px solid #EBEEF5;
  border-radius: 8px;
  overflow: hidden;
}

.section-header {
  display: flex;
  align-items: center;
  padding: 14px 20px;
  background: #FAFAFA;
  border-bottom: 1px solid #EBEEF5;
}

.section-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #C4A08A;
  color: #fff;
  font-size: 14px;
  font-weight: bold;
  margin-right: 12px;
  flex-shrink: 0;
}

.section-title {
  flex: 1;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.child-list {
  padding: 4px 0;
}

.child-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px 10px 60px;
  transition: opacity 0.2s;
  &:hover {
    background: #F5F7FA;
  }
  &.is-hidden {
    opacity: 0.45;
  }
}

.child-title {
  font-size: 14px;
  color: #606266;
}
</style>
