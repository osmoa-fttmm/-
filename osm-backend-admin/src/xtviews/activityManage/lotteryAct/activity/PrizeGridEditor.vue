<!-- refs ISSUE-167 转盘 3x3 格位奖品配置可视化编辑器 -->
<!-- 概率(%) 输入：所有非"谢谢参与"项 percent 之和必须 = 100，后端 weight 字段直接存百分比整数 -->
<template>
  <div class="prize-grid-editor">
    <div class="grid">
      <div
        v-for="pos in 9"
        :key="pos - 1"
        :class="['cell', { center: pos - 1 === 4, hasPrize: getCell(pos - 1) && !getCell(pos - 1).is_thanks, thanks: getCell(pos - 1) && getCell(pos - 1).is_thanks }]"
        @click="onCellClick(pos - 1)"
      >
        <template v-if="pos - 1 === 4">
          <div class="center-btn">抽奖按钮<br/>（不可编辑）</div>
        </template>
        <template v-else-if="getCell(pos - 1)">
          <div class="cell-pos">格位 {{ pos - 1 }}</div>
          <template v-if="getCell(pos - 1).is_thanks">
            <div class="cell-thanks">谢谢参与</div>
          </template>
          <template v-else>
            <div class="cell-gift">{{ getGiftName(getCell(pos - 1).gift_id) }}</div>
            <div class="cell-weight">概率 {{ getCell(pos - 1).weight }}%</div>
          </template>
          <div v-if="getCell(pos - 1).is_thanks" class="cell-weight">概率 {{ getCell(pos - 1).weight }}%</div>
          <el-button type="text" size="mini" class="cell-del" @click.stop="removeCell(pos - 1)">移除</el-button>
        </template>
        <template v-else>
          <div class="cell-empty">+ 配置格位 {{ pos - 1 }}</div>
        </template>
      </div>
    </div>

    <div class="sum-tip" :class="{ ok: totalPercent === 100, warn: totalPercent !== 100 && totalPercent > 0 }">
      当前奖品概率总和：<strong>{{ totalPercent }}%</strong>
      <span v-if="totalPercent === 100">（已满 100%，可保存）</span>
      <span v-else-if="totalPercent === 0">（尚未配置奖品）</span>
      <span v-else-if="totalPercent < 100">（还差 {{ 100 - totalPercent }}%，请继续配置或调整）</span>
      <span v-else>（超出 {{ totalPercent - 100 }}%，请下调）</span>
    </div>

    <el-dialog
      :visible.sync="editVisible"
      :modal-append-to-body="false"
      :append-to-body="true"
      width="420px"
      title="配置奖品"
      custom-class="prize-cell-dialog"
    >
      <el-form size="small" label-width="100px">
        <el-form-item label="格位">
          <span>{{ editPosition }}</span>
        </el-form-item>
        <el-form-item label="谢谢参与">
          <el-switch v-model="editForm.is_thanks" :active-value="1" :inactive-value="0" />
          <span class="form-tip">勾选后此格位不发奖品，但仍计为已参与</span>
        </el-form-item>
        <el-form-item v-if="!editForm.is_thanks" label="关联奖品">
          <el-select v-model="editForm.gift_id" filterable size="small" placeholder="选择奖品" style="width:100%">
            <el-option v-for="g in giftList" :key="g.id" :label="g.title" :value="g.id" />
          </el-select>
        </el-form-item>
        <el-form-item :label="editForm.is_thanks ? '谢谢参与概率(%)' : '中奖概率(%)'">
          <el-input-number v-model="editForm.weight" :min="editForm.is_thanks ? 0 : 1" :max="100" :step="1" size="small" />
          <div class="form-tip">
            <template v-if="editForm.is_thanks">范围 <strong>0-100</strong> 整数（谢谢参与可配 0%，等于占格位但不会被抽到）。</template>
            <template v-else>范围 <strong>1-100</strong> 整数。</template>
            其他格位已占 <strong>{{ otherTotalPercent }}%</strong>，本格建议填 <strong>{{ Math.max(editForm.is_thanks ? 0 : 1, 100 - otherTotalPercent) }}%</strong>。
            <br/>所有格位（含谢谢参与）概率之和必须 = 100% 才能保存。
          </div>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button size="small" @click="editVisible = false">取消</el-button>
        <el-button size="small" type="primary" @click="confirmCell">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  props: {
    value: { type: Array, default: () => [] },
    giftList: { type: Array, default: () => [] }
  },
  data() {
    return {
      editVisible: false,
      editPosition: 0,
      editForm: { gift_id: '', weight: 1, is_thanks: 0 }
    }
  },
  computed: {
    // 所有格位（含谢谢参与）概率总和必须 = 100
    totalPercent() {
      return this.value.reduce((s, p) => s + (Number(p.weight) || 0), 0)
    },
    otherTotalPercent() {
      // 排除当前正在编辑的格位
      return this.value
        .filter(p => Number(p.grid_position) !== this.editPosition)
        .reduce((s, p) => s + (Number(p.weight) || 0), 0)
    }
  },
  methods: {
    getCell(pos) {
      return this.value.find(p => Number(p.grid_position) === pos)
    },
    getGiftName(gid) {
      const g = this.giftList.find(x => x.id === gid)
      return g ? g.title : '(未选)'
    },
    onCellClick(pos) {
      if (pos === 4) return
      this.editPosition = pos
      const existing = this.getCell(pos)
      // 新建时给一个建议默认值（剩余可分配额度）
      const suggested = Math.max(1, 100 - this.value.filter(p => Number(p.grid_position) !== pos).reduce((s, p) => s + (Number(p.weight) || 0), 0))
      // 回填注意：thanks 配的 0% 不能被 `|| 1` 静默改成 1
      this.editForm = existing
        ? {
          gift_id: existing.gift_id || '',
          weight: Number.isFinite(Number(existing.weight)) ? Number(existing.weight) : (existing.is_thanks ? 0 : 1),
          is_thanks: Number(existing.is_thanks) || 0
        }
        : { gift_id: '', weight: suggested, is_thanks: 0 }
      this.editVisible = true
    },
    confirmCell() {
      if (!this.editForm.is_thanks && !this.editForm.gift_id) {
        this.$message.warning('请选择关联奖品或勾选谢谢参与')
        return
      }
      const w = Number(this.editForm.weight) || 0
      const minW = this.editForm.is_thanks ? 0 : 1
      if (w < minW || w > 100) {
        this.$message.warning(`概率必须在 ${minW}-100 之间`)
        return
      }
      if (this.otherTotalPercent + w > 100) {
        this.$message.warning(`其他格位已占 ${this.otherTotalPercent}%，本格最多可填 ${100 - this.otherTotalPercent}%`)
        return
      }
      const next = this.value.filter(p => Number(p.grid_position) !== this.editPosition)
      // 不要写 `Number(weight) || 1` —— thanks 配 0% 时 0 || 1 = 1 会被静默改成 1
      const finalW = Number.isFinite(Number(this.editForm.weight)) ? Number(this.editForm.weight) : (this.editForm.is_thanks ? 0 : 1)
      next.push({
        grid_position: this.editPosition,
        gift_id: this.editForm.is_thanks ? '' : this.editForm.gift_id,
        weight: finalW,
        is_thanks: this.editForm.is_thanks
      })
      this.$emit('input', next.sort((a, b) => Number(a.grid_position) - Number(b.grid_position)))
      this.editVisible = false
    },
    removeCell(pos) {
      this.$emit('input', this.value.filter(p => Number(p.grid_position) !== pos))
    }
  }
}
</script>

<style lang="scss" scoped>
.prize-grid-editor {
  .grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-gap: 8px;
    .cell {
      min-height: 100px;
      border: 1px dashed #dcdfe6;
      border-radius: 6px;
      padding: 6px;
      text-align: center;
      cursor: pointer;
      position: relative;
      background: #fafafa;
      transition: all .2s;
      &:hover:not(.center) { border-color: #409EFF; background: #ecf5ff; }
      &.center { background: #f5f5f5; cursor: not-allowed; }
      &.hasPrize { border-color: #67c23a; background: #f0f9eb; border-style: solid; }
      &.thanks { border-color: #909399; background: #f4f4f5; border-style: solid; }
      .cell-pos { font-size: 12px; color: #909399; }
      .cell-gift { font-weight: 600; font-size: 13px; color: #303133; margin-top: 4px; }
      .cell-weight { font-size: 12px; color: #67c23a; margin-top: 4px; font-weight: 600; }
      .cell-thanks { font-size: 13px; color: #909399; margin-top: 16px; }
      .cell-empty { font-size: 13px; color: #c0c4cc; margin-top: 30px; }
      .cell-del { position: absolute; right: 4px; top: 2px; color: #f56c6c; }
      .center-btn { color: #909399; font-size: 12px; margin-top: 30px; line-height: 1.5; }
    }
  }
  .sum-tip {
    margin-top: 10px; padding: 8px 12px; border-radius: 4px;
    font-size: 13px; line-height: 1.5;
    strong { font-size: 15px; margin: 0 2px; }
    &.ok { background: #f0f9eb; color: #67c23a; border: 1px solid #c2e7b0; }
    &.warn { background: #fdf6ec; color: #e6a23c; border: 1px solid #f5dab1; }
  }
  .form-tip { font-size: 12px; color: #909399; line-height: 1.6;
    strong { color: #f56c6c; }
  }
}
::v-deep .prize-cell-dialog .el-dialog__body { padding: 16px 20px; }
</style>
