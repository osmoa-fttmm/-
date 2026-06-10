<template>
  <transition name="spotlight">
    <div v-if="visible" class="spotlight-overlay" role="dialog" aria-label="搜索菜单" @click.self="close">
      <div class="spotlight-modal" @click.stop>
        <div class="spotlight-header">
          <i class="el-icon-search spotlight-icon"></i>
          <input
            ref="input"
            v-model="query"
            class="spotlight-input"
            placeholder="搜索菜单页面..."
            role="combobox"
            aria-expanded="true"
            aria-haspopup="listbox"
            aria-controls="spotlight-results"
            :aria-activedescendant="results.length ? 'spotlight-item-' + activeIndex : undefined"
            @keydown.down.prevent="moveDown"
            @keydown.up.prevent="moveUp"
            @keydown.enter.prevent="selectCurrent"
            @keydown.esc="close"
          />
          <kbd class="spotlight-kbd">ESC</kbd>
        </div>
        <div v-if="results.length" class="spotlight-body" id="spotlight-results" role="listbox">
          <div class="spotlight-results-label">搜索结果</div>
          <div
            v-for="(item, index) in results"
            :key="item.path"
            :id="'spotlight-item-' + index"
            role="option"
            :aria-selected="index === activeIndex"
            :class="['spotlight-item', { 'is-active': index === activeIndex }]"
            @click="select(item)"
            @mouseenter="activeIndex = index"
          >
            <div class="spotlight-item-icon">
              <i class="el-icon-document"></i>
            </div>
            <div class="spotlight-item-content">
              <div class="spotlight-item-title">{{ item.title[item.title.length - 1] }}</div>
              <div class="spotlight-item-path">{{ item.title.join(' / ') }}</div>
            </div>
            <i v-if="index === activeIndex" class="el-icon-right spotlight-item-arrow"></i>
          </div>
        </div>
        <div v-else-if="query" class="spotlight-empty">
          <i class="el-icon-search"></i>
          <p>没有找到 "{{ query }}" 相关的菜单</p>
        </div>
        <div v-else class="spotlight-hint">
          <div class="spotlight-hint-row">
            <kbd>&uarr;</kbd><kbd>&darr;</kbd>
            <span>导航</span>
          </div>
          <div class="spotlight-hint-row">
            <kbd>&crarr;</kbd>
            <span>打开</span>
          </div>
          <div class="spotlight-hint-row">
            <kbd>ESC</kbd>
            <span>关闭</span>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script>
import Fuse from 'fuse.js'
import path from 'path'

export default {
  name: 'SpotlightSearch',
  data() {
    return {
      visible: false,
      query: '',
      activeIndex: 0,
      results: [],
      searchPool: [],
      fuse: null
    }
  },
  computed: {
    routes() {
      return this.$store.getters.permission_routes
    }
  },
  watch: {
    routes() {
      this.searchPool = this.generateRoutes(this.routes)
      this.initFuse(this.searchPool)
    },
    query(val) {
      this.activeIndex = 0
      if (val) {
        this.results = this.fuse ? this.fuse.search(val).slice(0, 10) : []
      } else {
        this.results = []
      }
    },
    visible(val) {
      if (val) {
        this.query = ''
        this.results = []
        this.activeIndex = 0
        this.$nextTick(() => {
          this.$refs.input && this.$refs.input.focus()
        })
      }
    }
  },
  mounted() {
    this.searchPool = this.generateRoutes(this.routes)
    this.initFuse(this.searchPool)

    document.addEventListener('keydown', this.handleGlobalKeydown)
    this.$root.$on('open-spotlight', this.open)
  },
  beforeDestroy() {
    document.removeEventListener('keydown', this.handleGlobalKeydown)
    this.$root.$off('open-spotlight', this.open)
  },
  methods: {
    handleGlobalKeydown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        this.toggle()
      }
    },
    toggle() {
      this.visible = !this.visible
    },
    open() {
      this.visible = true
    },
    close() {
      this.visible = false
    },
    moveDown() {
      if (this.activeIndex < this.results.length - 1) {
        this.activeIndex++
        this.scrollToActive()
      }
    },
    moveUp() {
      if (this.activeIndex > 0) {
        this.activeIndex--
        this.scrollToActive()
      }
    },
    scrollToActive() {
      this.$nextTick(() => {
        const active = this.$el.querySelector('.spotlight-item.is-active')
        if (active) {
          active.scrollIntoView({ block: 'nearest' })
        }
      })
    },
    selectCurrent() {
      if (this.results.length && this.results[this.activeIndex]) {
        this.select(this.results[this.activeIndex])
      }
    },
    select(item) {
      this.$router.push(item.path)
      this.close()
    },
    initFuse(list) {
      this.fuse = new Fuse(list, {
        shouldSort: true,
        threshold: 0.4,
        location: 0,
        distance: 100,
        maxPatternLength: 32,
        minMatchCharLength: 1,
        keys: [
          { name: 'title', weight: 0.7 },
          { name: 'path', weight: 0.3 }
        ]
      })
    },
    generateRoutes(routes, basePath = '/', prefixTitle = [], depth = 0) {
      let res = []
      for (const router of routes) {
        if (router.hidden) continue

        const data = {
          path: path.resolve(basePath, router.path),
          title: [...prefixTitle]
        }

        if (router.meta && router.meta.title) {
          data.title = [...data.title, router.meta.title]
          if (router.redirect !== 'noRedirect') {
            res.push(data)
          }
        }

        if (router.children && depth < 1) {
          const tempRoutes = this.generateRoutes(router.children, data.path, data.title, depth + 1)
          if (tempRoutes.length >= 1) {
            res = [...res, ...tempRoutes]
          }
        }
      }
      return res
    }
  }
}
</script>

<style lang="scss" scoped>
@import "~@/styles/variables.scss";

.spotlight-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: center;
  padding-top: 120px;
}

.spotlight-modal {
  width: 560px;
  max-width: calc(100vw - 32px);
  max-height: 440px;
  background: #fff;
  border-radius: $radius-xl;
  box-shadow: 0 20px 60px -12px rgba(0, 0, 0, 0.25),
              0 0 0 1px $slate-200;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: spotlight-slide-in 0.15s ease-out;
}

@keyframes spotlight-slide-in {
  from {
    opacity: 0;
    transform: scale(0.96) translateY(-8px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.spotlight-header {
  display: flex;
  align-items: center;
  padding: 0 16px;
  height: 52px;
  border-bottom: 1px solid $slate-100;
  flex-shrink: 0;

  .spotlight-icon {
    color: $slate-400;
    font-size: 18px;
    flex-shrink: 0;
  }

  .spotlight-input {
    flex: 1;
    border: none;
    outline: none;
    background: transparent;
    font-size: 15px;
    color: $slate-800;
    padding: 0 12px;
    height: 100%;

    &::placeholder {
      color: $slate-400;
    }
  }

  .spotlight-kbd {
    font-size: 11px;
    font-family: inherit;
    color: $slate-400;
    background: $slate-100;
    border: 1px solid $slate-200;
    border-radius: $radius-sm;
    padding: 2px 6px;
    flex-shrink: 0;
  }
}

.spotlight-body {
  overflow-y: auto;
  padding: 8px;

  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: $slate-300;
    border-radius: 4px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
}

.spotlight-results-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: $slate-500;
  padding: 4px 8px 8px;
}

.spotlight-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  border-radius: $radius-lg;
  cursor: pointer;
  transition: background 0.1s;

  &.is-active {
    background: $indigo-50;

    .spotlight-item-icon {
      background: $indigo-600;
      color: #fff;
    }

    .spotlight-item-title {
      color: $indigo-700;
    }

    .spotlight-item-arrow {
      color: $indigo-400;
    }
  }

  .spotlight-item-icon {
    width: 32px;
    height: 32px;
    border-radius: $radius-md;
    background: $slate-100;
    color: $slate-500;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-size: 14px;
    transition: all 0.1s;
  }

  .spotlight-item-content {
    flex: 1;
    margin-left: 12px;
    min-width: 0;
  }

  .spotlight-item-title {
    font-size: 14px;
    font-weight: 500;
    color: $slate-700;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .spotlight-item-path {
    font-size: 12px;
    color: $slate-500;
    margin-top: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .spotlight-item-arrow {
    flex-shrink: 0;
    font-size: 14px;
    margin-left: 8px;
  }
}

.spotlight-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 24px;
  color: $slate-500;

  .el-icon-search {
    font-size: 32px;
    margin-bottom: 12px;
  }

  p {
    font-size: 14px;
    text-align: center;
  }
}

.spotlight-hint {
  display: flex;
  justify-content: center;
  gap: 20px;
  padding: 12px 16px;
  border-top: 1px solid $slate-100;

  .spotlight-hint-row {
    display: flex;
    align-items: center;
    gap: 4px;

    kbd {
      font-size: 11px;
      font-family: inherit;
      color: $slate-500;
      background: $slate-100;
      border: 1px solid $slate-200;
      border-radius: $radius-sm;
      padding: 1px 5px;
      min-width: 20px;
      text-align: center;
      line-height: 18px;
    }

    span {
      font-size: 12px;
      color: $slate-500;
      margin-left: 4px;
    }
  }
}

// transition
.spotlight-enter-active {
  transition: opacity 0.15s ease-out;
}
.spotlight-leave-active {
  transition: opacity 0.1s ease-in;
}
.spotlight-enter,
.spotlight-leave-to {
  opacity: 0;
}
</style>
