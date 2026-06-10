import subapiCM from './subapiCommon';

let subapi = {};
let isTest = false;

subapi.oss = {
  policy: function () {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        resolve({
          "accessid": "LTAI5tFy1Xe7vK7cSkdKeoaG",
          "policy": "eyJleHBpcmF0aW9uIjoiMjAyMS0wMy0yN1QxMTo1NTo0OC43MjZaIiwiY29uZGl0aW9ucyI6W1siY29udGVudC1sZW5ndGgtcmFuZ2UiLDAsMTA0ODU3NjAwMF0sWyJzdGFydHMtd2l0aCIsIiRrZXkiLCJ1cGxvYWRmaWxlcy8iXV19",
          "signature": "5zDTLucPL6aLze8RwwJy+ILDF7Q=",
          "dir": "uploadfiles/",
          "host": "http://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com",
          "expire": "1616846148",
          "callback": "eyJjYWxsYmFja1VybCI6Imh0dHA6Ly9zdXJ0by5jbiIsImNhbGxiYWNrQm9keSI6ImZpbGVuYW1lPSR7b2JqZWN0fSZzaXplPSR7c2l6ZX0mbWltZVR5cGU9JHttaW1lVHlwZX0maGVpZ2h0PSR7aW1hZ2VJbmZvLmhlaWdodH0md2lkdGg9JHtpbWFnZUluZm8ud2lkdGh9IiwiY2FsbGJhY2tCb2R5VHlwZSI6ImFwcGxpY2F0aW9uL3gtd3d3LWZvcm0tdXJsZW5jb2RlZCJ9"
        });
      } else {
        subapiCM.getAjax("get", "oss/policy").then(resolve, reject);
      }
    })
  }
}

export default subapi;
