var moment = require("moment");
import subapi from "@/api/subapi";
/**
 * 从路由列表list中查找当前路由currentRouteMatched的所有子路由,两个参数都为空时都默认信尝试获取当前的
 * @param {Array} list 路由列表
 * @param {Array} currentRouter 当前路由
 */
export function findChidrenRouter(list, currentRouteMatched) {
  var routes = {
    children: list || window.vmapp.$store.getters.permission_routes
    // children: list || window.vmapp.$router.options.routes
  }
  var route = currentRouteMatched || window.vmapp.$route.matched
  for (var i = 0; i < route.length; i++) {
    routes = routes.children.find((e) => (e.name === route[i].name))
  }
  return routes.children
}

/**
 * 通过value查找对象的key
 * @param {Object} obj 原对象
 * @param {Object} value 原对象的value值,number/string
 * @param {Function} compare 比较方法
 */
export function findKey(obj, value, compare = (a, b) => a === b) {
  return Object.keys(obj).find(k => compare(obj[k], value))
}

export const formatDateTime = function (date) {
  if (!date) {
    return "";
  }
  return moment(date).format("YYYY-MM-DD HH:mm:ss");
}

/**
 * 获得相对当月AddMonthCount个月的起止日期
 * AddMonthCount为0 代表当月 为-1代表上一个月 为1代表下一个月 以此类推
 * ***/
export function getMonthStartAndEnd(AddMonthCount) {
  function getDateStr3(date) {
    var year = "";
    var month = "";
    var day = "";
    var now = date;
    year = "" + now.getFullYear();
    if ((now.getMonth() + 1) < 10) {
      month = "0" + (now.getMonth() + 1);
    } else {
      month = "" + (now.getMonth() + 1);
    }
    if ((now.getDate()) < 10) {
      day = "0" + (now.getDate());
    } else {
      day = "" + (now.getDate());
    }
    return year + "-" + month + "-" + day;
  }
  //起止日期数组
  var startStop = new Array();
  //获取当前时间
  var currentDate = new Date();
  var month = currentDate.getMonth() + AddMonthCount;
  if (month < 0) {
    var n = parseInt((-month) / 12);
    month += n * 12;
    currentDate.setFullYear(currentDate.getFullYear() - n);
  }
  currentDate = new Date(currentDate.setMonth(month));
  //获得当前月份0-11
  var currentMonth = currentDate.getMonth();
  //获得当前年份4位年
  var currentYear = currentDate.getFullYear();
  //获得上一个月的第一天
  var currentMonthFirstDay = new Date(currentYear, currentMonth, 1);
  //获得上一月的最后一天
  var currentMonthLastDay = new Date(currentYear, currentMonth + 1, 0);
  //添加至数组
  startStop.push(getDateStr3(currentMonthFirstDay));
  startStop.push(getDateStr3(currentMonthLastDay));
  //返回
  return startStop;
}

/***参数都是以周一为基准的***/
//上周的开始时间
// console.log(getTime(7));
//上周的结束时间
// console.log(getTime(1));
//本周的开始时间
// console.log(getTime(0));
//本周的结束时间
// console.log(getTime(-6));
//下周的开始时间
// console.log(getTime(-7));
//下周结束时间
// console.log(getTime(-13));
export function getWeek(n) {
  let now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth() + 1;
  let day = now.getDay(); //返回星期几的某一天;
  n = day == 0 ? n + 6 : n + (day - 1)
  now.setDate(now.getDate() - n);
  let date = now.getDate();
  let s = year + "-" + (month < 10 ? ('0' + month) : month) + "-" + (date < 10 ? ('0' + date) : date);
  return s;
}

export function getMon(date) {
  let nowTemp = new Date(date); //当前时间
  let oneDayLong = 24 * 60 * 60 * 1000; //一天的毫秒数
  let c_time = nowTemp.getTime(); //当前时间的毫秒时间
  let c_day = nowTemp.getDay() || 7; //当前时间的星期几
  let m_time = c_time - (c_day - 1) * oneDayLong; //当前周一的毫秒时间
  let monday = new Date(m_time); //设置周一时间对象
  let m_year = monday.getFullYear();
  let m_month = monday.getMonth() + 1;
  m_month = m_month < 10 ? "0" + m_month : m_month;
  let m_date = monday.getDate();
  m_date = m_date < 10 ? "0" + m_date : m_date;
  return m_year + "-" + m_month + "-" + m_date;
}


/**
 * @param {string} url
 * @returns {Object}
 */
 export function getQueryObject(url) {
  url = url == null ? window.location.href : url
  const search = url.substring(url.lastIndexOf('?') + 1)
  const obj = {}
  const reg = /([^?&=]+)=([^?&=]*)/g
  search.replace(reg, (rs, $1, $2) => {
    const name = decodeURIComponent($1)
    let val = decodeURIComponent($2)
    val = String(val)
    obj[name] = val
    return rs
  })
  return obj
}


// 表单重置
export function resetForm(refName) {
	if (this.$refs[refName]) {
		this.$refs[refName].resetFields();
	}
}

/* 跳转 */
export const openPage = (vm, name, params, query, argu, meta) => {
  let cfg = {};
  cfg.name = name;
  if (query) {
    cfg.query = query;
  }
  if (params) {
    cfg.params = params;
  }
  vm.$router.push(cfg);
}

export function isJsonObj(str) {
  try {
    if (typeof JSON.parse(str) == "object") {
      return true;
    }
  } catch (e) {}
  return false;
}
export function parsingTime(time) {
  return Number(time) >= 10 ? `${time}:00` : `0${time}:00`;
}

/**
 * 构造树型结构数据
 * @param {*} data 数据源
 * @param {*} id id字段 默认 'id'
 * @param {*} parentId 父节点字段 默认 'parentId'
 * @param {*} children 孩子节点字段 默认 'children'
 */
export function handleTree(data, id, parentId, children) {
  let config = {
    id: id || 'id',
    parentId: parentId || 'parentId',
    childrenList: children || 'children'
  };
  var childrenListMap = {};
  var nodeIds = {};
  var tree = [];
  for (let d of data) {
    let parentId = d[config.parentId];
    if (childrenListMap[parentId] == null) {
      childrenListMap[parentId] = [];
    }
    nodeIds[d[config.id]] = d;
    childrenListMap[parentId].push(d);
  }
  for (let d of data) {
    let parentId = d[config.parentId];
    if (nodeIds[parentId] == null) {
      tree.push(d);
    }
  }
  for (let t of tree) {
    adaptToChildrenList(t);
  }

  function adaptToChildrenList(o) {
    if (childrenListMap[o[config.id]] !== null) {
      o[config.childrenList] = childrenListMap[o[config.id]];
    }
    if (o[config.childrenList]) {
      for (let c of o[config.childrenList]) {
        adaptToChildrenList(c);
      }
    }
  }
  return tree;
}

// 复制
export function copyUsername(str) {
  //创建一个 Input标签
  let oInput = document.createElement("input");
  oInput.value = str;
  document.body.appendChild(oInput);
  oInput.select(); // 选择对象;
  // 执行浏览器复制命令
  document.execCommand("Copy");
  this.$message({
    message: "复制成功",
    type: "success",
  });
  ///复制成功后再将构造的标签 移除
  oInput.remove();
}


//过滤导出form
export function filterForm(val) {
  let del = ["currpage", "pagesize"];
  for (let key in val) {
    if (del.includes(key) || !val[key]) {
      delete val[key];
    }
  }
  return val;
}

//手动核销接口
export function setAward(vm, obj, fn) {
  vm.$prompt('请输入导购手机号', "提示", {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /^[1]\d{10}$/,
    inputErrorMessage: '手机号不正确'
  }).then(({
    value
  }) => {
    subapi._w.integralManage.setGiftsByWriteOff({
      guidePhone: value,
      ...obj
    }).then((res) => {
      if (res.err === 0) {
        vm.$message.success(res.msg);
        fn();
      } else {
        vm.$message.error(res.msg);
      }
    });
  }).catch(() => {});
}


//导出数据
// vm--this obj--传入参数 excelName--表格名
export function exportData(vm, menuApi, exportApi, obj, excelName) {
  vm.$confirm("确定导出该记录?", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    })
    .then(() => {
      subapi._w[menuApi][exportApi](obj).then((res) => {
        const link = document.createElement("a");
        let blob = new Blob([res], {
          type: "application/vnd.ms-excel",
        });
        link.style.display = "none";
        link.href = URL.createObjectURL(blob);
        link.download = `${excelName}.xls`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    })
}

// 导出数据 (PHP/Mrzz 后端版本)
// apiMethod--mrzzapi 上的方法引用, obj--传入参数, excelName--表格名
export function mrzzExportData(vm, apiMethod, obj, excelName) {
  vm.$confirm('确定导出该记录?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    apiMethod(obj).then((res) => {
      const link = document.createElement('a')
      const blob = new Blob([res], {
        type: 'application/vnd.ms-excel'
      })
      link.style.display = 'none'
      link.href = URL.createObjectURL(blob)
      link.download = `${excelName}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    })
  })
}

//localstorage 设置过期时间
export function setStorageExpire(key, value, expire) {
  const obj = {
    data: value,
    time: Date.now(),
    expire: 1000 * 60 * 60 * 24 * expire // 单位是天
  }
  localStorage.setItem(key, JSON.stringify(obj))
}

export function getStorageExpire(key) {
  const val = localStorage.getItem(key);
  if (val != null) {
    const storageInfo = JSON.parse(val);
    const timeSpan = Date.now() - storageInfo.time;

    if (timeSpan > storageInfo.expire) { // 如果超时失效时间 移除缓存
      localStorage.removeItem(key)
      return null
    } else { // 不失效取出值
      return storageInfo.data
    }
  }
  return null
}
