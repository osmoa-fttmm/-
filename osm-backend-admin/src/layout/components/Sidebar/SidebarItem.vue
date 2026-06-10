<template>
  <div v-if="!item.hidden" class="menu-wrapper">
    <template v-if="hasOneShowingChild(item.children,item) && (!onlyOneChild.children||onlyOneChild.noShowingChildren)&&!item.alwaysShow">
      <app-link v-if="onlyOneChild.meta" :to="resolvePath(onlyOneChild.path)" :style="{'pointer-events':onlyOneChild.meta.nolink ? 'none' : 'auto'}">
        <el-menu-item :index="resolvePath(onlyOneChild.path)" :class="{'submenu-title-noDropdown':!isNest}">
          <item :icon="onlyOneChild.meta.icon||(item.meta&&item.meta.icon)" :title="onlyOneChild.meta.title" />
        </el-menu-item>
      </app-link>
    </template>

    <el-submenu v-else ref="subMenu" :index="resolvePath(item.path)" popper-append-to-body :style="{'pointer-events':item.meta.nolink ? 'none' : 'auto'}" @open="onSubmenuOpen">
      <template slot="title">
        <item v-if="item.meta" :icon="item.meta && item.meta.icon" :title="item.meta.title" />
        <el-badge
          v-if="badgeValue && isSidebarOpened"
          :value="badgeValue"
          :max="99"
          class="sidebar-item-badge"
        />
      </template>
      <sidebar-item
        v-for="child in item.children"
        :key="child.path"
        :is-nest="true"
        :item="child"
        :base-path="resolvePath(child.path)"
        class="nest-menu"
        :style="{'pointer-events':item.meta.nolink ? 'none' : 'auto'}"
      />
    </el-submenu>
  </div>
</template>

<script>
import path from 'path'
import { isExternal } from '@/utils/validate'
import Item from './Item'
import AppLink from './Link'
import FixiOSBug from './FixiOSBug'

export default {
  name: 'SidebarItem',
  components: { Item, AppLink },
  mixins: [FixiOSBug],
  props: {
    // route object
    item: {
      type: Object,
      required: true
    },
    isNest: {
      type: Boolean,
      default: false
    },
    basePath: {
      type: String,
      default: ''
    }
  },
  data() {
    // To fix https://github.com/PanJiaChen/vue-admin-template/issues/237
    // TODO: refactor with render function
    this.onlyOneChild = null
    return {}
  },
  computed: {
    badgeValue() {
      if (!this.item.meta || !this.item.meta.badge) return 0
      const getterName = this.item.meta.badge
      return this.$store.getters[getterName] || 0
    },
    isSidebarOpened() {
      return this.$store.state.app.sidebar.opened
    }
  },
  methods: {
    onSubmenuOpen() {
      // ISSUE-137: 用户每次点开主菜单瞬间刷新角标（覆盖 SPA 长开窗口的 stale 缺口）
      if (this.item.meta && this.item.meta.badge === 'unrepliedFeedbackNum') {
        this.$store.dispatch('updateUnrepliedFeedbackNum')
      }
      // 通用扩展点：未来其他角标在此 dispatch 对应 action（按 meta.badge 分发）
    },
    hasOneShowingChild(children = [], parent) {
      const showingChildren = children.filter(item => {
        if (item.hidden) {
          return false
        } else {
          // Temp set(will be used if only has one showing child)
          this.onlyOneChild = item
          return true
        }
      })
      // When there is only one child router, the child router is displayed by default
      if (showingChildren.length === 1) {
        return true
      }

      // Show parent if there are no child router to display
      if (showingChildren.length === 0) {
        this.onlyOneChild = { ... parent, path: '', noShowingChildren: true }
        return true
      }
      return false
    },
    resolvePath(routePath) {
      if (isExternal(routePath)) {
        return routePath
      }
      if (isExternal(this.basePath)) {
        return this.basePath
      }
      return path.resolve(this.basePath, routePath)
    }
  }
}
</script>

<style lang="scss" scoped>
.sidebar-item-badge {
  margin-left: 8px;
  vertical-align: middle;
}
::v-deep .sidebar-item-badge .el-badge__content.is-fixed {
  top: 6px;
  right: 4px;
}
</style>
