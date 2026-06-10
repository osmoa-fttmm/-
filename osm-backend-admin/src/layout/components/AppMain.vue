<template>
  <section class="app-main">
    <transition :name="transitionName" mode="out-in">
      <keep-alive :include="cachedViews">
        <router-view :key="key" />
      </keep-alive>
    </transition>
  </section>
</template>

<script>
export default {
  name: 'AppMain',
  data() {
    return {
      transitionName: 'route-blur-scale'
    }
  },
  computed: {
    cachedViews() {
      return this.$store.state.tagsView.cachedViews
    },
    key() {
      return this.$route.path
    }
  },
  watch: {
    $route(to, from) {
      const toDepth = to.path.split('/').filter(Boolean).length
      const fromDepth = from.path.split('/').filter(Boolean).length
      if (toDepth > fromDepth) {
        this.transitionName = 'route-push'
      } else if (toDepth < fromDepth) {
        this.transitionName = 'route-pop'
      } else {
        this.transitionName = 'route-blur-scale'
      }
    }
  },
  created() {
    window.vmapp = this
  }
}
</script>

<style lang="scss">
@import "@/styles/variables.scss";

.app-main {
  flex: 1;
  min-width: 0;
  width: 100%;
  position: relative;
}
.fixed-header {
  z-index: 200 !important;
}
.fixed-header + .app-main {
  padding-top: 56px;
}

.hasTagsView {
  .app-main {
    /* 90 = navbar + tags-view = 56 + 34 */
    min-height: calc(100vh - 90px);
  }

  .fixed-header + .app-main {
    padding-top: 90px;
  }
}
</style>
