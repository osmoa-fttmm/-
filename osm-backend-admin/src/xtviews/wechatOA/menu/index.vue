<template>
  <div class="wechatoa-menu">
    <div class="title">菜单管理</div>

    <!-- 操作栏 -->
    <div class="toolbar">
      <el-button
        size="small"
        icon="el-icon-download"
        :loading="fetchingMenu"
        @click="handleFetchMenu"
      >
        获取当前菜单
      </el-button>
      <el-button
        type="primary"
        size="small"
        icon="el-icon-upload2"
        :loading="savingMenu"
        @click="handleSaveMenu"
      >
        保存并发布
      </el-button>
    </div>

    <div class="editor-layout">
      <!-- 左侧预览区 -->
      <div class="preview-panel">
        <div class="phone-frame">
          <div class="phone-screen">
            <div class="phone-header">微信公众号</div>
            <div class="phone-body"></div>
            <div class="phone-menubar">
              <div
                v-for="(item, idx) in menuData.button"
                :key="'m' + idx"
                class="menu-item-wrapper"
              >
                <!-- 子菜单弹出区域 -->
                <transition name="submenu-slide">
                  <div
                    v-if="item.sub_button && activeMenuIdx === idx"
                    class="submenu-popover"
                  >
                    <div
                      v-for="(sub, sIdx) in item.sub_button"
                      :key="'s' + sIdx"
                      class="submenu-item"
                      :class="{ 'submenu-item--active': activeMenuIdx === idx && activeSubIdx === sIdx }"
                      @click.stop="selectSub(idx, sIdx)"
                    >
                      {{ sub.name || '子菜单' }}
                    </div>
                    <div
                      v-if="item.sub_button.length < 5"
                      class="submenu-item submenu-item--add"
                      role="button"
                      tabindex="0"
                      @click.stop="addSubMenu(idx)"
                    >
                      <i class="el-icon-plus"></i>
                    </div>
                  </div>
                </transition>
                <!-- 一级菜单 -->
                <div
                  class="menu-item"
                  :class="{ 'menu-item--active': activeMenuIdx === idx && activeSubIdx === -1 }"
                  @click="selectMenu(idx)"
                >
                  {{ item.name || '菜单' }}
                </div>
              </div>
              <!-- 添加一级菜单 -->
              <div
                v-if="menuData.button.length < 3"
                class="menu-item menu-item--add"
                role="button"
                tabindex="0"
                @click="addMenu"
              >
                <i class="el-icon-plus"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧编辑区 -->
      <div class="edit-panel">
        <template v-if="currentItem">
          <el-card class="edit-card">
            <div slot="header" class="edit-header">
              <span>{{ isSubMenu ? '编辑子菜单' : '编辑一级菜单' }}</span>
              <el-button
                type="text"
                size="mini"
                class="delete-btn"
                @click="handleDelete"
              >
                <i class="el-icon-delete"></i> 删除此菜单
              </el-button>
            </div>

            <el-form
              :model="currentItem"
              label-width="100px"
              size="small"
            >
              <el-form-item label="菜单名称">
                <el-input
                  v-model="currentItem.name"
                  :placeholder="isSubMenu ? '最多8个汉字或16个字母' : '最多4个汉字或8个字母'"
                  style="max-width: 300px"
                  @input="handleMenuNameInput"
                />
                <div class="form-tip">
                  {{ isSubMenu ? '子菜单最多8个汉字（或16个字母）' : '一级菜单最多4个汉字（或8个字母）' }}
                  <span v-if="currentItem.name" style="margin-left: 8px;">
                    已用 {{ getByteLength(currentItem.name) }}/{{ isSubMenu ? 16 : 8 }} 字节
                  </span>
                </div>
              </el-form-item>

              <!-- 有子菜单时不能设置类型 -->
              <template v-if="!hasSubMenus">
                <el-form-item label="菜单类型">
                  <el-radio-group v-model="currentItem.type">
                    <el-radio label="click">点击推事件</el-radio>
                    <el-radio label="view">跳转URL</el-radio>
                    <el-radio label="miniprogram">跳转小程序</el-radio>
                  </el-radio-group>
                </el-form-item>

                <!-- click类型 -->
                <el-form-item v-if="currentItem.type === 'click'" label="事件Key">
                  <el-input
                    v-model="currentItem.key"
                    placeholder="用于消息接口推送"
                    style="max-width: 300px"
                  />
                </el-form-item>

                <!-- view类型 -->
                <el-form-item v-if="currentItem.type === 'view'" label="跳转URL">
                  <el-input
                    v-model="currentItem.url"
                    placeholder="https://"
                    style="max-width: 400px"
                  />
                </el-form-item>

                <!-- miniprogram类型 -->
                <template v-if="currentItem.type === 'miniprogram'">
                  <el-form-item label="小程序AppID">
                    <el-input
                      v-model="currentItem.appid"
                      placeholder="关联小程序的AppID"
                      style="max-width: 300px"
                    />
                  </el-form-item>
                  <el-form-item label="页面路径">
                    <el-input
                      v-model="currentItem.pagepath"
                      placeholder="pages/index/index"
                      style="max-width: 400px"
                    />
                  </el-form-item>
                  <el-form-item label="备用URL">
                    <el-input
                      v-model="currentItem.url"
                      placeholder="不支持小程序的旧版微信将打开此URL"
                      style="max-width: 400px"
                    />
                  </el-form-item>
                </template>
              </template>

              <el-form-item v-if="hasSubMenus">
                <div class="form-tip text-warning">
                  <i class="el-icon-info"></i> 该菜单已设置子菜单，点击后将展开子菜单，不可设置其他动作
                </div>
              </el-form-item>
            </el-form>
          </el-card>
        </template>

        <template v-else>
          <div class="edit-empty">
            <i class="el-icon-menu"></i>
            <p>请在左侧选择一个菜单项进行编辑</p>
            <p class="edit-empty-tip">最多可创建3个一级菜单，每个一级菜单最多5个子菜单</p>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

export default {
  name: 'wechatOA_menu_index',
  data() {
    return {
      fetchingMenu: false,
      savingMenu: false,
      activeMenuIdx: -1,
      activeSubIdx: -1,
      menuData: {
        button: []
      }
    }
  },
  computed: {
    currentItem() {
      if (this.activeMenuIdx < 0 || this.activeMenuIdx >= this.menuData.button.length) {
        return null
      }
      const menu = this.menuData.button[this.activeMenuIdx]
      if (this.activeSubIdx >= 0 && menu.sub_button && this.activeSubIdx < menu.sub_button.length) {
        return menu.sub_button[this.activeSubIdx]
      }
      if (this.activeSubIdx === -1) {
        return menu
      }
      return null
    },
    isSubMenu() {
      return this.activeSubIdx >= 0
    },
    hasSubMenus() {
      if (this.activeMenuIdx < 0 || this.activeSubIdx >= 0) return false
      const menu = this.menuData.button[this.activeMenuIdx]
      return menu && menu.sub_button && menu.sub_button.length > 0
    }
  },
  created() {
    this.handleFetchMenu()
  },
  methods: {
    // ====== 字节长度工具方法（FH1）======
    getByteLength(str) {
      let len = 0
      for (let i = 0; i < str.length; i++) {
        len += str.charCodeAt(i) > 127 ? 2 : 1
      }
      return len
    },
    handleMenuNameInput(val) {
      if (!this.currentItem) return
      const maxBytes = this.isSubMenu ? 16 : 8
      let byteLen = 0
      let truncated = ''
      for (let i = 0; i < val.length; i++) {
        const charBytes = val.charCodeAt(i) > 127 ? 2 : 1
        if (byteLen + charBytes > maxBytes) break
        byteLen += charBytes
        truncated += val[i]
      }
      if (truncated !== val) {
        this.currentItem.name = truncated
      }
    },

    handleFetchMenu() {
      this.fetchingMenu = true
      mrzzapi._z.wechatOA.getMenu().then(res => {
        if (res.code === 200 && res.data && res.data.menu) {
          const menu = res.data.menu
          // 确保每个按钮都有 sub_button 数组
          if (menu.button) {
            menu.button.forEach(btn => {
              if (!btn.sub_button) {
                btn.sub_button = []
              }
              // 确保子菜单也有基本字段
              btn.sub_button.forEach(sub => {
                if (!sub.type) sub.type = 'click'
              })
              if (!btn.type && btn.sub_button.length === 0) {
                btn.type = 'click'
              }
            })
            this.menuData = menu
          } else {
            this.menuData = { button: [] }
          }
          this.activeMenuIdx = -1
          this.activeSubIdx = -1
        } else {
          this.menuData = { button: [] }
        }
      }).catch(() => {
        this.$message.error('获取菜单失败')
      }).finally(() => {
        this.fetchingMenu = false
      })
    },

    // ====== 校验单个叶子菜单的必填字段（FH2）======
    validateMenuFields(btn, label) {
      if (btn.sub_button && btn.sub_button.length > 0) return true
      if (btn.type === 'click' && (!btn.key || !btn.key.trim())) {
        this.$message.warning(`菜单"${btn.name}"的 Key 值不能为空`)
        return false
      }
      if (btn.type === 'view' && (!btn.url || !btn.url.trim())) {
        this.$message.warning(`菜单"${btn.name}"的 URL 不能为空`)
        return false
      }
      if (btn.type === 'miniprogram') {
        if (!btn.appid || !btn.appid.trim()) {
          this.$message.warning(`菜单"${btn.name}"的小程序 AppID 不能为空`)
          return false
        }
        if (!btn.pagepath || !btn.pagepath.trim()) {
          this.$message.warning(`菜单"${btn.name}"的小程序页面路径不能为空`)
          return false
        }
        if (!btn.url || !btn.url.trim()) {
          this.$message.warning(`菜单"${btn.name}"的备用 URL 不能为空`)
          return false
        }
      }
      return true
    },

    // ====== 根据类型清理单个菜单项的多余字段（FH3）======
    cleanMenuItemFields(item) {
      if (item.type === 'click') {
        delete item.url
        delete item.appid
        delete item.pagepath
      } else if (item.type === 'view') {
        delete item.key
        delete item.appid
        delete item.pagepath
      } else if (item.type === 'miniprogram') {
        delete item.key
      }
    },

    handleSaveMenu() {
      // 校验
      for (let i = 0; i < this.menuData.button.length; i++) {
        const btn = this.menuData.button[i]
        if (!btn.name || !btn.name.trim()) {
          this.$message.warning(`第 ${i + 1} 个一级菜单名称不能为空`)
          return
        }
        // FH1: 字节数校验
        const nameBytes = this.getByteLength(btn.name.trim())
        if (nameBytes > 8) {
          this.$message.warning(`一级菜单"${btn.name}"名称超出限制（最多4个汉字或8个字母）`)
          return
        }
        // FH2: 一级菜单字段校验
        if (!this.validateMenuFields(btn)) return

        if (btn.sub_button && btn.sub_button.length > 0) {
          for (let j = 0; j < btn.sub_button.length; j++) {
            const sub = btn.sub_button[j]
            if (!sub.name || !sub.name.trim()) {
              this.$message.warning(`"${btn.name}" 的第 ${j + 1} 个子菜单名称不能为空`)
              return
            }
            // FH1: 子菜单字节数校验
            const subNameBytes = this.getByteLength(sub.name.trim())
            if (subNameBytes > 16) {
              this.$message.warning(`子菜单"${sub.name}"名称超出限制（最多8个汉字或16个字母）`)
              return
            }
            // FH2: 子菜单字段校验
            if (!this.validateMenuFields(sub)) return
          }
        }
      }

      this.$confirm('确定要保存并发布菜单吗？发布后将立即生效。', '确认发布', {
        confirmButtonText: '确定发布',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.savingMenu = true
        // FH3: 构建干净的菜单数据，清理多余字段
        const cleanMenu = JSON.parse(JSON.stringify(this.menuData))
        cleanMenu.button.forEach(btn => {
          if (btn.sub_button && btn.sub_button.length > 0) {
            // 有子菜单的一级菜单不需要 type/key/url 等字段
            delete btn.type
            delete btn.key
            delete btn.url
            delete btn.appid
            delete btn.pagepath
            // 清理每个子菜单的多余字段
            btn.sub_button.forEach(sub => {
              this.cleanMenuItemFields(sub)
              delete sub.sub_button
            })
          } else if (btn.sub_button && btn.sub_button.length === 0) {
            delete btn.sub_button
            // 清理一级菜单（无子菜单）的多余字段
            this.cleanMenuItemFields(btn)
          } else {
            this.cleanMenuItemFields(btn)
          }
        })
        const params = {
          menu: JSON.stringify(cleanMenu.button)
        }
        mrzzapi._z.wechatOA.saveMenu(params).then(res => {
          if (res.code === 200) {
            this.$message.success('菜单发布成功')
          } else {
            this.$message.error(res.msg || '菜单发布失败')
          }
        }).catch(() => {
          this.$message.error('菜单发布失败')
        }).finally(() => {
          this.savingMenu = false
        })
      }).catch(() => {})
    },

    selectMenu(idx) {
      if (this.activeMenuIdx === idx && this.activeSubIdx === -1) {
        // 点击已选中的一级菜单，取消选中
        this.activeMenuIdx = -1
        this.activeSubIdx = -1
      } else {
        this.activeMenuIdx = idx
        this.activeSubIdx = -1
      }
    },

    selectSub(menuIdx, subIdx) {
      this.activeMenuIdx = menuIdx
      this.activeSubIdx = subIdx
    },

    addMenu() {
      if (this.menuData.button.length >= 3) {
        this.$message.warning('最多只能创建3个一级菜单')
        return
      }
      this.menuData.button.push({
        type: 'click',
        name: '菜单',
        key: '',
        sub_button: []
      })
      this.activeMenuIdx = this.menuData.button.length - 1
      this.activeSubIdx = -1
    },

    addSubMenu(menuIdx) {
      const menu = this.menuData.button[menuIdx]
      if (!menu.sub_button) {
        this.$set(menu, 'sub_button', [])
      }
      if (menu.sub_button.length >= 5) {
        this.$message.warning('每个一级菜单最多5个子菜单')
        return
      }
      menu.sub_button.push({
        type: 'click',
        name: '子菜单',
        key: ''
      })
      this.activeMenuIdx = menuIdx
      this.activeSubIdx = menu.sub_button.length - 1
    },

    handleDelete() {
      const label = this.isSubMenu ? '子菜单' : '一级菜单'
      this.$confirm(`确定删除此${label}吗？`, '确认删除', {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        if (this.isSubMenu) {
          this.menuData.button[this.activeMenuIdx].sub_button.splice(this.activeSubIdx, 1)
          this.activeSubIdx = -1
        } else {
          this.menuData.button.splice(this.activeMenuIdx, 1)
          this.activeMenuIdx = -1
          this.activeSubIdx = -1
        }
      }).catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
@import "~@/styles/variables.scss";

.wechatoa-menu {
  padding: 0 14px 20px;

  .title {
    font-weight: 600;
    font-size: 18px;
    color: $slate-800;
    margin-bottom: 16px;
  }

  .toolbar {
    display: flex;
    align-items: center;
    margin-bottom: 16px;
    gap: 8px;
  }

  .editor-layout {
    display: flex;
    gap: 20px;
    align-items: flex-start;
  }

  // ---- 左侧手机预览 ----
  .preview-panel {
    flex-shrink: 0;
    width: 340px;
  }

  .phone-frame {
    width: 340px;
    background: $slate-200;
    border-radius: $radius-lg;
    overflow: hidden;
    box-shadow: $shadow-md;
  }

  .phone-screen {
    display: flex;
    flex-direction: column;
    height: 580px;
  }

  .phone-header {
    height: 48px;
    line-height: 48px;
    text-align: center;
    background: $slate-800;
    color: #fff;
    font-size: 15px;
    font-weight: 500;
  }

  .phone-body {
    flex: 1;
    background: $slate-200;
  }

  .phone-menubar {
    display: flex;
    background: $slate-50;
    border-top: 1px solid $slate-300;
    position: relative;
  }

  .menu-item-wrapper {
    flex: 1;
    position: relative;
  }

  .menu-item {
    height: 50px;
    line-height: 50px;
    text-align: center;
    font-size: 14px;
    color: $slate-800;
    cursor: pointer;
    border-right: 1px solid $slate-300;
    user-select: none;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    padding: 0 4px;
    transition: background-color var(--anim-duration-fast, 200ms) var(--anim-ease-out, ease),
                color var(--anim-duration-fast, 200ms) var(--anim-ease-out, ease);

    &:hover {
      background: $slate-100;
    }
  }

  .menu-item--active {
    background: #fff;
    color: $indigo-500;
    font-weight: 500;
    border-bottom: 2px solid $indigo-500;
  }

  .menu-item--add {
    color: $slate-500;
    border-right: none;

    &:hover {
      color: $indigo-500;
      background: $indigo-50;
    }

    i {
      font-size: 18px;
    }
  }

  // ---- 子菜单弹出 ----
  .submenu-popover {
    position: absolute;
    bottom: 100%;
    left: 0;
    right: 0;
    background: $slate-50;
    border: 1px solid $slate-300;
    border-bottom: none;
    box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.06);
  }

  .submenu-item {
    height: 44px;
    line-height: 44px;
    text-align: center;
    font-size: 13px;
    color: $slate-800;
    cursor: pointer;
    border-bottom: 1px solid $slate-200;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    padding: 0 8px;
    transition: background-color var(--anim-duration-fast, 200ms) var(--anim-ease-out, ease),
                color var(--anim-duration-fast, 200ms) var(--anim-ease-out, ease);

    &:hover {
      background: #fff;
    }
  }

  .submenu-item--active {
    background: #fff;
    color: $indigo-500;
    font-weight: 500;
  }

  .submenu-item--add {
    color: $slate-500;

    &:hover {
      color: $indigo-500;
      background: $indigo-50;
    }

    i {
      font-size: 16px;
    }
  }

  .submenu-slide-enter-active,
  .submenu-slide-leave-active {
    transition: opacity var(--anim-duration-fast, 200ms) var(--anim-ease-out, ease),
                transform var(--anim-duration-fast, 200ms) var(--anim-ease-out, ease);
  }
  .submenu-slide-enter,
  .submenu-slide-leave-to {
    opacity: 0;
    transform: translateY(8px);
  }

  // ---- 右侧编辑区 ----
  .edit-panel {
    flex: 1;
    min-width: 0;
  }

  .edit-card {
    animation: fadeIn var(--anim-duration-fast, 200ms) var(--anim-ease-out, ease);

    .edit-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 500;
    }

    .delete-btn {
      color: $color-danger;

      &:hover {
        color: #f47272;
      }
    }

    .form-tip {
      font-size: 12px;
      color: $slate-500;
      margin-top: 4px;
    }
  }

  .edit-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 300px;
    color: $slate-300;
    text-align: center;

    i {
      font-size: 64px;
      margin-bottom: 12px;
    }

    p {
      font-size: 14px;
      margin: 4px 0;
    }

    .edit-empty-tip {
      font-size: 12px;
      color: $slate-300;
    }
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
