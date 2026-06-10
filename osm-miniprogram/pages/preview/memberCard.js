Page({
  data: {
    // 4张模拟会员卡，分别对应4个等级
    mockCards: [
      {
        name: '李小蚌',
        memberCode: 'OSM20260318001',
        levelName: '蚌壳',
        levelCode: 'shell',
        totalPoint: 320,
        totalSaleAmount: 500
      },
      {
        name: '王珍珠',
        memberCode: 'OSM20260318002',
        levelName: '珍珠',
        levelCode: 'pearl',
        totalPoint: 2860,
        totalSaleAmount: 3200
      },
      {
        name: '张小珠',
        memberCode: 'OSM20260318003',
        levelName: '金珍珠',
        levelCode: 'gold-pearl',
        totalPoint: 12680,
        totalSaleAmount: 8500
      },
      {
        name: '陈黑珠',
        memberCode: 'OSM20260318004',
        levelName: '黑珍珠',
        levelCode: 'black-pearl',
        totalPoint: 38900,
        totalSaleAmount: 25000
      }
    ],

    // 4个会员等级
    levels: [
      { key: 'shell', name: '蚌壳会员', nameEn: 'SHELL' },
      { key: 'pearl', name: '珍珠会员', nameEn: 'PEARL' },
      { key: 'gold-pearl', name: '金珍珠会员', nameEn: 'GOLD PEARL' },
      { key: 'black-pearl', name: '黑珍珠会员', nameEn: 'BLACK PEARL' }
    ]
  },

  onMemberLevelLoaded: function () {
    // 预览页无需处理
  }
})
