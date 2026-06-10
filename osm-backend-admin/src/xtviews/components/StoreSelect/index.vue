<template>
  <div>
    <el-form
      ref="form"
      :model="storeForm"
      :rules="rules"
      label-width="80px"
      size="small"
    >
      <el-form-item label="姓名" prop="name">
        <el-input v-model="storeForm.name" />
      </el-form-item>
      <el-form-item label="年龄">
        <el-input v-model="storeForm.age" />
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
export default {
  props: {},
  data() {
    return {
      storeForm: {},
      rules: {},
    };
  },
  computed: {},
  created() {},
  mounted() {},
  watch: {},
  methods: {},
  components: {},
};
</script>

<style scoped lang="scss">
</style>
