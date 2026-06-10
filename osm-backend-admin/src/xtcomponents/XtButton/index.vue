<template>
  <el-button
    v-bind="$attrs"
    :class="stateClass"
    :disabled="state === 'loading' || $attrs.disabled"
    v-on="filteredListeners"
  >
    <span class="xt-btn__inner" aria-live="polite">
      <transition name="xt-btn-icon" mode="out-in">
        <i v-if="state === 'loading'" key="loading" class="el-icon-loading" />
        <i v-else-if="state === 'success'" key="success" class="el-icon-check" />
        <i v-else-if="state === 'error'" key="error" class="el-icon-close" />
        <span v-else key="idle">
          <slot />
        </span>
      </transition>
      <span v-if="state === 'loading'" class="xt-btn__loading-text">
        {{ loadingText }}
      </span>
      <span v-else-if="state === 'success'" class="xt-btn__result-text">
        {{ successText }}
      </span>
      <span v-else-if="state === 'error'" class="xt-btn__result-text">
        {{ errorText }}
      </span>
    </span>
  </el-button>
</template>

<script>
export default {
  name: 'XtButton',
  inheritAttrs: false,
  props: {
    state: {
      type: String,
      default: 'idle',
      validator: v => ['idle', 'loading', 'success', 'error'].includes(v)
    },
    autoReset: {
      type: Boolean,
      default: true
    },
    resetDelay: {
      type: Number,
      default: 1500
    },
    loadingText: {
      type: String,
      default: '提交中...'
    },
    successText: {
      type: String,
      default: '成功'
    },
    errorText: {
      type: String,
      default: '失败'
    }
  },
  computed: {
    stateClass() {
      return {
        'xt-btn': true,
        'xt-btn--loading': this.state === 'loading',
        'xt-btn--success': this.state === 'success',
        'xt-btn--error': this.state === 'error'
      }
    },
    filteredListeners() {
      // eslint-disable-next-line no-unused-vars
      const { input, ...listeners } = this.$listeners
      return listeners
    }
  },
  watch: {
    state(val) {
      if ((val === 'success' || val === 'error') && this.autoReset) {
        this._resetTimer = setTimeout(() => {
          this.$emit('reset')
        }, this.resetDelay)
      }
    }
  },
  beforeDestroy() {
    clearTimeout(this._resetTimer)
  }
}
</script>

<style lang="scss" scoped>
.xt-btn {
  transition: all 200ms cubic-bezier(0.22, 1, 0.36, 1);

  &--loading {
    animation: btnPulse 1.2s infinite;
    cursor: wait;
  }

  &--success {
    animation: btnSuccess 400ms cubic-bezier(0.22, 1, 0.36, 1);
    background-color: var(--feedback-success, #67c23a) !important;
    border-color: var(--feedback-success, #67c23a) !important;
    color: #fff !important;
  }

  &--error {
    animation: btnShake 400ms cubic-bezier(0.22, 1, 0.36, 1);
    background-color: var(--feedback-error, #f56c6c) !important;
    border-color: var(--feedback-error, #f56c6c) !important;
    color: #fff !important;
  }

  &__inner {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  &__loading-text,
  &__result-text {
    margin-left: 2px;
  }
}

// Icon transition
.xt-btn-icon-enter-active,
.xt-btn-icon-leave-active {
  transition: all 200ms ease;
}

.xt-btn-icon-enter {
  opacity: 0;
  transform: scale(0.8);
}

.xt-btn-icon-leave-to {
  opacity: 0;
  transform: scale(0.8);
}
</style>
