<template>
  <div class="xt-skeleton">
    <div v-if="loading" class="xt-skeleton__wrapper" :aria-busy="loading" role="status">
      <!-- Table preset -->
      <template v-if="type === 'table'">
        <div class="xt-skeleton__header">
          <div class="xt-skeleton__bar xt-skeleton__bar--title" :style="entryDelay(0)" />
          <div class="xt-skeleton__bar xt-skeleton__bar--btn" :style="entryDelay(1)" />
        </div>
        <div class="xt-skeleton__filters" :style="entryDelay(1)">
          <div
            v-for="n in Math.min(columns, 4)"
            :key="'f'+n"
            class="xt-skeleton__filter-item"
          >
            <div class="xt-skeleton__bar" style="width:70px;height:12px;margin-bottom:6px" />
            <div class="xt-skeleton__bar" style="width:160px;height:28px" />
          </div>
        </div>
        <div class="xt-skeleton__table">
          <div class="xt-skeleton__table-head" :style="entryDelay(2)">
            <div
              v-for="n in columns"
              :key="'th'+n"
              class="xt-skeleton__bar"
              :style="{ width: colWidth(n), height: '14px' }"
            />
          </div>
          <div
            v-for="r in displayRows"
            :key="'tr'+r"
            class="xt-skeleton__table-row"
            :style="entryDelay(2 + r)"
          >
            <div
              v-for="n in columns"
              :key="'td'+r+'-'+n"
              class="xt-skeleton__bar"
              :style="{ width: cellWidth(r, n), height: '12px' }"
            />
          </div>
        </div>
      </template>

      <!-- Form preset -->
      <template v-else-if="type === 'form'">
        <div
          v-for="r in displayRows"
          :key="'fr'+r"
          class="xt-skeleton__form-row"
          :style="entryDelay(r)"
        >
          <div class="xt-skeleton__bar" style="width:120px;height:12px;flex-shrink:0" />
          <div class="xt-skeleton__bar" style="flex:1;height:32px" />
        </div>
      </template>

      <!-- Card preset -->
      <template v-else-if="type === 'card'">
        <div
          v-for="r in displayRows"
          :key="'cr'+r"
          class="xt-skeleton__card"
          :style="entryDelay(r)"
        >
          <div class="xt-skeleton__bar" style="width:40%;height:18px;margin-bottom:12px" />
          <div class="xt-skeleton__bar" style="width:100%;height:12px;margin-bottom:8px" />
          <div class="xt-skeleton__bar" style="width:80%;height:12px" />
        </div>
      </template>
    </div>

    <div
      v-show="!loading"
      class="xt-skeleton__content"
      :class="{ 'xt-skeleton__content--revealed': hasRevealed }"
    >
      <slot />
    </div>
  </div>
</template>

<script>
export default {
  name: 'XtSkeleton',
  props: {
    type: {
      type: String,
      default: 'table',
      validator: v => ['table', 'form', 'card'].includes(v)
    },
    rows: {
      type: Number,
      default: 5
    },
    columns: {
      type: Number,
      default: 5
    },
    loading: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      hasRevealed: false
    }
  },
  computed: {
    displayRows() {
      return Math.min(this.rows, 5)
    }
  },
  watch: {
    loading(val) {
      if (!val) {
        this.$nextTick(() => {
          this.hasRevealed = true
        })
      }
    }
  },
  methods: {
    entryDelay(index) {
      const delay = Math.min(index, 5) * 80
      return {
        animationDelay: delay + 'ms'
      }
    },
    colWidth(n) {
      const widths = ['15%', '20%', '25%', '15%', '12%', '13%']
      return widths[(n - 1) % widths.length]
    },
    cellWidth(r, n) {
      // Vary widths slightly for visual interest
      const base = [60, 80, 100, 70, 50, 90]
      const w = base[(r + n) % base.length]
      return w + '%' > '100%' ? '80%' : w + 'px'
    }
  }
}
</script>

<style lang="scss" scoped>
.xt-skeleton {
  &__wrapper {
    padding: 4px 0;
  }

  &__bar {
    display: inline-block;
    border-radius: 4px;
    background: linear-gradient(
      90deg,
      var(--skeleton-base, #f0f2f5) 25%,
      var(--skeleton-highlight, rgba(255, 255, 255, 0.6)) 50%,
      var(--skeleton-base, #f0f2f5) 75%
    );
    background-size: 800px 100%;
    animation: shimmer 1.8s infinite linear, skeletonEntry 200ms var(--anim-ease-out, ease-out) both;

    &--title {
      width: 40%;
      height: 22px;
    }

    &--btn {
      width: 64px;
      height: 28px;
      border-radius: 3px;
    }
  }

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding: 0 4px;
  }

  &__filters {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 20px;
    padding: 12px;
    background: var(--skeleton-base, #f0f2f5);
    border-radius: 4px;
    animation: skeletonEntry 200ms var(--anim-ease-out, ease-out) both;
  }

  &__filter-item {
    display: flex;
    flex-direction: column;
  }

  &__table {
    border-radius: 4px;
    overflow: hidden;
  }

  &__table-head {
    display: flex;
    gap: 12px;
    padding: 12px 16px;
    background: #fafafa;
    border-bottom: 1px solid #ebeef5;
    animation: skeletonEntry 200ms var(--anim-ease-out, ease-out) both;
  }

  &__table-row {
    display: flex;
    gap: 12px;
    padding: 14px 16px;
    border-bottom: 1px solid #f0f0f0;
    animation: skeletonEntry 200ms var(--anim-ease-out, ease-out) both;
  }

  &__form-row {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 12px 0;
    animation: skeletonEntry 200ms var(--anim-ease-out, ease-out) both;
  }

  &__card {
    padding: 16px;
    margin-bottom: 12px;
    border: 1px solid #f0f0f0;
    border-radius: 4px;
    animation: skeletonEntry 200ms var(--anim-ease-out, ease-out) both;
  }

  &__content {
    opacity: 0;

    &--revealed {
      animation: contentReveal 350ms var(--anim-ease-out, ease-out) both;
    }
  }
}
</style>
