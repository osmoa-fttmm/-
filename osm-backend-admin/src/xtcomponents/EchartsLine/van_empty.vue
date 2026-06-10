<template>
  <div class="noData">
    <img src="../../assets/imgs/nodata.png" />
  </div>
</template>
<script>
export default {
  name: 'VanEmpty',
}
</script>
<style lang="scss" scoped>
.noData {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  img {
    width: 200px;
    height: 200px;
  }
}
</style>