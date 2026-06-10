<template>
  <van-empty v-if="isSeriesEmpty" />
  <chart-pie v-else v-bind="$props" />
</template>

<script>
import { isEmpty } from 'lodash';
import ChartPie from './echart_pie.vue';
import VanEmpty from './van_empty.vue';

export default {
  name: 'EchartPie',
  components: { ChartPie,VanEmpty },
  props: ChartPie.props,
  computed: {
    isSeriesEmpty() {
      return (
        isEmpty(this.seriesData) || this.seriesData.every(item => !item.value)
      );
    }
  }
};
</script>
