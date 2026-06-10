/**
 * ISSUE-155 · 省市区数据缓存模块
 *
 * 协议：localStorage etag + If-None-Match → 304 命中直接返本地树 / 200 写入新版本
 * Fallback: feature flag VUE_APP_AREA_API_ENABLED='false' 或接口失败时降级 element-china-area-data v5.0.2
 *
 * 数据形态：mrzzapi.apiArea.getTree() 返回
 *   { status: 200|304, data: { code, msg, data: { version, tree: [...] } }, etag }
 * 对接 fastadmin api 模块的 success() 包装：res.data.data 才是 { version, tree } 业务体
 */
import mrzzapi from '@/api/mrzzapi'

// 模块级单例
let _tree = null
let _flat = null              // { code → node }
let _byNameTree = null        // { provinceName: { cityName: { areaName: code } } }
// 直辖市拍平后 province.name == city.name，DFS 同名匹配会撞 province code
// 改用 parent-scoped 直查索引（refs 直辖市 cascader 反查 bug 2026-05-20）
let _provinceCodeByName = null   // { provinceName: code }
let _cityCodeByParent = null     // { provinceName: { cityName: code } }
let _readyPromise = null
let _currentVersion = ''

const STORAGE_KEY_TREE = 'osm_area_tree_v2'
const STORAGE_KEY_VERSION = 'osm_area_version_v2'

/**
 * 拉取省市区树（含 ETag 缓存协议 + fallback）
 * @returns {Promise<Array>} cascader options 树
 */
export function fetchAreaTree() {
  if (_readyPromise) return _readyPromise
  _readyPromise = _doFetch().catch((e) => {
    // 永不让外层挂死，最终走静态 fallback
    console.error('[areaCache] _doFetch unrecoverable, fallback to static', e)
    return _loadStaticFallback()
  })
  return _readyPromise
}

async function _doFetch() {
  // feature flag 关闭 → 直接走 fallback
  if (process.env.VUE_APP_AREA_API_ENABLED === 'false') {
    console.warn('[areaCache] VUE_APP_AREA_API_ENABLED=false, using static fallback')
    return _loadStaticFallback()
  }

  try {
    const lastEtag = localStorage.getItem(STORAGE_KEY_VERSION)
    const res = await mrzzapi.apiArea.getTree(lastEtag)

    // 304 命中：用本地缓存
    if (res && res.status === 304) {
      const cached = _loadFromLocalStorage()
      if (cached && cached.tree) {
        _persistAndIndex(cached)
        _currentVersion = cached.version || lastEtag || ''
        return _tree
      }
      // 304 但本地无缓存（理论不应发生）→ 重拉
      console.warn('[areaCache] 304 hit but no local cache, retry without etag')
      const retry = await mrzzapi.apiArea.getTree(null)
      const retryBody = _extractBody(retry)
      if (retryBody) {
        _persistAndIndex(retryBody)
        _currentVersion = retryBody.version || ''
        _saveToLocalStorage(retryBody, retry.etag || retryBody.version || '')
        return _tree
      }
      return _loadStaticFallback()
    }

    // 200 命中
    const body = _extractBody(res)
    if (!body || !body.tree) {
      console.warn('[areaCache] response missing tree body, fallback to static', res)
      return _loadStaticFallback()
    }
    _persistAndIndex(body)
    _currentVersion = body.version || ''
    _saveToLocalStorage(body, (res && res.etag) || body.version || '')
    return _tree
  } catch (e) {
    console.error('[areaCache] api failed, fallback to static', e)
    return _loadStaticFallback()
  }
}

/**
 * 从原生 axios 响应中抽取业务体
 * fastadmin api 模块返回包装 { code, msg, data: { version, tree } }
 * 也兼容直接返回 { version, tree } 的可能
 */
function _extractBody(res) {
  if (!res || !res.data) return null
  const root = res.data
  if (root.data && (root.data.tree || root.data.version)) {
    return root.data
  }
  if (root.tree || root.version) {
    return root
  }
  return null
}

function _persistAndIndex(body) {
  // body: { version, tree: [...] }
  _tree = (body.tree || []).map(_buildCascaderOption)
  _flat = {}
  _byNameTree = {}
  _provinceCodeByName = {}
  _cityCodeByParent = {}
  ;(body.tree || []).forEach((n) => _indexNode(n, null, null))
}

function _buildCascaderOption(node) {
  const opt = {
    value: node.code,
    label: node.name,
    code: node.code,
    name: node.name,
    level: node.level,
    pinyin: node.pinyin || '',
    shortCode: node.shortCode || node.short_code || ''
  }
  if (node.children && node.children.length > 0) {
    opt.children = node.children.map(_buildCascaderOption)
  }
  return opt
}

function _indexNode(node, provinceName, cityName) {
  _flat[node.code] = node
  if (node.level === 1) {
    _byNameTree[node.name] = _byNameTree[node.name] || {}
    _provinceCodeByName[node.name] = node.code
    ;(node.children || []).forEach((c) => _indexNode(c, node.name, null))
  } else if (node.level === 2) {
    _byNameTree[provinceName] = _byNameTree[provinceName] || {}
    _byNameTree[provinceName][node.name] = _byNameTree[provinceName][node.name] || {}
    _cityCodeByParent[provinceName] = _cityCodeByParent[provinceName] || {}
    _cityCodeByParent[provinceName][node.name] = node.code
    ;(node.children || []).forEach((c) => _indexNode(c, provinceName, node.name))
  } else if (node.level === 3) {
    _byNameTree[provinceName] = _byNameTree[provinceName] || {}
    _byNameTree[provinceName][cityName] = _byNameTree[provinceName][cityName] || {}
    _byNameTree[provinceName][cityName][node.name] = node.code
  }
}

function _saveToLocalStorage(body, etag) {
  try {
    localStorage.setItem(STORAGE_KEY_TREE, JSON.stringify(body))
    if (etag) localStorage.setItem(STORAGE_KEY_VERSION, etag)
  } catch (e) {
    // QuotaExceededError → 仅内存缓存（不持久化），不报错
    console.warn('[areaCache] localStorage quota exceeded, memory-only', e)
  }
}

function _loadFromLocalStorage() {
  try {
    const json = localStorage.getItem(STORAGE_KEY_TREE)
    if (!json) return null
    return JSON.parse(json)
  } catch (e) {
    return null
  }
}

function _loadStaticFallback() {
  // 动态 require 减少首屏 bundle（webpack 会按需打包）
  const ecad = require('element-china-area-data')
  const regionData = ecad.regionData || []
  const body = {
    version: 'static_fallback',
    tree: regionData.map((p) => ({
      code: p.value,
      name: p.label,
      level: 1,
      pinyin: '',
      shortCode: '',
      children: (p.children || []).map((c) => ({
        code: c.value,
        name: c.label,
        level: 2,
        pinyin: '',
        shortCode: '',
        children: (c.children || []).map((a) => ({
          code: a.value,
          name: a.label,
          level: 3,
          pinyin: '',
          shortCode: '',
          children: []
        }))
      }))
    }))
  }
  _persistAndIndex(body)
  _currentVersion = body.version
  return _tree
}

/**
 * code → text（仅查内存树 · 同步函数 · 命名沿用 spec 异步语义兼容性）
 * @param {string} code
 * @returns {string}
 */
export function codeToTextAsync(code) {
  if (!_flat) return ''
  const node = _flat[code]
  return node ? node.name : ''
}

/**
 * (province, city, area) name 三参 → [code1, code2, code3] · 未命中返 []
 * 港澳台兼容：city/area 空时返单元素或双元素
 * @param {string} province
 * @param {string} city
 * @param {string} area
 * @returns {Array<string>}
 */
export function textToCodeAsync(province, city, area) {
  if (!_byNameTree || !province) return []
  const provinceMap = _byNameTree[province]
  if (!provinceMap) return []

  const result = []
  // 一级：省（直查 parent-scoped 索引，避免 DFS 同名误命中）
  const provinceCode = _provinceCodeByName[province]
  if (provinceCode) result.push(provinceCode)

  // 港澳台或省级：无 city/area 即返单元素
  if (!city && !area) return result

  // 二级：市（按 province 父域定位，直辖市 province.name == city.name 也能正确命中）
  const cityMap = provinceMap[city]
  if (!cityMap) return []
  const cityCode = _cityCodeByParent[province] && _cityCodeByParent[province][city]
  if (cityCode) result.push(cityCode)

  // 三级：区
  if (!area) return result
  const areaCode = cityMap[area]
  if (areaCode) result.push(areaCode)

  return result
}

function _findCodeByName(nodes, name, parentName) {
  for (const n of nodes || []) {
    if (n.name === name && (!parentName || _hasParent(_tree, n.code, parentName))) {
      return n.code
    }
    if (n.children) {
      const found = _findCodeByName(n.children, name, parentName)
      if (found) return found
    }
  }
  return ''
}

// 简化：第一次调用 _findCodeByName 时不卡 parent，避免重名歧义留待后续扩展
function _hasParent() {
  return true
}

/**
 * 当前缓存版本（debug 用）
 */
export function getCurrentVersion() {
  return _currentVersion
}

/**
 * 测试用：重置模块状态
 */
export function _resetForTesting() {
  _tree = null
  _flat = null
  _byNameTree = null
  _provinceCodeByName = null
  _cityCodeByParent = null
  _readyPromise = null
  _currentVersion = ''
}
