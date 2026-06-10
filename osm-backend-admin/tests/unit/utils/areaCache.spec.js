/**
 * ISSUE-155 · areaCache 单元测试
 */

// mock mrzzapi（按 jest.config moduleNameMapper '@/*' → src/*）
jest.mock('@/api/mrzzapi', () => ({
  __esModule: true,
  default: {
    apiArea: {
      getTree: jest.fn()
    }
  }
}))

import mrzzapi from '@/api/mrzzapi'
import {
  fetchAreaTree,
  codeToTextAsync,
  textToCodeAsync,
  _resetForTesting
} from '@/utils/areaCache'

const apiArea = mrzzapi.apiArea

describe('areaCache', () => {
  beforeEach(() => {
    _resetForTesting()
    if (typeof localStorage !== 'undefined') localStorage.clear()
    jest.clearAllMocks()
    process.env.VUE_APP_AREA_API_ENABLED = 'true'
  })

  test('首次拉取 200 OK → 解析树', async () => {
    apiArea.getTree.mockResolvedValue({
      status: 200,
      etag: '"v1"',
      data: {
        code: 1,
        msg: 'ok',
        data: {
          version: 'area_v2',
          tree: [
            { code: '110000', name: '北京市', level: 1, pinyin: 'beijing', shortCode: 'bj', children: [] }
          ]
        }
      }
    })
    const tree = await fetchAreaTree()
    expect(Array.isArray(tree)).toBe(true)
    expect(tree.length).toBe(1)
    expect(tree[0].label).toBe('北京市')
    expect(tree[0].value).toBe('110000')
  })

  test('codeToTextAsync 命中 / 未命中', async () => {
    apiArea.getTree.mockResolvedValue({
      status: 200,
      etag: '"v1"',
      data: { code: 1, msg: 'ok', data: { version: 'area_v2', tree: [{ code: '110000', name: '北京市', level: 1, children: [] }] } }
    })
    await fetchAreaTree()
    expect(codeToTextAsync('110000')).toBe('北京市')
    expect(codeToTextAsync('999999')).toBe('')
  })

  test('feature flag off → 走静态 fallback 不调 API', async () => {
    process.env.VUE_APP_AREA_API_ENABLED = 'false'
    const tree = await fetchAreaTree()
    expect(Array.isArray(tree)).toBe(true)
    expect(tree.length).toBeGreaterThan(0)
    expect(apiArea.getTree).not.toHaveBeenCalled()
  })

  test('接口失败 → 走静态 fallback', async () => {
    apiArea.getTree.mockRejectedValue(new Error('network fail'))
    const tree = await fetchAreaTree()
    expect(Array.isArray(tree)).toBe(true)
    expect(tree.length).toBeGreaterThan(0)
  })

  test('港澳台 textToCodeAsync 仅一级返单元素', async () => {
    apiArea.getTree.mockResolvedValue({
      status: 200,
      etag: '"v1"',
      data: { code: 1, msg: 'ok', data: { version: 'area_v2', tree: [{ code: '710000', name: '台湾省', level: 1, children: [] }] } }
    })
    await fetchAreaTree()
    const codes = textToCodeAsync('台湾省', '', '')
    expect(codes).toEqual(['710000'])
  })

  test('textToCodeAsync 完全未命中 返 []', async () => {
    apiArea.getTree.mockResolvedValue({
      status: 200,
      etag: '"v1"',
      data: { code: 1, msg: 'ok', data: { version: 'area_v2', tree: [{ code: '110000', name: '北京市', level: 1, children: [] }] } }
    })
    await fetchAreaTree()
    expect(textToCodeAsync('火星省', '红区', '某某街')).toEqual([])
  })
})
