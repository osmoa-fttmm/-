<template>
  <div :class="{'has-logo':showLogo}">
    <logo v-if="showLogo" :collapse="isCollapse" />
    <div v-if="!isCollapse" class="sidebar-search" @click="openSpotlight">
      <div class="sidebar-search-inner">
        <i class="el-icon-search"></i>
        <span class="sidebar-search-text">搜索菜单...</span>
      </div>
      <kbd class="sidebar-search-kbd">{{ isMac ? '⌘K' : 'Ctrl+K' }}</kbd>
    </div>
    <el-scrollbar wrap-class="scrollbar-wrapper">
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :background-color="variables.menuBg"
        :text-color="variables.menuText"
        :unique-opened="true"
        :active-text-color="variables.menuActiveText"
        :collapse-transition="false"
        mode="vertical"
      >
        <sidebar-item v-for="route in permission_routes" :key="route.path" :item="route" :base-path="route.path" />
      </el-menu>
    </el-scrollbar>
    <!-- 底部用户区域 -->
    <div class="sidebar-footer">
      <!-- 折叠/展开按钮 -->
      <div class="sidebar-footer-toggle" @click="toggleSideBar">
        <i :class="isCollapse ? 'el-icon-s-unfold' : 'el-icon-s-fold'"></i>
        <span v-if="!isCollapse" class="sidebar-footer-toggle-text">收起菜单</span>
      </div>
      <!-- 第一行：消息居中 -->
      <div class="sidebar-footer-msg" @click="goOfficialRelease">
         <span v-if="!isCollapse" class="sidebar-footer-msg-text">消息</span>
        <i class="el-icon-chat-dot-round"></i>
      </div>
      <!-- 第二行：头像 | 名字 | 操作icon -->
      <el-dropdown trigger="click" placement="right-start" style="width:100%">
        <div class="sidebar-footer-user">
          <div class="sidebar-footer-avatar">{{ userName ? userName.charAt(0) : '' }}</div>
          <span v-if="!isCollapse" class="sidebar-footer-name">{{ userName }}</span>
          <i v-if="!isCollapse" class="el-icon-more sidebar-footer-more"></i>
        </div>
        <el-dropdown-menu slot="dropdown">
          <router-link to="/">
            <el-dropdown-item icon="el-icon-s-home">首页</el-dropdown-item>
          </router-link>
          <el-dropdown-item icon="el-icon-lock" divided @click.native="passwordDialog = true">修改密码</el-dropdown-item>
          <el-dropdown-item icon="el-icon-switch-button" divided @click.native="logout">退出</el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
    <!-- 修改密码弹窗 -->
    <el-dialog
      title="修改密码"
      width="600px"
      :append-to-body="true"
      :visible.sync="passwordDialog"
      @close="closeForm"
    >
      <el-form
        :model="submitForm"
        :rules="rules"
        label-width="100px"
        style="width: 520px"
        ref="submitRef"
      >
        <el-form-item label="旧密码" prop="oldPassword">
          <el-input size="small" placeholder="请输入旧密码" v-model="submitForm.oldPassword" show-password></el-input>
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input size="small" placeholder="请输入新密码" v-model="submitForm.newPassword" show-password></el-input>
        </el-form-item>
        <el-form-item label="确认密码" prop="verifyPassword">
          <el-input size="small" placeholder="请输入确认密码" v-model="submitForm.verifyPassword" show-password></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button size="small" @click="passwordDialog = false">取 消</el-button>
        <el-button size="small" type="primary" @click="doSave('submitRef')">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import subapi from '@/api/subapi'
import { mapGetters } from 'vuex'
import Logo from './Logo'
import SidebarItem from './SidebarItem'
import variables from '@/styles/variables.scss'

export default {
  components: { SidebarItem, Logo },
  data() {
    return {
      passwordDialog: false,
      submitForm: {
        newPassword: '',
        oldPassword: '',
        verifyPassword: ''
      },
      rules: {
        newPassword: [{ required: true, message: '请输入新密码', trigger: 'blur' }],
        oldPassword: [{ required: true, message: '请输入旧密码', trigger: 'blur' }],
        verifyPassword: [{ required: true, message: '请输入确认密码', trigger: 'blur' }]
      }
    }
  },
  computed: {
    ...mapGetters([
      'permission_routes',
      'sidebar',
      'reviewNum',
      'userName'
    ]),
    activeMenu() {
      const route = this.$route
      const { meta, path } = route
      if (meta.activeMenu) {
        return meta.activeMenu
      }
      return path
    },
    showLogo() {
      return this.$store.state.settings.sidebarLogo
    },
    variables() {
      return variables
    },
    isCollapse() {
      return !this.sidebar.opened
    },
    isMac() {
      return navigator.platform.toUpperCase().indexOf('MAC') >= 0
    }
  },
  methods: {
    toggleSideBar() {
      this.$store.dispatch('app/toggleSideBar')
    },
    openSpotlight() {
      this.$root.$emit('open-spotlight')
    },
    goOfficialRelease() {
      this.$router.push({ name: 'content_officialPublish_index' })
    },
    async logout() {
      await this.$store.dispatch('user/logout')
      this.$router.push(`/login?redirect=${this.$route.fullPath}`)
    },
    doSave(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          if (this.submitForm.newPassword !== this.submitForm.verifyPassword) {
            return this.$message.error('密码不一致,请重新输入!')
          }
          subapi._w.settings.updatePassWord(this.submitForm).then((res) => {
            if (res.err === 0) {
              this.passwordDialog = false
              this.$message({ message: '修改成功,请重新登录！', type: 'success' })
              setTimeout(() => {
                this.$store.dispatch('user/logout')
              }, 1000)
            } else {
              this.$message.error(res.msg)
            }
          })
        }
      })
    },
    closeForm() {
      this.submitForm = this.$options.data().submitForm
      this.$refs.submitRef && this.$refs.submitRef.resetFields()
    }
  }
}
</script>

<style lang="scss" scoped>
@import "~@/styles/variables.scss";

.sidebar-search {
  display: flex;
  align-items: center;
  margin: 12px 12px 4px;
  padding: 0 10px;
  height: 34px;
  background: $slate-50;
  border: 1px solid $slate-200;
  border-radius: $radius-md;
  cursor: pointer;
  flex-shrink: 0;
  transition: border-color 200ms ease, background 200ms ease, box-shadow 200ms ease;

  &:hover {
    border-color: $indigo-300;
    background: #fff;
    box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.06);
  }

  .sidebar-search-inner {
    display: flex;
    align-items: center;
    flex: 1;
    min-width: 0;

    .el-icon-search {
      color: $slate-400;
      font-size: 14px;
      flex-shrink: 0;
    }

    .sidebar-search-text {
      font-size: 13px;
      color: $slate-400;
      margin-left: 8px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .sidebar-search-kbd {
    font-family: inherit;
    font-size: 11px;
    color: $slate-400;
    background: $slate-100;
    border: 1px solid $slate-200;
    border-radius: $radius-sm;
    padding: 1px 5px;
    line-height: 18px;
    flex-shrink: 0;
    margin-left: 8px;
  }
}

// 折叠/展开按钮
.sidebar-footer-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 34px;
  border-radius: $radius-md;
  cursor: pointer;
  transition: background 200ms ease;

  &:hover {
    background: $slate-50;
  }

  i {
    font-size: 18px;
    color: $slate-400;
    transition: color 200ms ease;
  }

  &:hover i {
    color: $indigo-500;
  }

  .sidebar-footer-toggle-text {
    font-size: 13px;
    color: $slate-500;
    margin-left: 8px;
  }
}

// 底部用户区域
.sidebar-footer {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  padding: 8px 12px 12px;
  border-top: 1px solid $slate-100;
  background: #fff;
  gap: 4px;
}

// 第一行：消息居中
.sidebar-footer-msg {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  border-radius: $radius-md;
  cursor: pointer;
  transition: background 200ms ease;

  &:hover {
    background: $slate-50;
  }

  i {
    font-size: 18px;
    color: $slate-500;
  }

  .sidebar-footer-msg-text {
    font-size: 13px;
    color: $slate-600;
    margin-left: 8px;
  }

  ::v-deep .el-badge__content.is-fixed {
    top: 2px;
    right: -4px;
  }
}

// 第二行：头像 | 名字 | 操作icon 左右排列
.sidebar-footer-user {
  display: flex;
  align-items: center;
  width: 100%;
  min-width: 0;
  padding: 6px 8px;
  border-radius: $radius-md;
  cursor: pointer;
  transition: background 200ms ease;

  &:hover {
    background: $slate-50;
  }
}

.sidebar-footer-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: linear-gradient(135deg, $indigo-500 0%, $indigo-400 100%);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 2px 4px rgba(79, 70, 229, 0.2);
}

.sidebar-footer-name {
  font-size: 13px;
  color: $slate-700;
  margin-left: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

.sidebar-footer-more {
  font-size: 14px;
  color: $slate-400;
  flex-shrink: 0;
  margin-left: 4px;
}
</style>
