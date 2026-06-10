<template>
  <el-drawer
    :visible.sync="visible"
    title="Before / After 对比"
    size="640px"
    direction="rtl"
  >
    <div
      v-if="item"
      class="content"
    >
      <h4>修复前快照（before_json）</h4>
      <pre class="snapshot">{{ formattedBefore }}</pre>

      <h4>修复后</h4>
      <ul class="kv">
        <li>actual_from_store_id: <code>{{ item.actual_from_store_id || item.from_store_id || '(空)' }}</code></li>
        <li>actual_to_store_id: <code>{{ item.actual_to_store_id || item.to_store_id || '(空)' }}</code></li>
        <li>target_source: <code>{{ item.target_source }}</code></li>
        <li>error_msg(token): <code>{{ item.error_msg || '(无)' }}</code></li>
      </ul>

      <p class="hint">
        如需手工 SQL 回滚，参照 before_json 中 fans/fans_tag/label_table 三段，注意 fans_tag.op 三态：
        insert 需 DELETE 该 fans_tag 行 + label_table.number_of_people-1；
        update 需还原 user_tag_id 至 user_tag_id_before；
        noop 不动 fans_tag。同时 fans 表还原 5 件套 + has_fans_tag = has_fans_tag_before + update_at = update_at_before。
      </p>
    </div>
  </el-drawer>
</template>

<script>
export default {
  name: 'BeforeAfterDrawer',
  data() {
    return {
      visible: false,
      item: null
    }
  },
  computed: {
    formattedBefore() {
      if (!this.item || !this.item.before_json) return '(无快照)'
      try {
        const parsed = typeof this.item.before_json === 'string'
          ? JSON.parse(this.item.before_json)
          : this.item.before_json
        return JSON.stringify(parsed, null, 2)
      } catch (e) {
        return String(this.item.before_json)
      }
    }
  },
  methods: {
    open(item) {
      this.item = item
      this.visible = true
    }
  }
}
</script>

<style lang="scss" scoped>
.content {
  padding: 0 16px;
}
.snapshot {
  background: #f5f5f5;
  padding: 12px;
  border-radius: 4px;
  font-size: 12px;
  max-height: 360px;
  overflow: auto;
}
.kv {
  list-style: none;
  padding: 0;
  li {
    padding: 4px 0;
  }
}
.hint {
  color: #999;
  font-size: 12px;
  margin-top: 16px;
  line-height: 1.6;
}
</style>
