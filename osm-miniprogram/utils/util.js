let _isIos = null;
const _getIsIos = function () {
  if (_isIos === null) {
    _isIos = wx.getSystemInfoSync().platform === 'ios';
  }
  return _isIos;
}

const formatTime = function (date) {
  let dt = "";
  if (typeof date == 'string' && date.indexOf('.') > -1){
    dt = date.substring(0, date.indexOf('.'));
  } else {
    dt = date;
  }
  let newDt = new Date(dt);
  let year, month, day, hour, minute, second;
  if (_getIsIos()) {
    year = newDt.getUTCFullYear();
    month = newDt.getUTCMonth() + 1;
    day = newDt.getUTCDate();
    hour = newDt.getUTCHours();
    minute = newDt.getUTCMinutes();
    second = newDt.getUTCSeconds();
  } else {
    year = newDt.getFullYear();
    month = newDt.getMonth() + 1;
    day = newDt.getDate();
    hour = newDt.getHours();
    minute = newDt.getMinutes();
    second = newDt.getSeconds();
  }
  return [year, month, day].map(formatNumber).join('-') + ' ' + [hour, minute, second].map(formatNumber).join(':')
}

const formatNumber = n => {
  n = n.toString()
  return n[1] ? n : '0' + n
}

var vform = {};
vform.isMobile = function (s) { return (/^[1]\d{10}$/).test(s); };
vform.isEmail = function (s) { return (/^[-_A-Za-z0-9\.]+@([-_A-Za-z0-9]+\.)+[A-Za-z0-9]{2,4}$/).test(s); };
vform.isPhone = function (s) { return (/^((\d{7,8})|(\d{4}|\d{3})-(\d{7,8})|(\d{4}|\d{3})-(\d{7,8})-(\d{4}|\d{3}|\d{2}|\d{1})|(\d{7,8})-(\d{4}|\d{3}|\d{2}|\d{1}))$/).test(s) || (/^[0][1-9]{2,3}-[0-9]{5,10}$/).test(s) };
/*是否为空格*/
vform.isNull = function (s) { if (s == "") { return true; }; return (/^[ ]+$/).test(s); };
vform.isIP = function (s) {
  if (isNull(s)) { return false; };
  var re = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/g;
  if (re.test(s)) {
    if (RegExp.$1 < 256 && RegExp.$2 < 256 && RegExp.$3 < 256 && RegExp.$4 < 256) { return true; }
  };
  return false;
};
/*是否为整个数字*/
vform.isInteger = function (s) { return (/^[-]{0,1}[0-9]{1,}$/).test(s); };
/*是否只由数字，字母，下划线组成*/
vform.isNumberOr_Letter = function (s) { return (/^[0-9a-zA-Z\_]+$/).test(s); };
/*是否为url格式*/
vform.isUrl = function (s) { return (/^http|https|ftp:\/\/[A-Za-z0-9\-]+\.[A-Za-z0-9\-]+[\/=\?%\-&_~`@[\]\':+!]*([^<>\"\"])*$/).test(str); };

var gstring = {};
gstring.trim = function (s) { return s.replace(/(^\s*)|(\s*$)/g, ""); };
/*字符串长度，全角按两个字符算*/
gstring.strLen = function (s) { return s.replace(/[^\x00-\xff]/g, "aa").length; };
/*将特殊字符替换为空格，特殊字符：将换页符/制表符/回车符/换行符。*/
gstring.replaceToSpace = function (s) { return s.replace(/[\f\n\r\t]/g, " "); };
/*将n格式化为带逗号的字符串，eg.formatNumToStr(1234567) -> 1,234,567*/
gstring.formatNumToStr = function (n, len, sign) {
  var str = String(n);
  if (!len) { len = 3; };
  if (!sign) { sign = ","; };
  var r = str.length % len;
  var arr = new Array();
  for (var i = 0; i < len - r && r > 0; i++) {
    str = "0" + str;
  };
  arr.push(Number(str.substr(0, len)));
  for (var j = 1; j < str.length / len; j++) {
    arr.push(str.substr(j * len, len));
  };
  return (arr.join(sign));
};
/*将n格式化为时间格式00:00，仅限两段eg.formatNumToStr(80) -> 01:20*/
gstring.formatNumToTime = function (n) {
  n = parseInt(n);
  var m = Math.floor(n / 60);
  var s = n % 60;
  return [m > 9 ? m : "0" + m, s > 9 ? s : "0" + s].join(":");
};
/*将n格式化为指定位数的字符串，不足位数补0。eg.formatNumToLen(12,4) -> 0012*/
gstring.formatNumToLen = function (n, len) {
  if (!len) { len = 3; };
  var str = String(n);
  var tlen = len - str.length;
  for (var i = 0; i < tlen; i++) { str = "0" + str; };
  return str;
};
gstring.strReplaceObj = function (templete, obj, regExp) {
  if (!regExp) { regExp = /%([a-zA-Z0-9_]+)%/g };
  var re = new RegExp(regExp);
  return templete.replace(re, function (m1, m2) { return obj[m2]; });
};
/*将字符串（类似：a=1&b=2&c=3）转换为对象*/
gstring.makeVarsObj = function (url) {
  var str = url;
  var theRequest = new Object();
  if (url.indexOf("?") != -1) {
    str = url.substr(url.indexOf("?") + 1);//获取url中"#"符后的字串
  };
  if (url.indexOf("#") > -1) {
    str = str.substr(0, str.lastIndexOf("#"));
  };
  if (str.indexOf("&") != -1) {
    let strs = str.split("&");
    for (var i = 0; i < strs.length; i++) {
      theRequest[strs[i].split("=")[0]] = decodeURIComponent(strs[i].split("=")[1]);
    }
  } else {
    var key = str.substring(0, str.indexOf("="));
    var value = str.substr(str.indexOf("=") + 1);
    theRequest[key] = decodeURI(value);
  };
  return theRequest;
};
gstring.objToString = function (obj) {
  var arr =[];
  for(let key in obj ){
    arr.push(key + '=' + obj[key])
  };
  let str = arr.join('&');
  return str;
}

var garray = {};
/*数组顺序找法，从arr数组中查找数据key，返回数组下标。*/
garray.orderSearch = function (arr, key) {
  var n; arr.forEach(callback);
  function callback(element, i, arr) { if (element == key) { n = i + 1; return; } };
  return ((n > 0) ? n - 1 : -1);
};
/*数组二分查找法，从arr数组中查找数据key，返回数组下标。*/
garray.binarySearch = function (arr, key) {
  var low = 0, mid, high = arr.length - 1;
  while (low <= high) {
    mid = low + (high - low) / 2;
    if (arr[mid] < key) { low = mid + 1; } else if (arr[mid] > key) { high = mid - 1; } else { return mid; };
  };
  return -1;
};
/*数组随机排序算法，生成新数组*/
garray.arrayRandSort = function (arr) {
  var tarr = arr.slice();
  var temp, indexA, indexB, i = tarr.length;
  while (i) {
    indexA = i - 1;
    indexB = Math.floor(Math.random() * i);
    i--;
    if (indexA == indexB) { continue; }
    temp = tarr[indexA];
    tarr[indexA] = tarr[indexB];
    tarr[indexB] = temp;
  };
  return tarr;
};
/*删除数组重复元素，改变原始数组。*/
garray.delRepeat = function (arr) {
  for (var i = 0; i < arr.length - 1; i++) { for (var j = i + 1; j < arr.length; j++) { if (JSON.stringify(arr[i]) == JSON.stringify(arr[j])) { arr.splice(j, 1); i = 0; }; }; } return arr;
};
/*两个数组绝对比较是否相同,返回true/false*/
garray.compare = function (arr1, arr2) {
  if (arr1.length != arr2.length) return false;
  for (var i = 0; i < arr1.length; i++) {
    if (arr1[i] != arr2[i]) return false;
  };
  return true;
};
/*查看数组中最大的数*/
garray.searchMax = function (arr) {
  var low = 0, tnum = 0, getNum;
  while (low < arr.length) {
    getNum = Number(arr[low]);
    if (getNum * 0 == 0) { if (getNum > tnum) tnum = getNum; };
    low++;
  };
  return tnum;
};
/*查看数组中最小的数*/
garray.searchMin = function (arr) {
  var low = 0, tnum = 0, getNum;
  while (low < arr.length) {
    getNum = Number(arr[low]);
    if (getNum * 0 == 0) { if (getNum < tnum) tnum = getNum; }
    low++;
  };
  return tnum;
};
/*删除数组中指定索引的元素并返回一个新数组(n:0~n-1)*/
garray.delByIndex = function (n) { if (n < 0) { return this; } else { return this.slice(0, n).concat(this.slice(n + 1, this.length)); } };

var alert = function (info) {
  wx.showModal({
    content: info.toString(),
  })
}


// 随机 uuid 生成
function uuid(len, radix) {
  var chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('');
  var uuid = [], i;
  radix = radix || chars.length;

  if (len) {
    // Compact form
    for (i = 0; i < len; i++) uuid[i] = chars[0 | Math.random() * radix];
  } else {
    // rfc4122, version 4 form
    var r;

    // rfc4122 requires these characters
    uuid[8] = uuid[13] = uuid[18] = uuid[23] = '-';
    uuid[14] = '4';

    // Fill in random data. At i==19 set the high bits of clock sequence as per rfc4122, sec. 4.1.5
    for (i = 0; i < 36; i++) {
      if (!uuid[i]) {
        r = 0 | Math.random() * 16  
        uuid[i] = chars[(i == 19) ? (r & 0x3) | 0x8 : r];
      }
    }
  }

  return uuid.join('');
}

module.exports = {
  formatTime: formatTime,
  vform: vform,
  gstring: gstring,
  garray: garray,
  uuid: uuid,
  alert: alert
}
