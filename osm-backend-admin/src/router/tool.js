/**
 * @param {Array} parents 父级数组
 * @param {String} path 路由路径
 * @param {String} title 标题
 * @param {Boolean} hidden
 */
export function makeSubPage(path, title, hidden, meta, paramsstr) {
  if (!meta) meta = { }
  meta.title = title
  if (hidden) {
    if(!meta.activeMenu){
      meta.activeMenu = `/${path.substr(0, path.lastIndexOf('/'))}/index`
    }
  } else {
    meta.breadcrumb = false
  }
  var allpath = path.indexOf('/') == 0 ? path : '/' + path;
  if (paramsstr) {
    allpath += paramsstr
  }
  // meta.noCache = true
  // return {
  //   path: allpath,
  //   component: (resolve) => require([`_v/${path}`],resolve),
  //   name: path.replace(new RegExp('/', 'g'), '_'),
  //   meta: meta,
  //   hidden: hidden
  // }
  return {
    path: allpath,
    component: (resolve) => require([`_v/${path}`], resolve),
    name: path.replace(new RegExp('/', 'g'), '_'),
    meta: meta,
    hidden: hidden
  }
}
