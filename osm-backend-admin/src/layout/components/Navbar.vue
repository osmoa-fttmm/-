<template>
  <div class="navbar">
    <hamburger
      id="hamburger-container"
      :is-active="sidebar.opened"
      class="hamburger-container"
      @toggleClick="toggleSideBar"
    />

    <breadcrumb id="breadcrumb-container" class="breadcrumb-container" />

    <div class="right-menu">
      <span class="version-tag">{{ appVersion }}</span>
      <div class="msg-box" @click="goOfficialRelease">
        <el-badge :value="reviewNum" :max="99" :hidden="reviewNum == 0">
          <div class="msg-icon"><i class="el-icon-chat-dot-round"></i></div>
        </el-badge>
      </div>
      <el-dropdown
        class="avatar-container right-menu-item hover-effect"
        trigger="click"
      >
        <div class="avatar-wrapper">
          <div class="user-avatar-circle">{{ userName.charAt(0) }}</div>
          <span class="user-name">{{ userName }}，您好!</span>
          <i class="el-icon-caret-bottom" />
        </div>
        <el-dropdown-menu slot="dropdown">
          <router-link to="/">
            <el-dropdown-item>首页</el-dropdown-item>
          </router-link>
          <el-dropdown-item divided>
            <span style="display: block" @click="logout">退出</span>
          </el-dropdown-item>
          <el-dropdown-item divided>
            <span style="display: block" @click="passwordDialog = true"
              >修改密码</span
            >
          </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
    <!-- 修改密码 -->
    <el-dialog
      title="修改密码"
      width="600px"
      :append-to-body="true"
      :visible.sync="passwordDialog"
      @close="closeForm(1)"
    >
      <el-form
        :model="submitForm"
        :rules="rules"
        label-width="100px"
        style="width: 520px"
        ref="submitRef"
      >
        <el-form-item label="旧密码" prop="oldPassword">
          <el-input
            size="small"
            placeholder="请输入旧密码"
            v-model="submitForm.oldPassword"
            show-password
          ></el-input>
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            size="small"
            placeholder="请输入新密码"
            v-model="submitForm.newPassword"
            show-password
          ></el-input>
        </el-form-item>
        <el-form-item label="确认密码" prop="verifyPassword">
          <el-input
            size="small"
            placeholder="请输入确认密码"
            v-model="submitForm.verifyPassword"
            show-password
          ></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button size="small" @click="passwordDialog = false"
          >取 消</el-button
        >
        <el-button size="small" type="primary" @click="doSave('submitRef')"
          >确 定</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>

<script>
import subapi from "@/api/subapi";
import { mapGetters } from "vuex";
import Breadcrumb from "@/components/Breadcrumb";
import Hamburger from "@/components/Hamburger";
import ErrorLog from "@/components/ErrorLog";
import Screenfull from "@/components/Screenfull";
import SizeSelect from "@/components/SizeSelect";
import Search from "@/components/HeaderSearch";

export default {
  components: {
    Breadcrumb,
    Hamburger,
    ErrorLog,
    Screenfull,
    SizeSelect,
    Search,
  },
  data() {
    return {
      appVersion: process.env.VUE_APP_VERSION || 'dev',
      timer: null,
      passwordDialog: false,
      submitForm: {
        newPassword: "",
        oldPassword: "",
        verifyPassword: "",
      },
      rules: {
        newPassword: [
          { required: true, message: "请输入新密码", trigger: "blur" },
        ],
        oldPassword: [
          { required: true, message: "请输入旧密码", trigger: "blur" },
        ],
        verifyPassword: [
          { required: true, message: "请输入确认密码", trigger: "blur" },
        ],
      },
    };
  },
  computed: {
    ...mapGetters([
      "sidebar",
      "avatar",
      "device",
      "reviewNum",
      "userName",
    ]),
  },
  methods: {
    doSave(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          if (this.submitForm.newPassword != this.submitForm.verifyPassword)
            return this.$message.error("密码不一致,请重新输入!");
          subapi._w.settings.updatePassWord(this.submitForm).then((res) => {
            if (res.err == 0) {
              this.passwordDialog = false;
              this.$message({
                message: "修改成功,请重新登录！",
                type: "success",
              });
              setTimeout(() => {
                this.$store.dispatch("user/logout");
              }, 1000);
            } else {
              this.$message.error(res.msg);
            }
          });
        } else {
          return false;
        }
      });
    },
    closeForm() {
      this.submitForm = this.$options.data().submitForm;
      this.$refs.submitRef.resetFields();
    },
    toggleSideBar() {
      this.$store.dispatch("app/toggleSideBar");
    },
    goOfficialRelease() {
      this.$router.push({ name: "content_officialPublish_index" });
    },
    async logout() {
      await this.$store.dispatch("user/logout");
      this.$router.push(`/login?redirect=${this.$route.fullPath}`);
    },
  },
  mounted() {},
};
</script>

<style lang="scss" scoped>
@import "@/styles/variables.scss";

.navbar {
  height: 56px;
  overflow: hidden;
  position: relative;
  background: #fff;
  border-bottom: 1px solid $slate-200;
  display: flex;
  align-items: center;

  .hamburger-container {
    line-height: 56px;
    height: 100%;
    padding: 0 16px;
    cursor: pointer;
    transition: background 0.3s;
    -webkit-tap-highlight-color: transparent;
    display: flex;
    align-items: center;

    &:hover {
      background: $slate-50;
      border-radius: $radius-md;
    }
  }

  .breadcrumb-container {
    display: flex;
    align-items: center;
  }

  .errLog-container {
    display: inline-block;
    vertical-align: top;
  }

  .right-menu {
    display: flex;
    align-items: center;
    gap: 4px;
    height: 100%;
    line-height: 56px;
    margin-left: auto;
    padding-right: 16px;

    &:focus {
      outline: none;
    }

    .right-menu-item {
      display: flex;
      align-items: center;
      padding: 0 8px;
      height: 100%;
      font-size: 18px;
      color: $slate-600;

      &.hover-effect {
        cursor: pointer;
        transition: background 0.3s;
        border-radius: $radius-md;

        &:hover {
          background: $slate-50;
        }
      }
    }

    .avatar-container {
      margin-right: 12px;

      .avatar-wrapper {
        position: relative;
        display: flex;
        align-items: center;
        gap: 8px;

        .user-avatar-circle {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: linear-gradient(135deg, $indigo-500 0%, $indigo-400 100%);
          color: #fff;
          font-size: 14px;
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 2px 4px rgba(79, 70, 229, 0.2);
          transition: box-shadow var(--anim-duration-fast, 200ms) cubic-bezier(0.22, 1, 0.36, 1),
                      transform var(--anim-duration-fast, 200ms) cubic-bezier(0.22, 1, 0.36, 1);
        }

        .user-name {
          font-size: 14px;
          color: $slate-700;
        }

        .el-icon-caret-bottom {
          cursor: pointer;
          font-size: 12px;
          color: $slate-500;
          transition: transform var(--anim-duration-fast, 200ms) cubic-bezier(0.22, 1, 0.36, 1);
        }
      }

      &:hover {
        .user-avatar-circle {
          box-shadow: 0 4px 8px rgba(79, 70, 229, 0.3);
          transform: scale(1.05);
        }

        .el-icon-caret-bottom {
          transform: rotate(180deg);
        }
      }
    }
  }
}
::v-deep.el-badge {
  vertical-align: top;
  margin-right: 6px;
}
::v-deep.el-badge__content.is-fixed {
  top: 14px;
}
.version-tag {
  font-size: 12px;
  color: $slate-400;
  font-family: 'SF Mono', 'Monaco', 'Menlo', monospace;
  white-space: nowrap;
  user-select: all;
}

.msg-box {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 6px;
  border-radius: $radius-md;
  transition: background var(--anim-duration-fast, 200ms) cubic-bezier(0.22, 1, 0.36, 1);

  &:hover {
    background: $slate-50;
  }

  .msg-icon {
    height: 100%;
    display: flex;
    align-items: center;
    i {
      font-size: 20px;
      color: $slate-500;
      transition: color var(--anim-duration-fast, 200ms) cubic-bezier(0.22, 1, 0.36, 1);
      // Bell rock animation is triggered via animation-global.scss on hover
    }
  }

  &:hover .msg-icon i {
    color: $indigo-600;
  }
}
</style>
