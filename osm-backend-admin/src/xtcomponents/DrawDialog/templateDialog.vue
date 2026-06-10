<template>
  <div class="addManuscript_main">
    <el-dialog
      :visible.sync="manuscriptDialog"
      width="900px"
      custom-class="dialog"
      :destroy-on-close="true"
      :close-on-click-modal="false"
      append-to-body
      show-close
      title="模板配置"
    >
      <el-form
        v-loading="formLoading"
        :model="form"
        label-width="140px"
        label-position="right"
      >
        <el-row>
          <el-col :span="24">
            <div class="tab_box">
              <div class="tab_header">
                <i class="el-icon-arrow-down"></i>基本信息
              </div>
              <el-col :span="24">
                <el-form-item label="模板名:">
                  <div>{{ form.templateName }}</div>
                </el-form-item>
              </el-col>
            </div>
          </el-col>
          <el-col :span="24">
            <div class="tab_box">
              <div class="tab_header">
                <i class="el-icon-arrow-down"></i>门店限制
              </div>
              <el-col :span="24">
                <el-form-item label="是否开启门店限制:"
                  ><el-tag :type="form.storeLimit == 1 ? '' : 'danger'">{{
                    form.storeLimit == 1 ? "开" : "关"
                  }}</el-tag>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="form.storeLimit == 1">
                <el-col :span="24">
                  <div class="common-font">门店限制范围列表:</div>
                </el-col>
                <el-col
                  :span="24"
                  v-for="(item, index) in form.peopleStoreList"
                  :key="index"
                >
                  <el-col :span="7">
                    <el-form-item label="门店级别:">
                      <el-tag>{{ item.storeLevel }}</el-tag>
                    </el-form-item>
                  </el-col>
                  <el-col :span="17">
                    <el-form-item label="门店范围:">
                      <el-tag v-for="ele in item.storeRangeName" :key="ele">{{
                        ele
                      }}</el-tag>
                    </el-form-item>
                  </el-col>
                </el-col>
              </el-col>
            </div>
          </el-col>
          <el-col :span="24">
            <div class="tab_box">
              <div class="tab_header">
                <i class="el-icon-arrow-down"></i>角色限制
              </div>
              <el-col :span="24">
                <el-form-item label="是否开启角色限制:">
                  <el-tag :type="form.roleLimit == 1 ? '' : 'danger'">{{
                    form.roleLimit == 1 ? "开" : "关"
                  }}</el-tag>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="form.roleLimit == 1">
                <el-col :span="24">
                  <div class="common-font">角色限制范围列表:</div>
                </el-col>
                <el-col :span="24">
                  <el-tag v-for="item in roleList" :key="item.id">{{
                    item.name
                  }}</el-tag>
                </el-col>
              </el-col>
            </div>
          </el-col>
          <el-col :span="24" style="margin-top: 16px">
            <div class="tab_box">
              <div class="tab_header">
                <i class="el-icon-arrow-down"></i>标签限制
              </div>
              <el-col :span="24">
                <el-form-item label="是否开启标签限制:">
                  <el-tag :type="form.labelLimit == 1 ? '' : 'danger'">{{
                    form.labelLimit == 1 ? "开" : "关"
                  }}</el-tag>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="form.roleLimit == 1">
                <el-form-item label="标签组合限制:"
                  ><el-tag>
                    {{ form.labelMakeUp == 1 ? "同时满足" : "满足一个即可" }}
                  </el-tag>
                </el-form-item>
                <el-col :span="24">
                  <div class="common-font">标签限制范围列表:</div>
                </el-col>
                <el-col
                  :span="24"
                  v-for="(item, index) in form.peopleLabelList"
                  :key="index"
                >
                  <el-col :span="8">
                    <el-form-item label="标签类目:">
                      <el-tag>{{
                        item.labelOneLevelName +
                        (item.labelTwoLevelName
                          ? "/" + item.labelTwoLevelName
                          : "")
                      }}</el-tag>
                    </el-form-item>
                  </el-col>
                  <el-col :span="16">
                    <el-form-item label="标签:">
                      <el-tag
                        v-for="ele in item.labelRangeNameList"
                        :key="ele"
                        >{{ ele }}</el-tag
                      >
                    </el-form-item>
                  </el-col>
                </el-col>
              </el-col>
            </div>
          </el-col>
        </el-row>
      </el-form>
      <div class="demo-drawer__footer">
        <el-button size="small" @click="manuscriptDialog = false"
          >关 闭</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import { RoleRange } from "@/utils/formatterConfig";

export default {
  props: {
    // 弹窗配置
    dialogOptions: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      manuscriptDialog: false,
      form: {},
      roleList: [],
      formLoading: false,
    };
  },
  computed: {},
  created() {},
  methods: {
    openDialog(id) {
      if (id) {
        this.getDetail(id);
      }
      this.manuscriptDialog = true;
    },
    getDetail(id) {
      this.formLoading = true;
      subapi._w.templateManage.getTemplateConfig({ id }).then((res) => {
        this.formLoading = false;
        if (res.err === 0) {
          let rs = res.data;
          if (rs.roleLimit == 1) {
            let arr = rs.roleRange ? rs.roleRange.split(",") : [];
            this.roleList = RoleRange.filter((ele) => arr.includes(ele.id));
          }
          this.form = rs;
        }
      });
    },
  },
  components: {},
};
</script>

<style scoped lang="scss">
.el-tag {
  margin-right: 5px;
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
</style>
