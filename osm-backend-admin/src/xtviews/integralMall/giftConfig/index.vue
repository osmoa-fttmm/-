/**
 * 礼品橱窗配置
 */
<template>
  <div class="userTag_main">
    <div class="title">礼品橱窗</div>
    <xt-table-page
      class="xt_table_page"
      :columns="columns"
      :data="datas"
      :total="total"
      tableTitle="礼品橱窗列表"
      :route-data="routeData"
      :buttons-in-row="false"
      :showPageSize="false"
      @on-change="getData"
    >
      <template slot="tableHeaderRight">
        <el-button
          size="mini"
          type="primary"
          @click="copyUsername('/pages/integral/prefecture')"
          >复制通用珍珠币商城链接</el-button
        >
        <el-button size="mini" type="primary" @click="copyShortUrl"
          >复制通用珍珠币商城短链</el-button
        >
        <el-button size="mini" type="primary" @click="shareConfig"
          >通用珍珠币商城分享页面配置</el-button
        >
        <el-button size="mini" type="primary" @click="addGift"
          >新增礼品</el-button
        >
      </template>
    </xt-table-page>
    <!-- 新增/编辑 -->
    <AddGift
      ref="addGiftRef"
      :drawDialogOptions="drawDialogOptions"
      :isShowFooter="isShowFooter"
      @on-success="onGiftSuccess"
    />
    <AddGift ref="shareConfigRef" :drawDialogOptions="shareOptions" />
    <!-- 关联活动编辑弹窗 -->
    <el-dialog
      title="编辑关联活动"
      :visible.sync="activityDialogVisible"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form label-position="top">
        <el-form-item label="礼品名称">
          <el-input :value="activityRow.title" disabled />
        </el-form-item>
        <el-form-item label="关联活动">
          <el-input
            v-model="activityForm.relationActivity"
            placeholder="请输入关联活动名称"
            clearable
          />
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="activityDialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="activitySaving" @click="saveRelationActivity">保 存</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import mrzzapi from "@/api/mrzzapi";
import XtTablePage from "_c/XtTablePage/index";
import { formatDateTime, copyUsername } from "@/utils/utils.js";
import { MallType } from "@/utils/formatterConfig";
import AddGift from "@/xtcomponents/DrawDialog";
export default {
  name: 'integralMall_giftConfig_index',
  components: { XtTablePage, AddGift },
  data() {
    return {
      total: 0,
      datas: [],
      templateList: [],
      loadingUrlShort: false,
      isShowFooter: false,
      routeData: { name: "integralMall_giftConfig_index" },
      pageOpitons: {
        currpage: 1,
        pagesize: 10,
      },
      dialogTitle: "",
      loading: false,
      currentMallType: '',
      activityDialogVisible: false,
      activitySaving: false,
      activityRow: {},
      activityForm: { relationActivity: '' },
    };
  },
  computed: {
    columns() {
      let arr = [
        {
          title: "礼品名称",
          key: "title",
          minWidth: 180,
          align: "center",
          link: true,
          searchable: true,
          eventHandler: (e) => {
            this.dialogTitle = "礼品详情";
            this.isShowFooter = true;
            this.$refs.addGiftRef.openDialog(e);
          },
        },
        {
          title: "珍珠币商城类型",
          key: "mallType",
          width: 180,
          align: "center",
          searchable: true,
          // fixed:"right",
          formatter: function (row) {
            return  `<span class="el-tag el-tag--info el-tag--medium el-tag--plain">${MallType[row.mallType]}</span>`
            // return BannerType[row.bannerType];
          },
          selectlist: [
            {
              name: "通用珍珠币商城",
              value: 1,
            },
            {
              name: "开单助手珍珠币商城",
              value: 2,
            },
            {
              name: "POS积分商城",
              value: 3,
            },
          ],
        },
        {
          title: "状态",
          key: "status",
          width: 120,
          align: "center",
          searchable: true,
          selectlist:[
            {name:'上架',value:'1'},
            {name:'下架',value:'2'}
          ],
          formatter: function (row) {
            return `<span style="color:${
              row.status == 1 ? "#59C23A" : "#F56C6C"
            }">${row.status == 1 ? "上架" : "下架"}</span>`;
          },
        },
        {
          title: "千人千面模板ID",
          key: "templateId",
          minWidth: 180,
          align: "center",
        },
        {
          title: "开始时间",
          key: "startTime",
          minWidth: 180,
          align: "center",
        },
        {
          title: "结束时间",
          key: "endTime",
          minWidth: 180,
          align: "center",
        },
        {
          title: "千人千面模板名称",
          key: "templateName",
          width: 160,
          align: "center",
        },
        {
          title: "所需兑换珍珠币",
          key: "integral",
          width: 130,
          sortable: true,
          align: "center",
        },
        {
          title: "POS卡券编号",
          key: "couponCodes",
          minWidth: 180,
          align: "center",
          render: (h, params) => {
            const row = params.row
            const codes = row.couponCodes
            const count = row.couponCodeCount || 0
            if (!count || count === 0) {
              return h('span', { style: { color: '#C0C4CC' } }, '—')
            }
            if (count === 1) {
              return h('span', codes && codes[0] || row.posCouponCode || '—')
            }
            // 多张卡券：蓝色 tag + tooltip
            const tooltipContent = (codes || []).join('、')
            return h('el-tooltip', {
              props: { content: tooltipContent, placement: 'top', effect: 'light' }
            }, [
              h('el-tag', {
                props: { size: 'small', type: '' },
                style: { cursor: 'pointer' }
              }, count + '张卡券')
            ])
          },
        },
        {
          title: "预设库存",
          key: "stockPreset",
          width: 130,
          sortable: true,
          align: "center",
        },
        {
          title: "现存库存",
          key: "giftNumber",
          width: 130,
          sortable: true,
          align: "center",
        },
        {
          title: "礼品类别",
          key: "giftCategory",
          width: 130,
          align: "center",
          searchable: true,
          formatter: function (row) {
            return row.giftCategory == 1 ? "实物" : "非实物";
          },
          selectlist: [
            {
              name: "实物",
              value: 1,
            },
            {
              name: "非实物",
              value: 2,
            },
          ],
        },
        {
          title: "过期时间",
          key: "goodsExpirationTime",
          minWidth: 170,
          align: "center",
          formatter: function (row) {
            return row.goodsExpirationTime ? row.goodsExpirationTime : "-";
          },
        },
        {
          title: "工作人员是否可参与",
          key: "guidePartake",
          width: 160,
          align: "center",
          formatter: function (row) {
            return row.guidePartake == 1 ? "可参与" : "不可参与";
          },
        },
        {
          title: "关联活动",
          key: "relationActivity",
          minWidth: 150,
          align: "center",
          searchable: true,
        },
        {
          title: "操作",
          key: "handleBtn",
          minWidth: 360,
          align: "center",
          render: (h, params) => {
            let btns = [];
            let btn0 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.copyUsername(
                      `/pages/integral/giftDetail?id=${params.row.id}`
                    );
                  },
                },
              },
              "复制通用珍珠币商品链接"
            );
            let btn1 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.$confirm(
                      params.row.status == 1
                        ? "确定下架该礼品?"
                        : "确定上架该礼品?",
                      "提示",
                      {
                        confirmButtonText: "确定",
                        cancelButtonText: "取消",
                        type: "warning",
                      }
                    )
                      .then(() => {
                        let obj = {
                          id: params.row.id,
                          status: params.row.status == 1 ? 2 : 1,
                        };
                        this.setOnlineOrOfflineGift(obj);
                      })
                      .catch(() => {});
                  },
                },
              },
              params.row.status == 1 ? "下架" : "上架"
            );
            let btn2 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.isShowFooter = false;
                    this.dialogTitle = "编辑礼品";
                    this.$refs.addGiftRef.openDialog(params.row);
                  },
                },
              },
              "编辑"
            );
            let btn3 = h(
              "el-button",
              {
                props: {
                  size: "mini",
                  type: "text",
                },
                on: {
                  click: () => {
                    this.delMyGift(params.row.id);
                  },
                },
              },
              "删除"
            );
            let btn4 = h(
              "el-button",
              {
                props: {
                  size: "small",
                  type: "text",
                },
                on: {
                  click: () => {
                    let obj = {
                      pathValue: "/pages/home/index",
                      queryPath: "/pages/integral/giftDetail",
                      param: params.row.id,
                    };
                    this.creatUrlShort(obj);
                  },
                },
              },
              "商品短链"
            );
            let btn5 = h(
              "el-button",
              {
                props: { size: "mini", type: "text" },
                on: {
                  click: () => {
                    this.openActivityDialog(params.row);
                  },
                },
              },
              "关联活动"
            );
            btns = [btn0, btn1, btn2, btn3, btn4, btn5];
            return h("div", btns);
          },
        },
      ];
      return arr;
    },
    // 弹窗表单配置
    drawDialogOptions() {
      const isPOS = String(this.currentMallType) === '3'
      const integralTitle = isPOS ? '所需POS积分' : '所需兑换珍珠币'
      const fieldList = [
          {
            title: "礼品名称",
            fieldType: "input",
            key: "title",
            span: 12,
            defaults: "",
          },
          {
            title: "珍珠币商城类型",
            fieldType: "select",
            key: "mallType",
            span: 12,
            selectOptions: {
              list: [
                {
                  label: "通用珍珠币商城",
                  value: "1",
                },
                {
                  label: "开单助手珍珠币商城",
                  value: "2",
                },
                {
                  label: "POS积分商城",
                  value: "3",
                }
              ],
              multiple: false,
              defaults: "",
            },
          },
          {
            title: "礼品兑换时间",
            fieldType: "datetimerange",
            key: "timeLimit",
            defaults: [],
          },
          {
            title: "礼品类别",
            fieldType: "select",
            key: "giftCategory",
            // span: 12,
            selectOptions: {
              list: [
                {
                  label: "实物",
                  value: "1",
                },
                {
                  label: "非实物",
                  value: "2",
                },
              ],
              multiple: false,
            },
            defaults: "",
          },
          {
            title: "预设库存",
            fieldType: "inputNum",
            key: "stockPreset",
            span: 12,
            defaults: "",
          },
          {
            title: integralTitle,
            fieldType: "inputNum",
            key: "integral",
            span: 12,
            defaults: "",
          },
          {
            title: "关联的POS卡券编号",
            fieldType: isPOS ? "dynamicList" : "hidden",
            key: "couponCodes",
            defaults: [''],
            dynamicListOptions: {
              placeholder: '请输入卡券编号',
              addText: '+ 添加卡券编号',
              max: 10,
            },
          },
          {
            title: "商品排序",
            fieldType: "inputNum",
            key: "sort",
            span: 12,
            defaults: "",
          },
          {
            title: "用户最多可兑换次数",
            fieldType: "inputNum",
            key: "orderNumber",
            span: 12,
            defaults: 1,
          },
          {
            title: "礼品过期时间",
            fieldType: "datetime",
            key: "goodsExpirationTime",
            defaults: "",
            span: 12,
            rules: [],
            tip: "用户兑换后的有效期截止时间。无配置 = 永久有效（不会进入'已过期'分组）",
          },
          {
            title: "是否需要填写地址",
            fieldType: "radio",
            key: "isFillInAddress",
            defaults: "2",
            span: 12,
            radioOptions: [
              {
                name: "是",
                label: "1",
              },
              {
                name: "否",
                label: "2",
              },
            ],
          },
          {
            title: "工作人员是否可参与",
            fieldType: "radio",
            key: "guidePartake",
            defaults: "1",
            span: 12,
            radioOptions: [
              {
                name: "可参与",
                label: "1",
              },
              {
                name: "不可参与",
                label: "2",
              },
            ],
          },

          {
            title: "千人千面模板名称",
            fieldType: "temSelect",
            key: "templateId",
            selectOptions: {
              list: this.templateList,
            },
            defaults: "",
          },
          {
            title: "商品码",
            fieldType: "input",
            key: "sku",
            defaults: "",
          },
          {
            title: "封面图 (*建议上传640*662尺寸或同比例大小图片)",
            fieldType: "pic",
            key: "coverImage",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "展示图 (*建议上传640*662尺寸或同比例大小图片)",
            fieldType: "pics",
            key: "picture",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
              isShowDel: false,
            },
          },
          {
            title: "详情图文介绍",
            fieldType: "richText",
            key: "content",
            defaults: "",
          },
          {
            title: "是否立即上架",
            fieldType: "radio",
            key: "status",
            defaults: "",
            radioOptions: [
              {
                name: "上架",
                label: "1",
              },
              {
                name: "不上架",
                label: "2",
              },
            ],
          },
        ]
      // 校验规则：integral 和 couponCodes 根据 mallType 动态调整
      const fieldRules = {
          templateId: [{ required: true, message: "请选择千人千面模板" }],
          mallType: [{ required: true, message: "请选择珍珠币商城类型" }],
          coverImage: [{ required: true, message: "请上传封面图" }],
          picture: [{ required: true, message: "请上传展示图" }],
          status: [{ required: true, message: "请选择是否发布" }],
          // timeLimit:[{ required: true, message: "请选择礼品兑换时间" }],
          giftCategory: [{ required: true, message: "请选择礼品类别" }],
          title: [
            { required: true, message: "请输入礼品名称" },
            { max: 20, message: "不能超过 20 个字符", trigger: "blur" },
          ],
          orderNumber: [
            { required: true, message: "请输入用户最多可兑换次数" },
          ],
          stockPreset: [{ required: true, message: "请输入预设库存" }],
          sort: [{ required: true, message: "请输入预商品排序" }],
          integral: [{ required: true, message: isPOS ? '请输入所需POS积分' : '请输入所需兑换珍珠币' }],
          content: [{ required: true, message: "请输入详情图文介绍" }],
        }
      // mallType=3 时 couponCodes 必填且校验
      if (isPOS) {
        fieldRules.couponCodes = [{
          required: true,
          validator: (rule, value, callback) => {
            if (!Array.isArray(value) || value.filter(v => v && v.trim()).length === 0) {
              callback(new Error('请至少输入1个卡券编号'))
              return
            }
            // 检查每项非空
            const hasEmpty = value.some(v => !v || !v.trim())
            if (hasEmpty) {
              callback(new Error('卡券编号不能为空，请填写或删除空行'))
              return
            }
            // 检查去重
            const trimmed = value.map(v => v.trim())
            const unique = new Set(trimmed)
            if (unique.size !== trimmed.length) {
              callback(new Error('卡券编号不能重复'))
              return
            }
            callback()
          },
          trigger: 'change'
        }]
      }
      return {
        width: "30%",
        title: this.dialogTitle,
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList,
        fieldRules,
        menuApi: "giftManage",
        submitFun: "addOrUpGift", //提交接口
        detailFun: "getGiftDetail", //礼品详情接口
      };
    },
    shareOptions() {
      let obj = {
        width: 500,
        title: "分享配置",
        direction: "rtl",
        modal: true,
        labelPosition: "top",
        fieldList: [
          {
            title: "珍珠币兑换海报标题",
            fieldType: "input",
            key: "integralExchangePosterTitle",
            defaults: "",
          },
          {
            title: "珍珠币兑换海报图(尺寸:520*572,注:572为最高高度,可减小)",
            fieldType: "pic",
            key: "integralExchangePosterPicture",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "珍珠币兑换分享标题",
            fieldType: "input",
            key: "integralExchangeShareTitle",
            defaults: "",
          },
          {
            title: "珍珠币兑换分享图(尺寸660*528)",
            fieldType: "pic",
            key: "integralExchangerSharePicture",
            defaults: "",
            picOptions: {
              action: this.$baseUrl + "core/sys/upload",
            },
          },
          {
            title: "",
            fieldType: "hidden",
            key: "type",
            defaults: "1",
          },
        ],
        //校验字段
        fieldRules: {
          integralExchangePosterTitle: [
            { required: true, message: "请输入珍珠币兑换海报标题" },
          ],
          integralExchangeShareTitle: [
            { required: true, message: "请输入珍珠币兑换分享标题" },
          ],
          integralExchangerSharePicture: [
            { required: true, message: "请选择珍珠币兑换分享图" },
          ],
          integralExchangePosterPicture: [
            { required: true, message: "请选择珍珠币兑换海报图" },
          ],
        },
        menuApi: "integralManage",
        submitFun: "addOrUpIntegralExchangeShare", //提交接口
        detailFun: "getDetailIntegralExchangeShare", //详情接口
      };
      return obj;
    },
  },
  created() {
    this.getListTemplate();
  },
  mounted() {
    // 确保 API 覆盖在组件挂载时即生效（activated 可能因 keep-alive 未缓存不触发）
    this.overrideApis();
    // 监听 DrawDialog 内部 form.mallType 变化，驱动 computed 动态字段
    this.$watch(
      () => this.$refs.addGiftRef && this.$refs.addGiftRef.form && this.$refs.addGiftRef.form.mallType,
      (val) => {
        this.currentMallType = val || ''
        // 清除校验状态，确保新规则生效
        this.$nextTick(() => {
          if (this.$refs.addGiftRef && this.$refs.addGiftRef.$refs.submitForm) {
            this.$refs.addGiftRef.$refs.submitForm.clearValidate()
          }
        })
      }
    )
  },
  activated() {
    this.overrideApis();
  },
  deactivated() {
    this.restoreApis();
  },
  beforeDestroy() {
    this.restoreApis();
  },
  methods: {
    // PHP 响应格式转换为 Java 格式（仅供 DrawDialog 组件使用）
    wrapPhpResponse(promise) {
      return promise.then(res => {
        if (res.code === 1) {
          return { err: 0, msg: res.msg || 'success', data: res.data, rs: res.data }
        }
        return { err: 1, msg: res.msg || '操作失败', data: null }
      }).catch(() => {
        return { err: 1, msg: '网络请求失败', data: null }
      })
    },
    // 覆盖 DrawDialog 使用的 add/detail 接口为 PHP 后端
    overrideApis() {
      if (this._apisOverridden) return
      this._apisOverridden = true
      this._origAddOrUpGift = subapi._w.giftManage.addOrUpGift
      this._origGetGiftDetail = subapi._w.giftManage.getGiftDetail

      subapi._w.giftManage.addOrUpGift = (params) => {
        console.log('[DEBUG] addOrUpGift params:', JSON.stringify(params, null, 2))
        return this.wrapPhpResponse(mrzzapi.giftConfig.addOrUp(params))
      }
      subapi._w.giftManage.getGiftDetail = (params) =>
        this.wrapPhpResponse(mrzzapi.giftConfig.getDetail(params))
    },
    // 恢复原始 API
    restoreApis() {
      if (!this._apisOverridden) return
      this._apisOverridden = false
      subapi._w.giftManage.addOrUpGift = this._origAddOrUpGift
      subapi._w.giftManage.getGiftDetail = this._origGetGiftDetail
    },
    // 新增/编辑成功后刷新列表
    onGiftSuccess() {
      this.getDatas();
    },
    //分页获取礼品橱窗列表（PHP 后端）
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      mrzzapi.giftConfig.getPageList(this.pageOpitons).then((res) => {
        this.$store.commit("user/SET_TABLELOADING", false);
        if (res.code === 1 && res.data) {
          this.datas = res.data.list || [];
          this.total = res.data.total || 0;
        }
      }).catch(() => {
        this.$store.commit("user/SET_TABLELOADING", false);
      });
    },
    getData(val) {
      if (val) {
        this.pageOpitons = { ...val }
        this.getDatas();
      }
    },
    creatUrlShort(obj) {
      if (this.loadingUrlShort) return;
      this.loadingUrlShort = true;
      subapi._w.activityManage.bindingUrlLink(obj).then((res) => {
        this.loadingUrlShort = false;
        if (res.err === 0) {
          this.copyUsername(res.data);
        } else {
          this.$message.error(res.msg);
        }
      }).catch(() => {
        this.loadingUrlShort = false;
        this.$message.error('网络请求失败');
      });
    },
    //删除礼品（PHP 后端）
    delMyGift(id) {
      this.$confirm("此操作将永久删除该礼品, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          mrzzapi.giftConfig.delete({ id }).then((res) => {
            if (res.code === 1) {
              this.$message.success(res.msg);
              this.getDatas();
            } else {
              this.$message.error(res.msg || '删除失败');
            }
          }).catch(() => {
            this.$message.error('网络请求失败');
          });
        })
        .catch(() => {});
    },
    //上下架礼品（PHP 后端）
    setOnlineOrOfflineGift(obj) {
      mrzzapi.giftConfig.setStatus(obj).then((res) => {
        if (res.code === 1) {
          this.$message.success(res.msg);
          this.getDatas();
        } else {
          this.$message.error(res.msg || '操作失败');
        }
      }).catch(() => {
        this.$message.error('网络请求失败');
      });
    },
    //获取千人千面模板
    getListTemplate() {
      subapi._w.templateManage.getListTemplate({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.templateName,
              value: ele.id,
            });
          });
          this.templateList = arr;
        }
      });
    },
    copyShortUrl() {
      let obj = {
        pathValue: "/pages/home/index",
        queryPath: "/pages/integral/prefecture",
      };
      subapi._w.activityManage.bindingUrlLink(obj).then((res) => {
        if (res.err === 0) {
          this.copyUsername(res.data);
        }
      });
    },
    //新增Gift
    addGift() {
      this.dialogTitle = "新增礼品";
      this.isShowFooter = false;
      this.$refs.addGiftRef.openDialog();
    },
    shareConfig() {
      this.$refs.shareConfigRef.openDialog({
        id: "3e17804d7aeb454a98c3a910ad72cc02",
      });
    },
    // 打开关联活动编辑弹窗
    openActivityDialog(row) {
      this.activityRow = row;
      this.activityForm.relationActivity = '';
      this.activityDialogVisible = true;
      mrzzapi.giftRelationActivity.get({ giftId: row.id }).then(res => {
        if (res.code === 1 && res.data) {
          this.activityForm.relationActivity = res.data.relationActivity || '';
        }
      });
    },
    // 保存关联活动
    saveRelationActivity() {
      this.activitySaving = true;
      mrzzapi.giftRelationActivity.save({
        giftId: this.activityRow.id,
        relationActivity: this.activityForm.relationActivity
      }).then(res => {
        this.activitySaving = false;
        if (res.code === 1) {
          this.$message.success('保存成功');
          this.activityDialogVisible = false;
          this.getDatas();
        } else {
          this.$message.error(res.msg || '保存失败');
        }
      }).catch(() => {
        this.activitySaving = false;
        this.$message.error('网络请求失败');
      });
    },
    formatDateTime,
    copyUsername,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
}
</style>
