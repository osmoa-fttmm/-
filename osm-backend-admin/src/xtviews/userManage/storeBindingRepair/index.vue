<template>
  <div class="store-repair-main">
    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="问题门店配置" name="problemStore">
        <Tab1ProblemStore ref="tab1" @changed="onProblemStoreChanged" />
      </el-tab-pane>
      <el-tab-pane
        label="预览"
        name="preview"
        :disabled="!hasProblemStores"
      >
        <Tab2Preview
          v-if="activeTab === 'preview'"
          ref="tab2"
          :problem-store-ids="problemStoreIds"
          @goto-execute="gotoExecute"
        />
        <div v-else class="placeholder">请先在「问题门店配置」选择目标门店</div>
      </el-tab-pane>
      <el-tab-pane
        label="执行"
        name="execute"
        :disabled="!currentRunId"
      >
        <Tab3Execute
          v-if="activeTab === 'execute' && currentRunId"
          ref="tab3"
          :run-id="currentRunId"
          :start-meta="startMeta"
          @finished="onExecuteFinished"
        />
        <div v-else class="placeholder">请在「预览」中提交后进入</div>
      </el-tab-pane>
      <el-tab-pane label="历史任务" name="history">
        <Tab4History
          v-if="activeTab === 'history'"
          ref="tab4"
        />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import Tab1ProblemStore from './Tab1ProblemStore.vue'
import Tab2Preview from './Tab2Preview.vue'
import Tab3Execute from './Tab3Execute.vue'
import Tab4History from './Tab4History.vue'
export default {
  name: 'UserManageStoreBindingRepair',
  components: {
    Tab1ProblemStore,
    Tab2Preview,
    Tab3Execute,
    Tab4History
  },
  data() {
    return {
      activeTab: 'problemStore',
      problemStoreIds: [],
      hasProblemStores: false,
      currentRunId: null,
      startMeta: null
    }
  },
  methods: {
    onProblemStoreChanged(ids) {
      this.problemStoreIds = ids
      this.hasProblemStores = ids.length > 0
    },
    gotoExecute(runId, meta) {
      this.currentRunId = runId
      this.startMeta = meta
      this.activeTab = 'execute'
    },
    onExecuteFinished() {
      this.$refs.tab4 && this.$refs.tab4.refresh && this.$refs.tab4.refresh()
    }
  }
}
</script>

<style lang="scss" scoped>
.store-repair-main {
  padding: 16px;
}
.placeholder {
  padding: 32px;
  text-align: center;
  color: #999;
  font-size: 14px;
}
</style>
