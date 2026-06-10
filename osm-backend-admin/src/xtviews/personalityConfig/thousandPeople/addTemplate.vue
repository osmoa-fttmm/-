<template>
  <div class="sign_main">
    <div class="title">千人千面圈人模板</div>
    <div class="container" v-loading="boxLoading">
      <el-form
        ref="submitForm"
        :model="form"
        label-width="140px"
        :rules="formRules"
        label-position="right"
      >
        <div class="tab_box">
          <div class="tab_header">
            <i class="el-icon-arrow-down"></i>基本信息
          </div>
          <el-row>
            <el-col :span="12">
              <el-form-item label="模板名: " prop="templateName">
                <el-input
                  size="small"
                  v-model="form.templateName"
                  placeholder="请输入模板名"
                ></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <div class="tab_box">
          <div class="tab_header">
            <i class="el-icon-arrow-down"></i>门店限制
          </div>
          <el-row>
            <el-col class="info-box" :span="24">
              <div class="svg-box">
                <svg
                  t="1645086240184"
                  class="icon"
                  viewBox="0 0 1024 1024"
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  p-id="2052"
                  width="24"
                  height="24"
                >
                  <path
                    d="M512 958.016C266.08 958.016 65.984 757.952 65.984 512 65.984 266.08 266.08 65.984 512 65.984c245.952 0 446.016 200.064 446.016 446.016C958.016 757.952 757.952 958.016 512 958.016zM512 129.984C301.344 129.984 129.984 301.344 129.984 512c0 210.624 171.36 382.016 382.016 382.016 210.624 0 382.016-171.36 382.016-382.016C894.016 301.344 722.624 129.984 512 129.984z"
                    p-id="2053"
                    fill="#1990FF"
                  ></path>
                  <path
                    d="M512 304m-48 0a1.5 1.5 0 1 0 96 0 1.5 1.5 0 1 0-96 0Z"
                    p-id="2054"
                    fill="#1990FF"
                  ></path>
                  <path
                    d="M512 768c-17.664 0-32-14.304-32-32l0-288c0-17.664 14.336-32 32-32s32 14.336 32 32l0 288C544 753.696 529.664 768 512 768z"
                    p-id="2055"
                    fill="#1990FF"
                  ></path>
                </svg>
              </div>
              <div>
                <p class="info-title">帮助信息</p>
                <p>若不开启门店限制，则代表无论用户是否有门店，都满足条件。</p>
                <p>开启门店限制后，可添加多个门店范围。</p>
              </div>
            </el-col>
            <el-col :span="20">
              <el-form-item label="是否开启门店限制" required>
                <el-switch
                  v-model="form.storeLimit"
                  active-value="1"
                  inactive-value="2"
                  active-text="开"
                  inactive-text="关"
                >
                </el-switch>
              </el-form-item>
            </el-col>
            <template v-if="form.storeLimit == 1">
              <el-col :span="24">
                <div class="common-font">门店限制范围列表</div>
              </el-col>
              <el-col
                :span="24"
                v-for="(item, index) in peopleStoreList"
                :key="item.id"
              >
                <el-col :span="6">
                  <el-form-item label="门店级别: " required>
                    <el-select
                      size="small"
                      class="w100"
                      v-model="item.levelValue"
                      @change="changeStoreLevel($event, index)"
                      placeholder="请选择门店级别"
                    >
                      <el-option
                        v-for="ele in storeLevelList"
                        :key="ele.value"
                        :label="ele.label"
                        :value="ele.value"
                      >
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="16" :offset="1">
                  <el-form-item label="门店范围: " required>
                    <template v-if="item.levelValue == 9">
                      <el-select
                        size="small"
                        v-model="item.storeRange"
                        class="w100"
                        filterable
                        clearable
                        multiple
                        remote
                        :remote-method="remoteMethod"
                        :loading="selectLoading"
                        placeholder="请输入门店关键字"
                        @change="storeList = []"
                      >
                        <el-option
                          v-for="ele in storeList"
                          :key="ele.id"
                          :label="ele.name"
                          :value="ele.id"
                        >
                        </el-option>
                      </el-select>
                    </template>
                    <template v-else>
                      <el-select
                        size="small"
                        class="w100"
                        v-model="item.storeRange"
                        multiple
                        placeholder="请选择门店范围"
                      >
                        <el-option
                          v-for="ele in item.rangeList"
                          :key="ele.value"
                          :label="ele.label"
                          :value="ele.value"
                        >
                        </el-option>
                      </el-select>
                    </template>
                  </el-form-item>
                </el-col>
                <el-col :span="1" class="removeBox" v-if="index != 0">
                  <i
                    class="el-icon-remove-outline pointer"
                    @click="removeStoreRange(item.id)"
                  ></i>
                </el-col>
              </el-col>
              <el-col :span="24">
                <div
                  class="common-font"
                  style="cursor: pointer"
                  @click="addStoreRange"
                >
                  <span>+</span> 添加门店限制范围
                </div>
              </el-col>
            </template>
          </el-row>
        </div>
        <div class="tab_box">
          <div class="tab_header">
            <i class="el-icon-arrow-down"></i>角色限制
          </div>
          <el-row>
            <el-col class="info-box" :span="24">
              <div class="svg-box">
                <svg
                  t="1645086240184"
                  class="icon"
                  viewBox="0 0 1024 1024"
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  p-id="2052"
                  width="24"
                  height="24"
                >
                  <path
                    d="M512 958.016C266.08 958.016 65.984 757.952 65.984 512 65.984 266.08 266.08 65.984 512 65.984c245.952 0 446.016 200.064 446.016 446.016C958.016 757.952 757.952 958.016 512 958.016zM512 129.984C301.344 129.984 129.984 301.344 129.984 512c0 210.624 171.36 382.016 382.016 382.016 210.624 0 382.016-171.36 382.016-382.016C894.016 301.344 722.624 129.984 512 129.984z"
                    p-id="2053"
                    fill="#1990FF"
                  ></path>
                  <path
                    d="M512 304m-48 0a1.5 1.5 0 1 0 96 0 1.5 1.5 0 1 0-96 0Z"
                    p-id="2054"
                    fill="#1990FF"
                  ></path>
                  <path
                    d="M512 768c-17.664 0-32-14.304-32-32l0-288c0-17.664 14.336-32 32-32s32 14.336 32 32l0 288C544 753.696 529.664 768 512 768z"
                    p-id="2055"
                    fill="#1990FF"
                  ></path>
                </svg>
              </div>
              <div>
                <p class="info-title">帮助信息</p>
                <p>若不开启角色限制，则代表无论用户是否有角色，都满足条件。</p>
                <p>开启角色限制后，可多选。</p>
              </div>
            </el-col>
            <el-col :span="24">
              <el-form-item label="是否开启角色限制:" required>
                <el-switch
                  v-model="form.roleLimit"
                  active-value="1"
                  inactive-value="2"
                  active-text="开"
                  inactive-text="关"
                >
                </el-switch>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if="form.roleLimit == 1">
              <div class="common-font">角色限制范围列表</div>
              <el-form-item prop="roleRange">
                <el-checkbox-group v-model="form.roleRange">
                  <el-checkbox
                    v-for="item in roleList"
                    :key="item.id"
                    :label="item.id"
                    >{{ item.name }}</el-checkbox
                  >
                </el-checkbox-group>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <div class="tab_box">
          <div class="tab_header">
            <i class="el-icon-arrow-down"></i>标签限制
          </div>
          <el-row>
            <el-col class="info-box" :span="24">
              <div class="svg-box">
                <svg
                  t="1645086240184"
                  class="icon"
                  viewBox="0 0 1024 1024"
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  p-id="2052"
                  width="24"
                  height="24"
                >
                  <path
                    d="M512 958.016C266.08 958.016 65.984 757.952 65.984 512 65.984 266.08 266.08 65.984 512 65.984c245.952 0 446.016 200.064 446.016 446.016C958.016 757.952 757.952 958.016 512 958.016zM512 129.984C301.344 129.984 129.984 301.344 129.984 512c0 210.624 171.36 382.016 382.016 382.016 210.624 0 382.016-171.36 382.016-382.016C894.016 301.344 722.624 129.984 512 129.984z"
                    p-id="2053"
                    fill="#1990FF"
                  ></path>
                  <path
                    d="M512 304m-48 0a1.5 1.5 0 1 0 96 0 1.5 1.5 0 1 0-96 0Z"
                    p-id="2054"
                    fill="#1990FF"
                  ></path>
                  <path
                    d="M512 768c-17.664 0-32-14.304-32-32l0-288c0-17.664 14.336-32 32-32s32 14.336 32 32l0 288C544 753.696 529.664 768 512 768z"
                    p-id="2055"
                    fill="#1990FF"
                  ></path>
                </svg>
              </div>
              <div>
                <p class="info-title">帮助信息</p>
                <p>若不开启标签限制，则代表无论用户是否有标签，都满足条件。</p>
                <p>开启标签限制后，可添加多个标签，并设置标签是否共存。</p>
              </div>
            </el-col>
            <el-col :span="20">
              <el-form-item label="是否开启标签限制:" required>
                <el-switch
                  v-model="form.labelLimit"
                  active-value="1"
                  inactive-value="2"
                  active-text="开"
                  inactive-text="关"
                >
                </el-switch>
              </el-form-item>
            </el-col>
            <template v-if="form.labelLimit == 1">
              <el-col :span="10">
                <div class="common-font">标签组合限制</div>
                <el-form-item>
                  <el-radio-group v-model="form.labelMakeUp">
                    <el-radio label="1">同时满足</el-radio>
                    <el-radio label="2">满足一个即可</el-radio>
                  </el-radio-group>
                </el-form-item>
                <div class="common-font">标签限制范围列表</div>
              </el-col>
              <el-col
                :span="24"
                v-for="(item, index) in peopleLabelList"
                :key="item.id"
              >
                <el-col :span="8">
                  <el-form-item label="标签类目:" required>
                    <!-- :props="{ checkStrictly: true }" -->
                    <el-cascader
                      :options="userTagList"
                      v-model="item.tagIds"
                      size="small"
                      @change="changeTag($event, index)"
                      placeholder="请选择标签类目"
                      class="w100"
                    ></el-cascader>
                  </el-form-item>
                </el-col>
                <el-col :span="14" :offset="1">
                  <el-form-item label="请选择标签:">
                    <el-select
                      size="small"
                      class="w100"
                      v-model="item.labelRange"
                      multiple
                      placeholder="请选择标签"
                    >
                      <el-option
                        v-for="ele in item.rangeList"
                        :key="ele.value"
                        :label="ele.label"
                        :value="ele.value"
                      >
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="1" class="removeBox" v-if="index != 0">
                  <i
                    class="el-icon-remove-outline pointer"
                    @click="removeTagRange(item.id)"
                  ></i>
                </el-col>
              </el-col>
              <el-col :span="24">
                <div
                  class="common-font"
                  style="cursor: pointer"
                  @click="addTagRange"
                >
                  <span>+</span> 添加标签范围
                </div>
              </el-col>
            </template>
          </el-row>
        </div>
        <div class="footer">
          <el-button size="small" @click="backPage">取消</el-button>
          <el-button
            type="primary"
            size="small"
            :loading="loading"
            @click="submitForm"
            >{{ loading ? "提交中 ..." : "保存模板" }}</el-button
          >
        </div>
      </el-form>
    </div>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import xEditor from "@/xtcomponents/xtComps/xEditor";
import { openPage } from "@/utils/utils.js";
import { RoleRange, StoreLevel, StoreSortType } from "@/utils/formatterConfig";
export default {
  props: {},
  data() {
    return {
      id: "", //规则id
      form: {
        storeLimit: "2",
        roleLimit: "2",
        labelLimit: "2",
        templateName: "",
        labelMakeUp: "2",
        status: "2",
        roleRange: [],
        peopleStoreList: [],
        peopleLabelList: [],
      },
      //storeLevel 门店级别 levelValue 级别值 storeRange 门店范围 rangeList 范围列表
      peopleStoreList: [
        {
          storeLevel: "",
          levelValue: "",
          storeRange: [],
          rangeList: [],
          id: new Date().getTime(),
        },
      ],
      //labelOneLevel 一级类目 labelTwoLevel 二级类目 labelRange 标签范围 rangeList 范围列表
      peopleLabelList: [
        {
          labelOneLevel: "",
          labelTwoLevel: "",
          tagIds: [],
          labelRange: [],
          rangeList: [],
          id: new Date().getTime(),
        },
      ],
      loading: false,
      boxLoading: false,
      selectLoading: false,
      storeList: [], //门店列表
      userTagList: [], //标签类目列表
      roleList: RoleRange, //角色列表
      storeLevelList: StoreLevel, //总部级别
      //表单校验规则
      formRules: {
        templateName: [{ required: true, message: "请输入模板名" }],
        roleRange: [{ required: true, message: "请选择角色范围" }],
      },
    };
  },
  computed: {},
  created() {
    this.init();
  },
  watch: {},
  methods: {
    init() {
      let id = this.$route.params.id;
      if (id !== "s") {
        this.form.id = id;
        this.getTemplateDetail(id);
      }
      this.getUserTagSortList();
    },
    //提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          let flag1 = this.peopleStoreList.every((ele) => ele.storeLevel);
          let flag2 = this.peopleLabelList.every(
            (ele) => ele.tagIds.length > 0
          );
          let obj = JSON.parse(JSON.stringify(this.form));
          obj.peopleStoreList = [];
          obj.peopleLabelList = [];
          if (obj.storeLimit == 1) {
            if (flag1) {
              this.peopleStoreList.forEach((ele) => {
                obj.peopleStoreList.push({
                  id: ele.id ? ele.id : "",
                  templateId: ele.templateId ? ele.templateId : "",
                  storeLevel: ele.storeLevel,
                  levelValue: ele.levelValue,
                  storeRange:
                    ele.storeRange.length > 0 ? ele.storeRange.join(",") : "",
                });
              });
            } else {
              return this.$message.error("请选择门店级别及门店范围");
            }
          }
          if (obj.labelLimit == 1) {
            if (flag2) {
              this.peopleLabelList.forEach((ele) => {
                obj.peopleLabelList.push({
                  id: ele.id ? ele.id : "",
                  templateId: ele.templateId ? ele.templateId : "",
                  labelOneLevel: ele.labelOneLevel,
                  labelTwoLevel: ele.labelTwoLevel,
                  labelRange:
                    ele.labelRange.length > 0 ? ele.labelRange.join(",") : "",
                });
              });
            } else {
              return this.$message.error("请选择标签类目");
            }
          }
          obj.roleRange = obj.roleLimit == 2 ? "" : obj.roleRange.join(",");
          this.loading = true;
          // this.formatForm();
          subapi._w.templateManage.addOrUpTemplate(obj).then((res) => {
            if (res.err === 0) {
              this.loading = false;
              this.$message.success(res.msg);
              openPage(this, "personalityConfig_thousandPeople_index");
            } else {
              this.loading = false;
              this.$message.error(res.msg);
              openPage(this, "personalityConfig_thousandPeople_index");
            }
          });
        } else {
          this.loading = false;
          this.$message.error("请填写必填项!");
        }
      });
    },
    //获取模板详情
    getTemplateDetail(id) {
      this.boxLoading = true;
      subapi._w.templateManage.getTemplateDetail({ id }).then((res) => {
        let rs = res.data;
        this.form = rs;
        this.formatDetail(rs);
        this.boxLoading = false;
      });
    },
    //详情处理
    formatDetail(rs) {
      this.form.roleRange = rs.roleRange ? rs.roleRange.split(",") : [];
      if (rs.storeLimit == 1) {
        this.peopleStoreList = rs.peopleStoreList;
        this.peopleStoreList.forEach((e, i) => {
          if (e.levelValue == 9) {
            e.rangeList = [];
            this.getStoreList(null, e.storeRange);
          } else {
            this.getOtherList(e.levelValue, i);
          }
          e.storeRange = e.storeRange ? e.storeRange.split(",") : [];
        });
      }
      if (rs.labelLimit == 1) {
        this.peopleLabelList = rs.peopleLabelList;
        this.peopleLabelList.forEach((e, i) => {
          e.tagIds = [e.labelOneLevel, e.labelTwoLevel];
          if (e.tagIds.length > 0) {
            this.getTagList(e.tagIds, i);
          }
          e.labelRange = e.labelRange ? e.labelRange.split(",") : [];
        });
      }
    },
    // 获取标签类目列表
    getUserTagSortList() {
      subapi._w.tagManage.getUserTagSortList({}).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          rs.forEach((ele) => {
            ele.value = ele.id;
            ele.label = ele.sortName;
            if (ele.subList && ele.subList.length > 0) {
              ele.subList.forEach((item) => {
                item.value = item.id;
                item.label = item.sortName;
              });
              ele.children = ele.subList;
            }
          });
          this.userTagList = rs;
        }
      });
    },
    //获取门店范围列表
    getOtherList(e, i) {
      subapi._w.storeManage.getOtherList({ type: e }).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.sortName,
              value: ele.id,
            });
          });
          // this.peopleStoreList[i].rangeList = arr;
          this.$set(this.peopleStoreList[i], "rangeList", arr);
        }
      });
    },
    remoteMethod(name) {
      if (name != "") {
        this.getStoreList(name);
      } else {
        this.storeList = [];
      }
    },
    // 获取所有门店
    getStoreList(name, storeIds = "") {
      this.selectLoading = true;
      subapi._w.activityManage
        .getStoreList({ currpage: 1, name, storeIds, pagesize: 500 })
        .then((res) => {
          if (res.err === 0) {
            this.storeList = res.data.list;
            this.selectLoading = false;
          }
        });
    },
    //门店级别变动
    changeStoreLevel(e, i) {
      let isHave = this.peopleStoreList.filter(
        (ele) => ele.levelValue == e
      ).length;
      if (isHave == 2) {
        this.peopleStoreList[i].levelValue = "";
        this.peopleStoreList[i].storeLevel = "";
        return this.$message.error("已有该门店级别,请重新选择");
      }
      if (this.peopleStoreList[i].storeRange.length > 0) {
        this.peopleStoreList[i].storeRange = [];
      }
      this.peopleStoreList[i].storeLevel = StoreSortType[e];
      this.peopleStoreList[i].levelValue = e;
      this.getOtherList(e, i);
    },
    //新增门店限制范围
    addStoreRange() {
      let isNext = this.peopleStoreList.every((ele) => ele.storeLevel);
      let isNext1 = this.peopleStoreList.every(
        (ele) => ele.storeRange.length > 0
      );
      if (!isNext || !isNext1) {
        return this.$message.error("请先选择门店级别及门店范围");
      }
      let obj = {
        storeLevel: "",
        levelValue: "",
        storeRange: [],
        rangeList: [],
        id: new Date().getTime(),
      };
      this.peopleStoreList.push(obj);
    },
    //移除门店限制范围
    removeStoreRange(e) {
      this.peopleStoreList = this.peopleStoreList.filter((ele) => ele.id != e);
    },
    //添加标签范围
    addTagRange() {
      let isNext = this.peopleLabelList.every((ele) => ele.labelOneLevel);
      if (!isNext) {
        return this.$message.error("请先选择标签类目");
      }
      let obj = {
        labelOneLevel: "",
        labelTwoLevel: "1",
        tagIds: [],
        labelRange: "",
        rangeList: [],
        id: new Date().getTime(),
      };
      this.peopleLabelList.push(obj);
    },
    //移除标签限制范围
    removeTagRange(e) {
      this.peopleLabelList = this.peopleLabelList.filter((ele) => ele.id != e);
    },
    //标签类目变动
    changeTag(e, i) {
      this.peopleLabelList[i].labelOneLevel = e[0];
      this.peopleLabelList[i].labelTwoLevel = e[1];
      this.getTagList(e, i);
    },
    //获取标签范围列表
    getTagList(e, i) {
      subapi._w.tagManage
        .getTagList({
          currpage: 1,
          pagesize: 500,
          topCategory: e[0],
          secondarySort: e[1],
        })
        .then((res) => {
          if (res.err === 0) {
            let arr = [];
            let rs = res.data.list;
            rs.forEach((ele) => {
              arr.push({
                label: ele.name,
                value: ele.id,
              });
            });
            // this.peopleLabelList[i].rangeList = arr;
            this.$set(this.peopleLabelList[i], "rangeList", arr);
          }
        });
    },
    backPage() {
      this.$router.go(-1);
    },
    //单图片上传成功
    upAvatarSuccess(e, key) {
      this.$set(this.form, key, e);
    },
  },
  components: {
    UpAvatar,
    xEditor,
  },
};
</script>

<style scoped lang="scss">
.sign_main {
  padding: 0 28px;
  .title {
    padding: 10px 0;
  }
  .tab_header {
    padding: 8px;
    margin-bottom: 10px;
    border-radius: 4px;
    color: #4f504f;
    font-weight: 600;
    background-color: #f8f9f8;
    > i {
      margin: 0 15px 0 10px;
      font-weight: 700;
    }
  }
  .el-form-item {
    margin-bottom: 10px;
  }
  .removeBox {
    padding-left: 20px;
    line-height: 38px;
    color: #f56c6c;
  }
  .common-font {
    width: 200px;
    display: flex;
    align-items: center;
    font-size: 14px;
    color: #606266;
    font-weight: 700;
    margin-bottom: 10px;
    > span {
      font-size: 22px;
      margin-right: 5px;
    }
  }
  .info-box {
    display: flex;
    padding: 10px;
    color: #6d7679;
    border-radius: 4px;
    font-size: 14px;
    background-color: #e6f6ff;
    border: 1px solid #b2e0fe;
    margin-bottom: 10px;
    .svg-box {
      margin: 2px 8px 0 0;
    }
    .info-title {
      color: #000000;
      font-size: 16px;
    }
  }
  .container {
    padding: 20px 30px 0;
    background-color: #fff;
    height: calc(100vh - 130px);
    position: relative;
    overflow-y: auto;
    .form_input {
      width: 30%;
    }
    .footer {
      text-align: right;
      padding-right: 30px;
      width: 100%;
      height: 80px;
      line-height: 64px;
      border-top: 1px solid #dcdfe6;
    }
  }
}
</style>
