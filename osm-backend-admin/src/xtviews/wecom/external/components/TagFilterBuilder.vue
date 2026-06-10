<template>
  <el-dialog
    title="标签筛选"
    :visible.sync="visibleSync"
    width="720px"
    :close-on-click-modal="false"
    custom-class="tag-filter-builder-dialog"
    @open="onOpen"
    @opened="onOpened"
    @closed="onClosed"
  >
    <div ref="dialogBody" class="tfb-body" tabindex="-1" @keydown="onKeydown">
      <div class="tfb-tip">组与组之间为「且」关系（同时满足）</div>

      <div
        v-for="(group, gIdx) in groups"
        :key="gIdx"
        class="tfb-group"
        :class="{ 'tfb-group-error': groupErrors[gIdx] }"
        role="group"
        :aria-label="'条件组 ' + (gIdx + 1)"
      >
        <div class="tfb-group-header">
          <span class="tfb-group-title">条件组 {{ gIdx + 1 }}</span>
          <el-button
            v-if="groups.length >= 2"
            type="text"
            size="mini"
            icon="el-icon-delete"
            class="tfb-group-del"
            @click="removeGroup(gIdx)"
          >删除</el-button>
        </div>

        <div class="tfb-row">
          <span class="tfb-label">客户</span>
          <el-radio-group v-model="group.mode" size="mini" @change="onModeChange(group)">
            <el-radio-button label="or">命中任一</el-radio-button>
            <el-radio-button label="and">同时命中</el-radio-button>
            <el-radio-button label="not">都不命中</el-radio-button>
          </el-radio-group>
        </div>

        <div class="tfb-row">
          <el-select
            v-model="group.tag_ids"
            multiple
            filterable
            collapse-tags
            placeholder="选择标签（最多 20 个）"
            :multiple-limit="MAX_TAGS"
            popper-class="tag-filter-select-popper"
            class="tfb-select"
            :ref="'sel_' + gIdx"
          >
            <el-option-group
              v-for="g in tagGroups"
              :key="g.group_id"
              :label="g.group_name"
            >
              <el-option
                v-for="t in g.tags"
                :key="t.id"
                :label="t.name"
                :value="t.id"
              />
            </el-option-group>
          </el-select>
          <span class="tfb-counter" :class="{ 'tfb-counter-warn': group.tag_ids.length >= 18 }">
            已选 {{ group.tag_ids.length }} / {{ MAX_TAGS }}
          </span>
        </div>

        <div v-if="groupErrors[gIdx]" class="tfb-error-text">{{ groupErrors[gIdx] }}</div>
      </div>

      <div class="tfb-add-row">
        <el-tooltip
          :content="'最多 ' + MAX_GROUPS + ' 个条件组'"
          :disabled="groups.length < MAX_GROUPS"
          placement="top"
        >
          <span>
            <el-button
              size="mini"
              icon="el-icon-plus"
              :disabled="groups.length >= MAX_GROUPS"
              @click="addGroup"
            >添加条件组</el-button>
          </span>
        </el-tooltip>
        <span class="tfb-counter">已用 {{ groups.length }} / {{ MAX_GROUPS }} 组</span>
      </div>

      <div class="tfb-preview" aria-live="polite">
        <div class="tfb-preview-title">筛选预览</div>
        <div class="tfb-preview-body">{{ preview }}</div>
      </div>
    </div>

    <div slot="footer">
      <el-button size="small" @click="reset">重置</el-button>
      <el-button size="small" @click="cancel">取消</el-button>
      <el-button size="small" type="primary" @click="apply">应用筛选 <span class="tfb-shortcut">Ctrl+Enter</span></el-button>
    </div>
  </el-dialog>
</template>

<script>
const MAX_GROUPS = 5
const MAX_TAGS = 20

function emptyGroup() {
  return { mode: 'or', tag_ids: [] }
}

// Convert internal {mode, tag_ids} to URL group {o, n, t}
function modeToGroup(g) {
  if (g.mode === 'and') return { o: 'and', t: g.tag_ids.slice() }
  if (g.mode === 'not') return { o: 'or', n: 1, t: g.tag_ids.slice() }
  return { o: 'or', t: g.tag_ids.slice() }
}

// Convert URL group {o, n, t} to internal {mode, tag_ids}
function groupToMode(grp) {
  const o = grp.o === 'and' ? 'and' : 'or'
  const n = grp.n === 1
  let mode = 'or'
  if (n) mode = 'not'
  else if (o === 'and') mode = 'and'
  return { mode, tag_ids: Array.isArray(grp.t) ? grp.t.slice() : [] }
}

export default {
  name: 'TagFilterBuilder',
  props: {
    visible: { type: Boolean, default: false },
    tagGroups: { type: Array, default: () => [] },
    initialFilter: { type: Object, default: null }
  },
  data() {
    return {
      MAX_GROUPS,
      MAX_TAGS,
      groups: [emptyGroup()],
      groupErrors: []
    }
  },
  computed: {
    visibleSync: {
      get() { return this.visible },
      set(v) { if (!v) this.$emit('update:visible', false) }
    },
    tagNameMap() {
      const m = {}
      const groups = this.tagGroups || []
      groups.forEach(g => {
        const tags = g.tags || []
        tags.forEach(t => { m[t.id] = t.name })
      })
      return m
    },
    preview() {
      const parts = []
      this.groups.forEach(g => {
        if (!g.tag_ids.length) return
        const names = g.tag_ids.map(id => '"' + (this.tagNameMap[id] || id) + '"')
        let seg
        if (g.mode === 'and') seg = '同时命中 ' + names.join(' 和 ')
        else if (g.mode === 'not') seg = '不含 ' + names.join(' 和 ')
        else seg = '命中 ' + names.join(' 或 ')
        parts.push(seg)
      })
      if (!parts.length) return '（暂无条件，应用后将清除筛选）'
      return parts.join('，且 ')
    }
  },
  methods: {
    onOpen() {
      // Reset error state and load initial filter
      this.groupErrors = []
      if (this.initialFilter && Array.isArray(this.initialFilter.g) && this.initialFilter.g.length) {
        this.groups = this.initialFilter.g.slice(0, MAX_GROUPS).map(groupToMode)
        if (!this.groups.length) this.groups = [emptyGroup()]
      } else {
        this.groups = [emptyGroup()]
      }
      this.$emit('open-tracked', { current_groups_count: this.groups.length })
    },
    onOpened() {
      // Focus first radio group for keyboard accessibility
      this.$nextTick(() => {
        const el = this.$refs.dialogBody
        if (el) {
          const radio = el.querySelector('.el-radio-button__orig-radio')
          if (radio) radio.focus()
          else el.focus()
        }
      })
    },
    onClosed() {
      // no-op; state is rebuilt on open
    },
    onKeydown(e) {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        this.apply()
      }
    },
    onModeChange(group) {
      // Single-tag groups: AND/OR equivalent, normalize visually
      // No data change needed; preview auto-updates
    },
    addGroup() {
      if (this.groups.length >= MAX_GROUPS) return
      this.groups.push(emptyGroup())
    },
    removeGroup(idx) {
      this.groups.splice(idx, 1)
      if (!this.groups.length) this.groups.push(emptyGroup())
      this.$set(this.groupErrors, idx, '')
    },
    reset() {
      this.groups = [emptyGroup()]
      this.groupErrors = []
    },
    cancel() {
      this.visibleSync = false
    },
    validate() {
      let ok = true
      const errors = []
      this.groups.forEach((g, i) => {
        if (!g.tag_ids.length) {
          // Empty groups are silently dropped on apply, not an error,
          // unless ALL groups are empty (handled below)
          errors[i] = ''
        } else if (g.tag_ids.length > MAX_TAGS) {
          errors[i] = '单组最多选择 ' + MAX_TAGS + ' 个标签'
          ok = false
        } else {
          errors[i] = ''
        }
      })
      this.groupErrors = errors
      return ok
    },
    apply() {
      if (!this.validate()) {
        this.$message.warning('存在非法条件组，请检查')
        this.$emit('validate-fail', { reason: 'group_invalid' })
        return
      }
      // Build filter, drop empty groups
      const nonEmpty = this.groups.filter(g => g.tag_ids && g.tag_ids.length)
      if (nonEmpty.length > MAX_GROUPS) {
        this.$emit('validate-fail', { reason: 'too_many_groups' })
        return
      }
      // Total tags cap
      const total = nonEmpty.reduce((s, g) => s + g.tag_ids.length, 0)
      if (total > 60) {
        this.$emit('validate-fail', { reason: 'too_many_total_tags' })
        this.$message.error('总标签数超过 60，请精简')
        return
      }
      if (!nonEmpty.length) {
        // Empty filter = clear
        this.$emit('apply', null)
        this.visibleSync = false
        return
      }
      const filter = { v: 1, g: nonEmpty.map(modeToGroup) }
      this.$emit('apply', filter)
      this.visibleSync = false
    }
  }
}
</script>

<style lang="scss" scoped>
.tfb-body {
  outline: none;
}
.tfb-tip {
  font-size: 12px;
  color: #909399;
  margin-bottom: 12px;
}
.tfb-group {
  border: 1px solid #ebeef5;
  border-radius: 6px;
  padding: 12px 14px;
  margin-bottom: 10px;
  background: #fafbfc;
  position: relative;

  &.tfb-group-error {
    border-color: #f56c6c;
  }
}
.tfb-group + .tfb-group::before {
  content: '且';
  position: absolute;
  top: -14px;
  left: 50%;
  transform: translateX(-50%);
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 10px;
  font-size: 12px;
  color: #606266;
  padding: 1px 10px;
}
.tfb-group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.tfb-group-title {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}
.tfb-group-del {
  color: #f56c6c;
}
.tfb-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;

  &:last-child { margin-bottom: 0; }
}
.tfb-label {
  font-size: 13px;
  color: #606266;
  flex-shrink: 0;
}
.tfb-select {
  flex: 1;
  min-width: 0;
}
.tfb-counter {
  font-size: 12px;
  color: #909399;
  flex-shrink: 0;

  &.tfb-counter-warn {
    color: #e6a23c;
  }
}
.tfb-error-text {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 4px;
}
.tfb-add-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
  padding-top: 8px;
  border-top: 1px dashed #ebeef5;
}
.tfb-preview {
  background: #f5f7fa;
  border-left: 4px solid #409eff;
  padding: 10px 14px;
  margin-top: 14px;
  border-radius: 0 4px 4px 0;
}
.tfb-preview-title {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}
.tfb-preview-body {
  font-size: 13px;
  color: #303133;
  line-height: 1.5;
  word-break: break-all;
}
.tfb-shortcut {
  font-size: 11px;
  opacity: 0.7;
  margin-left: 6px;
}
</style>
