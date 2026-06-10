<template>
  <div class="sidebar-logo-container" :class="{'collapse':collapse}">
    <transition name="sidebarLogoFade">
      <router-link v-if="collapse" key="collapse" class="sidebar-logo-link" to="/">
        <img v-if="minilogo" :src="minilogo" class="sidebar-logo">
        <h1 v-else class="sidebar-title">{{ title }} </h1>
      </router-link>
      <router-link v-else key="expand" class="sidebar-logo-link" to="/">
        <img v-if="logo" :src="logo" class="sidebar-logo expand"> 
        <span class="sidebar-title-text">{{title}}</span>
      </router-link>
    </transition>
  </div>
</template>

<script>
import logo from '@/assets/imgs/osmLogo.png'
import minilogo from '@/assets/imgs/miniLogo.jpg'
export default {
  name: 'SidebarLogo',
  props: {
    collapse: {
      type: Boolean,
      required: true
    }
  },
  data() {
    return {
      title: 'OSM会员小程序管理平台',
      logo: logo,
      minilogo: minilogo
    }
  }
}
</script>

<style lang="scss" scoped>
.sidebarLogoFade-enter-active {
  transition: opacity 1.5s;
  
}

.sidebarLogoFade-enter,
.sidebarLogoFade-leave-to {
  opacity: 0;
}

.sidebar-logo-container {
  position: relative;
  width: 100%;
  height: 60px;
  line-height: 60px;
  background: #fff;
  text-align: center;
  overflow: hidden;

  & .sidebar-logo-link {
    height: 100%;
    width: 100%;

    & .sidebar-logo {
      width: 80%;
      height: 80%;
      vertical-align: middle;
      margin: 3px auto 0;
    }
    & .sidebar-logo.expand{
      height: 50px;
      width: auto;
      margin: 5px auto;
    }

    & .sidebar-title {
      display: inline-block;
      margin: 0;
      color: #4f46e5;
      font-weight: 600;
      line-height: 50px;
      font-size: 25px;
      letter-spacing: 5px;
      font-family: Avenir, Helvetica Neue, Arial, Helvetica, sans-serif;
      vertical-align: middle;
    }
  }

}
</style>
