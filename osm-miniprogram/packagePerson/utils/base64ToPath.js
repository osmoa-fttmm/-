// utils/base64ToPath.js
const fs = wx.getFileSystemManager();
// 注意：需要先安装 js-base64
// npm install js-base64
// 并在小程序开发者工具中点击 “工具” -> “构建 npm”
const { Base64 } = require('js-base64');

/**
 * 将 base64 图片转为本地临时文件路径
 * @param {string} base64Data - base64 数据（可带 data:image/...;base64, 头部）
 * @returns {Promise<string>} 返回本地临时文件路径
 */
function base64ToPath(base64Data) {
  return new Promise((resolve, reject) => {
    // 去除 data URL 头部（如：data:image/png;base64,）
    const base64 = base64Data.replace(/^data:image\/\w+;base64,/, '');
    
    // 生成临时路径
    const fileName = `${wx.env.USER_DATA_PATH}/image_${Date.now()}.png`;
    
    try {
      // 将 base64 解码为 ArrayBuffer
      const buffer = Base64.toUint8Array(base64).buffer;
      
      // 写入文件
      fs.writeFile({
        filePath: fileName,
        data: buffer,
        encoding: 'binary',
        success: () => {
          resolve(fileName); // 成功返回路径
        },
        fail: (err) => {
          console.error('写入文件失败:', err);
          reject(err);
        }
      });
    } catch (error) {
      console.error('转换失败:', error);
      reject(error);
    }
  });
}

module.exports = { base64ToPath };