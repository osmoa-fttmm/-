<template>
  <van-empty v-if="isSeriesEmpty" />
  <chart-line v-else v-bind="$props" />
</template>

<script>
import { isEmpty } from 'lodash';
import ChartLine from './echart_line.vue';
import VanEmpty from './van_empty.vue';

export default {
  name: 'EchartLine',
  components: { ChartLine,VanEmpty },
  props: ChartLine.props,
  computed: {
    isSeriesEmpty() {
      return (
        isEmpty(this.seriesData)
      );
    }
  }
};
</script>
