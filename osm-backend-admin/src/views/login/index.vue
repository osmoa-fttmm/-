<template>
  <div class="modern-login-container">
    <!-- 背景装饰 -->
    <div class="background-decoration">
      <div class="bg-shape bg-shape-1" />
      <div class="bg-shape bg-shape-2" />
      <div class="bg-shape bg-shape-3" />
    </div>

    <!-- 登录卡片 -->
    <div class="login-card">
      <!-- 左侧面板 - 品牌区域 -->
      <div class="login-left-panel">
        <div class="brand-section">
          <div class="brand-logo">
            <div class="logo-icon">
              <i class="el-icon-s-platform" />
            </div>
            <h1 class="brand-title">会员小程序管理平台</h1>
            <p class="brand-subtitle">欧诗漫珍粉造福社 · 管理系统</p>
          </div>

          <!-- 特性列表 -->
          <div class="features-list">
            <div class="feature-item">
              <i class="el-icon-check feature-icon" />
              <span>安全可靠的数据管理</span>
            </div>
            <div class="feature-item">
              <i class="el-icon-check feature-icon" />
              <span>直观友好的用户界面</span>
            </div>
            <div class="feature-item">
              <i class="el-icon-check feature-icon" />
              <span>强大的功能扩展能力</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧面板 - 登录表单 -->
      <div class="login-right-panel">
        <div class="form-container">
          <div class="form-header">
            <h2 class="form-title">欢迎回来</h2>
            <p class="form-subtitle">请登录您的账户以继续使用</p>
          </div>

          <el-form
            ref="loginForm"
            :model="loginForm"
            :rules="loginRules"
            class="modern-login-form"
            autocomplete="on"
            label-position="top"
          >
            <el-form-item label="账户" prop="username" class="form-item">
              <el-input
                ref="username"
                v-model="loginForm.username"
                placeholder="请输入您的账户名"
                name="username"
                type="text"
                tabindex="1"
                autocomplete="on"
                prefix-icon="el-icon-user"
              />
            </el-form-item>

            <el-tooltip v-model="capsTooltip" content="大写锁定已开启" placement="top" manual>
              <el-form-item label="密码" prop="password" class="form-item">
                <el-input
                  :key="passwordType"
                  ref="password"
                  v-model="loginForm.password"
                  :type="passwordType"
                  placeholder="请输入您的密码"
                  name="password"
                  tabindex="2"
                  autocomplete="on"
                  prefix-icon="el-icon-lock"
                  @keyup.native="checkCapslock"
                  @blur="capsTooltip = false"
                  @keyup.enter.native="handleLogin"
                >
                  <i
                    slot="suffix"
                    :class="passwordType === 'password' ? 'el-icon-view' : 'el-icon-hide'"
                    class="password-toggle"
                    @click="showPwd"
                  />
                </el-input>
              </el-form-item>
            </el-tooltip>

            <div class="form-actions">
              <el-button
                :loading="loading"
                type="primary"
                class="login-button"
                @click.native.prevent="handleLogin"
              >
                <span v-if="!loading">立即登录</span>
                <span v-else>登录中...</span>
              </el-button>
            </div>
          </el-form>
        </div>
      </div>
    </div>

    <!-- 版权信息 -->
    <div class="login-footer">
      <p>© 2026 欧诗漫会员小程序管理平台. 保留所有权利.</p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Login',
  data() {
    const validateUsername = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入用户名'))
      } else {
        callback()
      }
    }
    const validatePassword = (rule, value, callback) => {
      if (value.length < 6) {
        callback(new Error('请输入正确的密码'))
      } else {
        callback()
      }
    }
    return {
      loginForm: {
        username: '',
        password: ''
      },
      loginRules: {
        username: [{ required: true, trigger: 'blur', validator: validateUsername }],
        password: [{ required: true, trigger: 'blur', validator: validatePassword }]
      },
      passwordType: 'password',
      capsTooltip: false,
      loading: false,
      showDialog: false,
      redirect: undefined,
      otherQuery: {}
    }
  },
  watch: {
    $route: {
      handler: function(route) {
        const query = route.query
        if (query) {
          this.redirect = query.redirect
          this.otherQuery = this.getOtherQuery(query)
        }
      },
      immediate: true
    }
  },
  mounted() {
    if (this.loginForm.username === '') {
      this.$refs.username.focus()
    } else if (this.loginForm.password === '') {
      this.$refs.password.focus()
    }
  },
  methods: {
    checkCapslock({ shiftKey, key } = {}) {
      if (key && key.length === 1) {
        if (shiftKey && (key >= 'a' && key <= 'z') || !shiftKey && (key >= 'A' && key <= 'Z')) {
          this.capsTooltip = true
        } else {
          this.capsTooltip = false
        }
      }
      if (key === 'CapsLock' && this.capsTooltip === true) {
        this.capsTooltip = false
      }
    },
    showPwd() {
      if (this.passwordType === 'password') {
        this.passwordType = ''
      } else {
        this.passwordType = 'password'
      }
      this.$nextTick(() => {
        this.$refs.password.focus()
      })
    },
    handleLogin() {
      this.$refs.loginForm.validate(valid => {
        if (valid) {
          this.loading = true
          this.$store.dispatch('user/login', this.loginForm)
            .then((res) => {
              console.log('登录成功')
              this.$store.dispatch('mrzzuser/login', {
                account: 'zhangzhiwei',
                password: 'Zzw103838.?'
              })
              this.$router.push({ path: '/' })
              this.loading = false
            }, (res) => {
              this.$message.error(res.msg)
              this.loading = false
            })
            .catch((error) => {
              this.$message.error(error.msg)
              this.loading = false
            })
        } else {
          return false
        }
      })
    },
    getOtherQuery(query) {
      return Object.keys(query).reduce((acc, cur) => {
        if (cur !== 'redirect') {
          acc[cur] = query[cur]
        }
        return acc
      }, {})
    }
  }
}
</script>

<style lang="scss" scoped>
@import "~@/styles/variables.scss";

$primary: $indigo-600;
$primary-light: $indigo-50;
$primary-lighter: $indigo-100;
$primary-dark: $indigo-700;
$success: $color-success;
$text-primary: $slate-800;
$text-secondary: $slate-500;
$text-tertiary: $slate-400;
$bg-card: #ffffff;
$bg-input: $slate-50;
$border-color: $slate-200;
$border-focus: $indigo-300;
$danger: $color-danger;

.modern-login-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
}

.background-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 0;

  .bg-shape {
    position: absolute;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.08);
    animation: float 6s ease-in-out infinite;

    &-1 {
      width: 200px;
      height: 200px;
      top: 10%;
      left: 10%;
    }

    &-2 {
      width: 150px;
      height: 150px;
      top: 60%;
      right: 15%;
      animation-delay: 2s;
    }

    &-3 {
      width: 100px;
      height: 100px;
      bottom: 20%;
      left: 60%;
      animation-delay: 4s;
    }
  }
}

.login-card {
  width: 100%;
  max-width: 960px;
  min-height: 520px;
  display: flex;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
  position: relative;
  z-index: 1;
  background: $bg-card;
}

.login-left-panel {
  flex: 1;
  background: linear-gradient(135deg, $primary-light 0%, $primary-lighter 100%);
  padding: 48px;
  display: flex;
  align-items: center;
  justify-content: center;

  .brand-section {
    text-align: center;
    max-width: 340px;
  }

  .brand-logo {
    margin-bottom: 40px;

    .logo-icon {
      width: 72px;
      height: 72px;
      background: linear-gradient(135deg, $primary, $primary-dark);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      transition: transform 0.3s;

      &:hover {
        transform: scale(1.1);
      }

      i {
        font-size: 32px;
        color: #fff;
      }
    }

    .brand-title {
      font-size: 22px;
      font-weight: 700;
      color: $primary-dark;
      margin: 0 0 8px;
    }

    .brand-subtitle {
      font-size: 14px;
      color: $text-secondary;
      margin: 0;
    }
  }

  .features-list {
    .feature-item {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 12px;
      padding: 10px 16px;
      background: rgba(255, 255, 255, 0.7);
      border-radius: 8px;
      transition: transform 0.2s;

      &:hover {
        transform: translateY(-2px);
      }

      .feature-icon {
        color: $success;
        font-size: 16px;
        flex-shrink: 0;
      }

      span {
        font-size: 13px;
        color: $text-primary;
      }
    }
  }
}

.login-right-panel {
  flex: 1;
  padding: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: $bg-card;

  .form-container {
    width: 100%;
    max-width: 360px;
  }

  .form-header {
    text-align: center;
    margin-bottom: 36px;

    .form-title {
      font-size: 24px;
      font-weight: 700;
      color: $text-primary;
      margin: 0 0 8px;
    }

    .form-subtitle {
      font-size: 14px;
      color: $text-secondary;
      margin: 0;
    }
  }
}

.modern-login-form {
  .form-item {
    margin-bottom: 22px;

    ::v-deep .el-form-item__label {
      font-size: 13px;
      font-weight: 600;
      color: $text-primary;
      padding-bottom: 6px;
      line-height: 1;
    }

    ::v-deep .el-input {
      .el-input__inner {
        height: 44px;
        border-radius: 10px;
        border: 2px solid $border-color;
        padding-left: 36px;
        font-size: 14px;
        background: $bg-input;
        transition: all 0.2s;

        &:hover {
          border-color: $border-focus;
          background: #fff;
        }

        &:focus {
          border-color: $primary;
          background: #fff;
          box-shadow: 0 0 0 3px rgba($primary, 0.1);
        }
      }

      .el-input__prefix {
        left: 10px;
        color: $text-tertiary;
        font-size: 16px;
      }

      .el-input__suffix {
        right: 10px;
      }
    }

    .password-toggle {
      color: $text-tertiary;
      font-size: 16px;
      cursor: pointer;
      transition: color 0.2s;
      line-height: 44px;

      &:hover {
        color: $primary;
      }
    }

    &.is-error ::v-deep .el-input__inner {
      border-color: $danger;

      &:focus {
        box-shadow: 0 0 0 3px rgba($danger, 0.1);
      }
    }
  }

  .form-actions {
    margin-top: 28px;

    .login-button {
      width: 100%;
      height: 44px;
      font-size: 15px;
      font-weight: 600;
      border-radius: 10px;
      background: $primary;
      border-color: $primary;
      transition: all 0.2s;

      &:hover {
        background: $primary-dark;
        border-color: $primary-dark;
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba($primary, 0.3);
      }

      &:active {
        transform: translateY(0);
      }
    }
  }
}

.login-footer {
  margin-top: 32px;
  text-align: center;
  z-index: 1;
  position: relative;

  p {
    margin: 0;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.7);
  }
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-20px);
  }
}

@media (max-width: 768px) {
  .modern-login-container {
    padding: 16px;
  }

  .login-card {
    flex-direction: column;
    min-height: auto;
  }

  .login-left-panel {
    padding: 32px 24px;

    .features-list {
      display: none;
    }

    .brand-logo {
      margin-bottom: 0 !important;
    }
  }

  .login-right-panel {
    padding: 32px 24px;
  }
}
</style>
