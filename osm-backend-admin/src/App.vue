<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script>

export default {
  name: 'App',
  computed: {

  },
  beforeDestroy() {
      // 可选：在组件销毁前清理水印和事件监听器
      window.onresize = null;
      const id = '1.23452384164.123412416';
      if (document.getElementById(id) !== null) {
          document.body.removeChild(document.getElementById(id));
      }
  }
}
</script>