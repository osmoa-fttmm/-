<template>
  <van-empty v-if="isSeriesEmpty" />
  <chart-bar v-else v-bind="$props" />
</template>

<script>
import { isEmpty } from 'lodash';
import ChartBar from './echart_bar.vue';
import VanEmpty from './van_empty.vue';

export default {
  name: 'EchartBar',
  components: { ChartBar,VanEmpty },
  props: ChartBar.props,
  computed: {
    isSeriesEmpty() {
      return (
        isEmpty(this.seriesData)
      );
    }
  }
};
</script>
