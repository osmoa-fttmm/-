<template>
  <!-- <van-empty v-if="isSeriesEmpty" /> -->
  <chart-bar  v-bind="$props" />
</template>

<script>
import ChartBar from './echart_bar.vue';

export default {
  name: 'EchartBar2',
  components: { ChartBar },
  props: ChartBar.props
};
</script>
