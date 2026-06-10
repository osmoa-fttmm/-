<template>
  <div class="addManuscript_main">
    <el-drawer
      :visible.sync="drawerDialog"
      direction="rtl"
      width="30"
      :title="title"
      :wrapperClosable="false"
      :destroy-on-close="true"
      :modal="true"
      custom-class="draw_dialog"
      @close="clearForm"
    >
      <el-form
        label-position="top"
        :model="form"
        :rules="fieldRules"
        ref="submitForm"
        class="submitForm"
        v-loading="formLoading"
      >
        <el-form-item label="店铺名称" prop="name">
          <el-input
            v-if="!isShowFooter"
            v-model="form.name"
            placeholder="请输入店铺名称"
            size="small"
          ></el-input>
          <div class="disableInput" v-else>{{ form.name }}</div>
        </el-form-item>
        <el-form-item label="省市区" prop="selectedOptions">
          <el-cascader
            :options="areaSelectData"
            :disabled="isShowFooter || !areaReady"
            size="small"
            style="width: 100%"
            v-model="form.selectedOptions"
            :placeholder="areaReady ? '请选择省市区' : '正在加载省市区数据...'"
          />
        </el-form-item>
        <el-form-item label="联系地址" prop="address">
          <el-input
            v-if="!isShowFooter"
            v-model="form.address"
            type="textarea"
            :rows="2"
            placeholder="请输入联系地址"
            size="small"
          ></el-input>
          <div
            :class="form.address ? 'disableInput' : 'disableInput empty'"
            v-else
          >
            {{ form.address }}
          </div>
        </el-form-item>
        <el-form-item label="联系人" prop="linkman">
          <el-input
            v-if="!isShowFooter"
            v-model="form.linkman"
            placeholder="请输入联系人"
            size="small"
          ></el-input>
          <div class="disableInput" v-else>{{ form.linkman }}</div>
        </el-form-item>
        <el-form-item label="联系电话" prop="telephone">
          <el-input
            v-if="!isShowFooter"
            v-model="form.telephone"
            placeholder="请输入联系电话"
            size="small"
          ></el-input>
          <div class="disableInput" v-else>{{ form.telephone }}</div>
        </el-form-item>
        <el-form-item label="门头照">
          <template v-if="!isShowFooter">
            <UpAvatar
              :action="$baseUrl + 'core/sys/upload'"
              :value="form.headimage || defaultHeadimage"
              @input="upAvatarSuccess($event, 'headimage')"
            />
          </template>
          <div v-else>
            <el-image :src="form.headimage || defaultHeadimage" :preview-src-list="[form.headimage || defaultHeadimage]" fit="cover" class="preview-img" />
          </div>
        </el-form-item>
        <el-form-item label="缩略图">
          <template v-if="!isShowFooter">
            <UpAvatar
              :action="$baseUrl + 'core/sys/upload'"
              :value="form.thumbimage || defaultThumbimage"
              @input="upAvatarSuccess($event, 'thumbimage')"
            />
          </template>
          <div v-else>
            <el-image :src="form.thumbimage || defaultThumbimage" :preview-src-list="[form.thumbimage || defaultThumbimage]" fit="cover" class="preview-img" />
          </div>
        </el-form-item>
        <el-form-item label="经纬度">
          <template v-if="!isShowFooter">
            <el-input
              v-model="latlng"
              placeholder="纬度,经度 (如: 31.302129,121.800863)"
              size="small"
              clearable
            >
              <template slot="prepend"><i class="el-icon-map-location"></i></template>
            </el-input>
            <div class="pick-point-link-wrap">
              <a href="https://lbs.qq.com/getPoint/" target="_blank" class="pick-point-link">
                <i class="el-icon-map-location"></i> 去腾讯地图选点，复制坐标粘贴到此处
              </a>
            </div>
          </template>
          <div v-else>
            <span v-if="form.lat && form.lng">{{ form.lat }}, {{ form.lng }}</span>
            <span v-else class="empty-text">暂无</span>
          </div>
        </el-form-item>
      </el-form>
      <div class="demo_drawer__footer" v-if="!isShowFooter">
        <el-button size="small" @click="drawerDialog = false">取 消</el-button>
        <el-button
          size="small"
          type="primary"
          :loading="loading"
          @click="submitForm"
        >
          {{ loading ? "提交中 ..." : "提 交" }}
        </el-button>
      </div>
      <div class="demo_drawer__footer" v-else>
        <el-button size="small" @click="drawerDialog = false">关闭</el-button>
      </div>
    </el-drawer>
  </div>
</template>

<script>
import { fetchAreaTree, codeToTextAsync, textToCodeAsync } from '@/utils/areaCache' // ISSUE-155 接口驱动省市区
import subapi from "@/api/subapi";
import mrzzapi from "@/api/mrzzapi";
import UpAvatar from "_c/xtComps/xUpAvatar";
export default {
  name: "DrawDialog",
  components: { UpAvatar },
  props: {
    // 是否展示底部提交栏(编辑/查看)
    isShowFooter: {
      type: Boolean,
      default: () => false,
    },
    title: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      defaultHeadimage: 'https://osm-content-miniapp.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/220559d8-d319-4e95-827e-d38b844d1f48.png',
      defaultThumbimage: 'https://osm-content-miniapp.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/50b6b6da-b432-40db-a9d2-33c4d6d7630c.png',
      drawerDialog: false,
      loading: false,
      form: {
        address: "",
        linkman: "",
        telephone: "",
        province: "",
        city: "",
        area: "",
        selectedOptions: [],
        headimage: "",
        thumbimage: "",
        lat: "",
        lng: "",
      },
      formLoading: false,
      //校验字段
      fieldRules: {
        name: [{ required: true, message: "请输入店铺名称" }],
        selectedOptions: [{ required: true, message: "请选择省市区" }],
        address: [{ required: true, message: "请输入联系地址" }],
        linkman: [{ required: true, message: "请输入联系人" }],
        telephone: [{ required: true, message: "请输入联系电话" }],
        empty: [],
      },
      areaSelectData: [],
      areaReady: false,
      areaReadyPromise: null,
      destroyedFlag: false,
    };
  },
  computed: {
    latlng: {
      get() {
        if (this.form.lat && this.form.lng) {
          return `${this.form.lat},${this.form.lng}`
        }
        return ''
      },
      set(val) {
        if (!val) {
          this.form.lat = ''
          this.form.lng = ''
          return
        }
        // 支持中英文逗号分隔
        const parts = val.replace(/，/g, ',').split(',')
        this.form.lat = (parts[0] || '').trim()
        this.form.lng = (parts[1] || '').trim()
      }
    }
  },
  created() {},
  mounted() {
    // ISSUE-155 异步加载省市区树（含 ETag 缓存协议 + fallback）
    this.areaReadyPromise = this.loadAreaTree()
  },
  beforeDestroy() {
    this.destroyedFlag = true
  },
  methods: {
    async loadAreaTree() {
      this.areaReady = false
      // ISSUE-155 UA-3 加固：5s 超时兜底，避免接口卡死导致 cascader 永远 disabled
      const timeoutPromise = new Promise((resolve) => {
        setTimeout(() => resolve('__timeout__'), 5000)
      })
      try {
        const result = await Promise.race([fetchAreaTree(), timeoutPromise])
        if (this.destroyedFlag) return
        if (result === '__timeout__') {
          console.warn('[addStore] loadAreaTree timeout 5s, force ready (cascader 选项可能为空，请刷新重试)')
          this.areaReady = true
          return
        }
        this.areaSelectData = Array.isArray(result) ? result : []
        this.areaReady = true
        console.log('[addStore] loadAreaTree ok, options=', this.areaSelectData.length)
      } catch (e) {
        if (this.destroyedFlag) return
        console.error('[addStore] loadAreaTree failed', e)
        this.areaReady = true // fallback 已在 fetchAreaTree 内处理
      }
    },
    openDialog(val) {
      if (val && val.id) {
        this.form.id = val.id;
        this.getDetail(val.id);
      } else {
        delete this.form.id;
      }
      this.drawerDialog = true;
    },
    //提交表单
    submitForm() {
      let obj = JSON.parse(JSON.stringify(this.form));
      // 校验表单内容
      this.$refs.submitForm.validate(async (valid) => {
        if (!valid) {
          this.$message.error("请校验表单内容");
          return;
        }
        this.loading = true;
        this.formatCity(obj);
        try {
          // 新增 vs 编辑分流：
          //   新增 (无 id) → 走 PHP adminAddStore：强制 (name,address) 去重 + 无地图反查，一次性完整写入
          //   编辑 (有 id) → 仍走 Java addOrUpStore（保留 fans 同步副作用），再 PHP updateStore 补图片/坐标
          // Java 新增分支彻底废弃：其 addOrUp 完全无去重 + 地址反查失败 fallback 湖州坐标 30.56369/120.007133，
          // 是 osm_store 表 612 组同名重复的污染源。refs OSM2 ISSUE-XXX
          if (!obj.id) {
            const addRes = await mrzzapi._z.adminStore.addStore(obj);
            if (addRes.code !== 200) {
              this.$message.error(addRes.msg || '新增失败');
              return;
            }
            this.drawerDialog = false;
            this.$message.success(addRes.msg || '新增成功');
            this.$emit("on-success");
            return;
          }
          // 编辑路径保留原逻辑（Java 编辑分支无地址反查 + 有 fans 同步副作用必须保留）
          const javaRes = await subapi._w.storeManage.addOrUpStore(obj);
          if (javaRes.err !== 0) {
            this.$message.error(javaRes.msg);
            return;
          }
          await mrzzapi._z.adminStore.updateStore({
            id: obj.id,
            headimage: obj.headimage || '',
            thumbimage: obj.thumbimage || '',
            lat: obj.lat || '',
            lng: obj.lng || '',
          });
          this.drawerDialog = false;
          this.$message.success(javaRes.msg);
          this.$emit("on-success");
        } catch (e) {
          this.$message.error("保存失败：" + (e && e.message ? e.message : e));
        } finally {
          this.loading = false;
        }
      });
    },
    // 获取详情（走 PHP 接口，包含 headimage/thumbimage）
    async getDetail(id) {
      this.formLoading = true;
      try {
        const res = await mrzzapi._z.adminStore.getStoreDetail({ id });
        if (res.code !== 200) {
          this.formLoading = false;
          return;
        }
        const d = res.data;
        // ISSUE-XXX 必须保留 selectedOptions: []，避免 this.form 整体替换时丢字段
        // → cascader value 从 [] 短暂变 undefined → 触发 el.form.change [undefined] →
        //   form-item validate 失败进入 error 态；后续 $set 写回 [a,b,c] 时，
        //   cascader checkedValue watch 在 !isUndefined 分支不再 dispatch change，
        //   error 态无法被清除，出现"显示正确但红框红字"的矛盾态
        this.form = {
          id: d.id,
          name: d.name || '',
          province: d.province || '',
          city: d.city || '',
          area: d.area || '',
          selectedOptions: [],
          address: d.address || '',
          linkman: d.linkman || '',
          telephone: d.telephone || '',
          headimage: d.headimage || '',
          thumbimage: d.thumbimage || '',
          lat: d.lat || '',
          lng: d.lng || '',
          status: d.status || '',
          type: d.type || '',
          storeType: d.store_type || '',
          counterCode: d.counter_code || '',
          counterName: d.counter_name || '',
        };

        // ISSUE-155 等树加载完成才反查 name → code
        if (this.destroyedFlag) return;
        if (this.areaReadyPromise) await this.areaReadyPromise;
        if (this.destroyedFlag) return;

        try {
          const codes = textToCodeAsync(d.province, d.city, d.area);
          if (codes && codes.length === 3) {
            this.$set(this.form, 'selectedOptions', codes);
          } else if (codes && codes.length >= 1) {
            // 港澳台单元素 / 部分匹配
            this.$set(this.form, 'selectedOptions', codes);
            if (codes.length < 3 && (d.city || d.area)) {
              this.$message.warning('省市区部分编码已变更，请补全后重新选择');
            }
          } else {
            this.$set(this.form, 'selectedOptions', []);
            if (d.province) {
              this.$message.warning('省市区编码已变更，请重新选择');
            }
          }
        } catch (e) {
          console.error('[addStore] textToCodeAsync failed', e);
          this.$set(this.form, 'selectedOptions', []);
        }

        // ISSUE-XXX 兜底：编辑回显期间 cascader value/options 异步到位过程中
        // 可能已被 form-item 误判为空校验失败；待 DOM 更新后主动清掉该字段校验态。
        // 用户首次手动改动会再次触发 onFieldChange 正常校验，不影响提交时全量 validate。
        this.$nextTick(() => {
          if (this.$refs.submitForm && this.$refs.submitForm.clearValidate) {
            this.$refs.submitForm.clearValidate(['selectedOptions'])
          }
        })

        this.formLoading = false;
      } catch (e) {
        this.formLoading = false;
      }
    },
    formatCity(obj) {
      obj.province = this.form.selectedOptions[0]
        ? codeToTextAsync(this.form.selectedOptions[0])
        : "";
      obj.city = this.form.selectedOptions[1]
        ? codeToTextAsync(this.form.selectedOptions[1])
        : "";
      obj.area = this.form.selectedOptions[2]
        ? codeToTextAsync(this.form.selectedOptions[2])
        : "";
      delete obj.selectedOptions;
    },
    //单图片上传成功
    upAvatarSuccess(e, key) {
      this.form[key] = e;
    },
    clearForm() {
      this.formLoading = false;
      this.form = this.$options.data().form;
      this.$refs.submitForm.resetFields();
    },
  },
};
</script>

<style lang="scss" scoped>
.image-preview-box {
  margin-bottom: 8px;
  display: flex;
  align-items: flex-end;
  gap: 8px;
}

.preview-img {
  width: 120px;
  height: 90px;
  border-radius: 4px;
  border: 1px solid #ebeef5;
}

.remove-img-btn {
  color: #f56c6c;
}

.empty-text {
  color: #c0c4cc;
  font-size: 13px;
}

.pick-point-link-wrap {
  margin-top: 8px;
}

.pick-point-link {
  color: #e6a23c;
  font-size: 13px;
  text-decoration: none;
  &:hover {
    color: #cf9236;
    text-decoration: underline;
  }
  i {
    margin-right: 2px;
  }
}
</style>
