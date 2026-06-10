欧诗漫珍粉造福社-后台前端

通过git 拉取代码后

## 环境要求
- Node.js >= 14.0.0 (推荐使用 v14, v16, v18 或 v20)
- npm >= 6.0.0

**注意:** 本项目已升级构建工具链，支持 Node.js v20 和 macOS arm64 架构

## 安装依赖

进入项目根目录文件夹，执行：
```bash
npm install
```

## 开发模式

完成构建后，执行以下命令在本地运行：
```bash
npm run dev
```

## 生产打包

如需打包生产环境版本：
```bash
npm run build:prod
```

打包后的文件夹为根目录的 `/dist`

## 部署
将/dist内的文件上传至服务器前端目录下即可，前端目录在飞书里面提供了：
- `/data/www/admin` - 正式环境后台前端文件目录
- `/data/www/admin-uat-dev` - 测试环境后台前端文件目录

## 技术栈

- Vue 2.6.10
- Element UI 2.12.0
- Webpack 4
- Sass (Dart Sass)
- Axios

## 更新日志

### 2025-12-30
- 升级构建工具链以支持 Node.js v20 和 macOS arm64
- 移除 node-sass，改用 sass (Dart Sass)
- 更新 sass-loader 至 10.2.0
- 替换已弃用的 `/deep/` 和 `>>>` 选择器为 `::v-deep`
- 添加 Node.js 17+ OpenSSL 兼容性支持

## Git 仓库

```bash
git remote set-url origin https://git.code.tencent.com/zhangzhiwei1038/osm-backend-admin.git
```