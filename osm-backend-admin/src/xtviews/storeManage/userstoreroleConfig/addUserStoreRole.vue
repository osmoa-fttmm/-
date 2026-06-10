<template>
  <div class="userDetail_main">
    <el-drawer :visible.sync="userStoreRoleDetailDialog" direction="rtl" size="600px" @close="closeDrawer"
      :wrapperClosable="false">
      <div slot="title" class="drawer_title flex_alc">
        <span>新增角色关联关系</span>
      </div>
      <div class="container">
        <el-form label-width="120px" label-position="top">
          <el-form-item label="姓名:" required>
            <el-input v-model="form.name"></el-input>
          </el-form-item>
          <el-form-item label="手机号:" required>
            <el-input v-model="form.phone" @input="onPhoneInput" maxlength="11"></el-input>
          </el-form-item>
          <el-col :span="24">
            <el-form-item label="请选择组织架构层级" required>
              <el-select @change="selectSortLayer($event)" size="small" class="w100" clearable v-model="form.type"
                placeholder="请选择层级">
                <el-option v-for="ele in sortPickList" :key="ele.id" :label="ele.name" :value="ele.id">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <div v-if="form.type != ''">
              <el-col :span="24">
                <el-form-item label="所处组织架构:" required>
                  <el-select filterable v-model="form.sortId">
                    <div v-for="item in currentSelectList">
                      <el-option :label="item.name" :value="item.id"></el-option>
                    </div>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="角色:" required>
                  <el-select filterable v-model="form.roleId" @change="changeRole($event)">
                    <div v-for="role in UserRole">
                      <el-option :label="role.name" :value="role.id"></el-option>
                    </div>
                  </el-select>
                </el-form-item>
              </el-col>

            </div>
          </el-col>
          <el-col v-if="isShowRelation" :span="24">
            省份角色新增完成后，需要在【省份角色与代理商关联】中关联管理的代理商清单
          </el-col>
        </el-form>
        <el-col :span="24">
          <div class="demo-drawer__footer">
            <el-button @click="cancelForm">取 消 新 增</el-button>
            <el-button type="primary" @click="submitForm">立 即 新 增</el-button>
          </div>
        </el-col>
      </div>
    </el-drawer>
  </div>
</template>
  
<script>
import subapi from "@/api/subapi";
export default {
  props: {},
  components: {},
  data() {
    return {
      userStoreRoleDetailDialog: false, //用户关联关系详情弹窗
      form: {
        name: '',
        phone: '',
        roleId: '',
        sortId: '',
        type: ''
      },
      UserRole: [], //角色列表
      sortSelectList: [],
      storeList: [],
      currentSelectList: [],
      sortPickList: [
        { id: 1, name: '总部' },
        { id: 2, name: '品牌' },
        { id: 3, name: '渠道' },
        { id: 10, name: '战区/销售部' },
        { id: 4, name: '大区' },
        { id: 5, name: '省份' },
        { id: 6, name: '城市组/代理商' },
        { id: 7, name: '城市' },
        { id: 8, name: '门店组/代理商销售部' },
        { id: 11, name: '总店' },
        { id: 12, name: '分店组' },
        { id: 9, name: '门店/专柜/分店' },
      ],
      currentPickSort: '',
      isShowRelation: false
    };
  },
  created() {
    this.init();
  },
  methods: {
    init() {

    },
    // 手机号输入过滤：只允许数字，限制11位
    onPhoneInput(val) {
      this.form.phone = val.replace(/\D/g, '').slice(0, 11);
    },
    openDialog() {
      this.userStoreRoleDetailDialog = true;
    },
    closeDrawer() {
      this.form.name = '';
      this.form.phone = '';
      this.form.roleId = '';
      this.form.sortId = '';
    },
    cancelForm() {
      this.userStoreRoleDetailDialog = false;
      // 重置form.type
      this.form.type = '';
    },
    submitForm() {
      // 校验字段
      if (!this.form.name) {
        this.$message.error('请输入姓名');
        return;
      }
      // 手机号去前后空格
      let phone = this.form.phone.trim();
      if (!phone) {
        this.$message.error('请输入手机号');
        return;
      }
      // 手机号必须为11位数字
      if (!/^\d{11}$/.test(phone)) {
        this.$message.error('手机号必须为11位数字，不能包含空格或其他字符');
        return;
      }
      if (!this.form.roleId) {
        this.$message.error('请选择角色');
        return;
      }
      if (!this.form.sortId) {
        this.$message.error('请输入组织架构id');
        return;
      }
      let name = this.form.name
      let roleId = this.form.roleId
      let sortId = this.form.sortId
      // 校验同手机号在同一组织架构下是否已存在角色关联
      subapi._w.storeManage.getUserstoreroleList({ phone, pagesize: 999, currpage: 1 }).then(async(res) => {
        if (res.err === 0) {
          let exists = res.data.list.some(item => String(item.sortId) === String(sortId));
          if (exists) {
            this.$message.error('该手机号在当前组织架构下已存在角色关联关系，不可重复添加');
            return;
          }
        }
        // === 新增：同名 warn-only 提示（ISSUE-134）===
        // 业务允许同名（不同真人同姓名），仅给运营人员"知会一声"，不阻断提交
        try {
          const dupRes = await subapi._w.storeManage.getUserstoreroleList({ name, pagesize: 20, currpage: 1 })
          // 接口可能模糊查，前端按 name 严格相等过滤
          const exactList = (dupRes && dupRes.err === 0 && dupRes.data && dupRes.data.list ? dupRes.data.list : []).filter(item => item.name === name)
          if (exactList.length > 0) {
            // escape 用户输入防 XSS（姓名/手机号虽是受控字段也兜底处理）
            const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
            const sampleHtml = exactList.slice(0, 5).map(item => {
              const p = esc(item.phone || '-')
              const r = esc(item.roleId || item.roleCode || '-')
              const s = esc((item.sortInfo && item.sortInfo.sortName) || item.sortName || '-')
              return `${p} / ${r} / ${s}`
            }).join('<br/>')
            const moreHtml = exactList.length > 5 ? `<br/>（共 ${exactList.length} 条，仅显示前 5 条）` : ''
            const html = `姓名为「${esc(name)}」的角色关联记录已有 <b>${exactList.length}</b> 条：<br/><br/>${sampleHtml}${moreHtml}<br/><br/>是否仍要新增？`
            try {
              await this.$confirm(html, '存在同名角色', {
                confirmButtonText: '继续新增',
                cancelButtonText: '取消',
                type: 'warning',
                dangerouslyUseHTMLString: true
              })
              // 用户点了"继续新增" → 继续走下面的 addOrUpUserStorerole
            } catch (cancelErr) {
              // 用户点了"取消" → 不调 add API，弹窗输入内容保留
              return
            }
          }
        } catch (queryErr) {
          // 同名查询失败不阻断业务流程（warn-only 嘛），打 console.warn 让运营知道但不弹错
          console.warn('[ISSUE-134] 同名查询失败，跳过同名提示直接继续:', queryErr)
        }
        // === 同名 warn-only 提示 end ===
        subapi._w.storeManage.addOrUpUserStorerole({ name, phone, roleId, sortId }).then((res) => {
          if (res.err === 0) {
            this.$message.success(res.msg);
            this.cancelForm();
            // 执行父组件的getDatas方法
            this.$parent.getDatas();
          } else {
            this.$message.error(res.msg);
          }
        });
      });
    },

    // 变更层级
    selectSortLayer(e) {
      if (e == 9) {
        console.log('门店')
        this.getStoreSelectList()
      } else {
        console.log('组织架构')
        this.getStoreSortSelectList()
      }
      if(e == 5){
        this.isShowRelation = true
      }else{
        this.isShowRelation = false
      }
      this.getRoleSortSelectList()
    },
    //获取门店列表
    getStoreSelectList() {
      subapi._w.storeManage.getStoreSelectList({}).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          let arr = [];
          rs.forEach((ele) => {
            arr.push({
              name: ele.name,
              id: ele.id,
            });
          });
          this.currentSelectList = arr;
        }
      });
    },


    //获取角色列表
    getRoleSortSelectList() {
      let dataValue = this.form.type
      subapi._w.storeManage.getRoleSortSelectList({ dataValue }).then((res) => {

        if (res.err === 0) {
          let rs = res.data.list;
          let arr = [];
          rs.forEach((ele) => {
            arr.push({
              name: ele.roleName,
              id: ele.roleCode,
            });
          });
          this.UserRole = arr;
        }
      });
    },

    //获取组织架构列表
    getStoreSortSelectList() {
      let type = this.form.type
      subapi._w.storeManage.getStoreSortSelectList({ type }).then((res) => {
        if (res.err === 0) {
          let rs = res.data.list;
          let arr = [];
          rs.forEach((ele) => {
            arr.push({
              name: ele.sortName,
              id: ele.id,
            });
          });
          this.currentSelectList = arr;
        }
      });
    },


    // 更改角色
    changeRole(val) {

      console.log(val)
    }
  },
};
</script>
  
<style lang="scss" scoped>
.userDetail_main {
  .drawer_title {
    span {
      font-size: 16px;
      font-weight: 600;
    }

    .avatar {
      width: 42px;
      height: 42px;
      margin-left: 20px;

      img {
        border-radius: 50%;
      }
    }
  }
}

::v-deep .el-drawer {
  .el-drawer__body {
    height: 100%;
  }

  .el-drawer__header {
    margin: 0;
    padding: 10px 20px;
  }

  .el-form-item {
    margin-bottom: 5px;
  }
}

.container {
  padding: 20px 24px 70px;
  border-top: 1px solid rgba(0, 0, 0, 0.09);
  overflow: auto;
  height: 100%;

  .el-tag {
    margin-right: 5px;
  }

  .disableInput {
    width: 100%;
    line-height: 32px;
    border: 1px solid #dcdfe6;
    border-radius: 3px;
    padding: 0 16px;
    font-size: 12px;
    color: #606266;
    word-wrap: break-word;
  }
}
</style>
  