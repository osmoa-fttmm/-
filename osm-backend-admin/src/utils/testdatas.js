

const classList = [
  { id: 1, name: '袋鼠班', value: 1, total: 12, num: 11, img:'http://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg', slogan:'孩子是祖国的花朵'},
  { id: 2, name: '企鹅班', value: 2, total: 13, num: 12, img:'http://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg', slogan:'孩子是祖国的花朵'},
  { id: 3, name: '兔兔班', value: 3, total: 12, num: 10, img:'http://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg', slogan:'孩子是祖国的花朵'},
  { id: 4, name: '海豚班', value: 4, total: 11, num: 10, img:'http://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg', slogan:'孩子是祖国的花朵'},
  { id: 5, name: '大象班', value: 5, total: 13, num: 12, img:'http://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg', slogan:'孩子是祖国的花朵'},
]
const teacherList=[
  { id: 1, value:1, name: '王静', jobType: 1, age: 28, gender:2, phone: '1536289****', idNumber:'43252219****', address:'上海****', healthDays: 198, headimg: 'http://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg' },
  { id: 2, value:2, name: '赵乐群', jobType: 1, age: 32, gender: 2, phone: '1388733****', idNumber:'57845689****', address:'上海****', healthDays: 203, headimg: 'http://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg' },
  { id: 3, value:3, name: '周冬英', jobType: 1, age: 30, gender: 2, phone: '1366899****', idNumber:'42589547****', address:'上海****', healthDays: 270, headimg: 'http://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg' },
  { id: 4, value:4, name: '陈茵', jobType: 1, age: 27, gender: 2, phone: '1583738****', idNumber:'856748744****', address:'上海****', healthDays: 95, headimg: 'http://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg' },
  { id: 5, value:5, name: '邹美华', jobType: 1, age: 31, gender: 2, phone: '1537398****', idNumber:'89475135****', address:'上海****', healthDays: 100, headimg: 'http://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg' },
  { id: 6, value:6, name: '周小静', jobType: 2, age: 35, gender: 2, phone: '1381770****', idNumber:'41247847****', address:'上海****', healthDays: 150, headimg: 'http://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg' },
  { id: 7, value:7, name: '王敏', jobType: 2, age: 33, gender: 2, phone: '1892720****', idNumber:'31254784****', address:'上海****', healthDays: 142, headimg: 'http://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg' },
  { id: 8, value:8, name: '章心美', jobType: 2, age: 28, gender: 2, phone: '1365731****', idNumber:'81234578****', address:'上海****', healthDays: 302, headimg: 'http://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg' },
  { id: 9, value:9, name: '刘丽华', jobType: 2, age: 36, gender: 2, phone: '1336386****', idNumber:'41325874****', address:'上海****', healthDays: 87, headimg: 'http://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg' },
  { id: 10, value:10, name: '张桂花', jobType: 2, age: 33, gender: 2, phone: '1318630****', idNumber:'32598748****', address:'上海****', healthDays: 75, headimg: 'http://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg' },
]
const parentList=[
  { id: 1, name: '张雨燕', phone: '1518830****', job: '医生', wx: 'zyy981****' },
  { id: 2, name: '李慧', phone: '1383677****', job: '人力资源', wx: '153883****' },
  { id: 3, name: '赵振华', phone: '1882578****', job: 'IT互联网', wx: 'zhaozh****' },
  { id: 4, name: '李笑涵', phone: '1338870****', job: '教师', wx: 'q99352****' },
  { id: 5, name: '周国庆', phone: '1318902****', job: '私营企业', wx: '886532****' },
  { id: 6, name: '刘文文', phone: '1389061****', job: '', wx: 'liuwen****' },
  { id: 7, name: '宋香玉', phone: '1370617****', job: '行政管理', wx: 'sxy738****' },
  { id: 8, name: '沈强军', phone: '1381780****', job: '巡警', wx: 'shqjun****' },
  { id: 9, name: '成斌', phone: '1332107****', job: '销售', wx: 'chengb****' },
  { id: 10, name: '王志冬', phone: '1896322****', job: '会计', wx: 'zhidon****' },
]
const childList=[
  { id: 1, number: '8447461', name: '刘心雨', birthday: '2018-03-06', gender: 2, relation: '妈妈', joindate: 1520899200000, value: 1, headimg: 'http://static.surto.cn/childrenhomes/testimgs/child/6.jpg' },
  { id: 2, number: '8447462', name: '王轩轩', birthday: '2018-05-08', gender: 2, relation: '妈妈', joindate: 1520899200000, value: 2, headimg: 'http://static.surto.cn/childrenhomes/testimgs/child/7.jpg'},
  { id: 3, number: '8447463', name: '赵子馨', birthday: '2017-03-08', gender: 2, relation: '爸爸', joindate: 1520640000000, value: 3, headimg: 'http://static.surto.cn/childrenhomes/testimgs/child/2.jpg'},
  { id: 4, number: '8447464', name: '周江涵', birthday: '2017-06-20', gender: 1, relation: '妈妈', joindate: 1520726400000, value: 4, headimg: 'http://static.surto.cn/childrenhomes/testimgs/child/4.jpg'},
  { id: 5, number: '8447465', name: '周俊涛', birthday: '2016-10-13', gender: 1, relation: '爸爸', joindate: 1488643200000, value: 5, headimg: 'http://static.surto.cn/childrenhomes/testimgs/child/5.jpg'},
  { id: 6, number: '8447466', name: '汤小洁', birthday: '2018-04-16', gender: 2, relation: '妈妈', joindate: 1520899200000, value: 6, headimg: 'http://static.surto.cn/childrenhomes/testimgs/child/11.jpg'},
  { id: 7, number: '8447467', name: '宋星文', birthday: '2018-02-17', gender: 1, relation: '妈妈', joindate: 1553126400000, value: 7, headimg: 'http://static.surto.cn/childrenhomes/testimgs/child/8.jpg'},
  { id: 8, number: '8447468', name: '沈佳怡', birthday: '2017-04-18', gender: 2, relation: '爸爸', joindate: 1520726400000, value: 8, headimg: 'http://static.surto.cn/childrenhomes/testimgs/child/13.jpg'},
  { id: 9, number: '8447469', name: '成文明', birthday: '2017-07-22', gender: 1, relation: '爸爸', joindate: 1520899200000, value: 9, headimg: 'http://static.surto.cn/childrenhomes/testimgs/child/9.jpg' },
  { id: 10, number: '8447470', name: '王子晨', birthday: '2017-7-28', gender: 1, relation: '爸爸', joindate: 1488643200000, value: 10, headimg: 'http://static.surto.cn/childrenhomes/testimgs/child/10.jpg' }
]

const visitList=[
  { date: '2019-10-14', type: 2, cause: 5, times:1, status: 2},
  { date: '2019-09-15', type: 1, cause: 1, times:3, status: 3},
  { date: '2019-09-14', type: 1, cause: 1, times:2, status: 3},
  { date: '2019-09-13', type: 1, cause: 1, times:1, status: 3},
  { date: '2019-09-12', type: 1, cause: 1, times:2, status: 3},
  { date: '2019-09-11', type: 1, cause: 1, times:2, status: 3},
  { date: '2019-09-10', type: 1, cause: 1, times:2, status: 3},
  { date: '2019-09-09', type: 1, cause: 1, times:2, status: 3},
  { date: '2019-09-08', type: 1, cause: 1, times:2, status: 3},
  { date: '2019-09-07', type: 1, cause: 1, times:2, status: 3}
]

const infoList = [
  { id: 1, title: '卫生检查通知', date: '2019-11-08', source: 1, ways: 3, target: '全体', publishName: '园长', auditor: '园长', content: '为确保全园各处室、各班教室及室外卫生区整洁美观，给全园师生创造一个洁净、优美、舒心的学习、工作环境，展示我风貌，本周五(11月15日)将进行全园检查卫生，特此通知！' },
  { id: 2, title: '秋游通知', date: '2019-10-26', source: 1, ways: 3, target: '全体', publishName: '园长', auditor:'园长', content: '' },
  { id: 3, title: '国庆节放假通知', date: '2019-09-28', source: 1, ways: 3, target: '全体', publishName: '园长', auditor:'园长', content: '' },
  { id: 4, title: '教师节通知', date: '2019-09-08', source: 1, ways: 3, target: '全体', publishName: '园长', auditor:'园长', content: '' },
  { id: 5, title: '入园通知', date: '2019-09-01', source: 1, ways: 3, target: '全体', publishName: '园长', auditor:'园长', content: '' },
  { id: 6, title: '暑假放假通知', date: '2019-06-30', source: 1, ways: 3, target: '全体', publishName: '园长', auditor:'园长', content: '' },
  { id: 7, title: '儿童节活动通知', date: '2019-05-28', source: 1, ways: 3, target: '全体', publishName: '园长', auditor:'园长', content: '' },
  { id: 8, title: '卫生检查通知', date: '2019-05-08', source: 1, ways: 1, target: '全体', publishName: '园长', auditor:'园长', content: '' },
  { id: 9, title: '五一放假通知', date: '2019-04-28', source: 1, ways: 3, target: '全体', publishName: '园长', auditor:'园长', content: '' },
  { id: 10, title: '入园通知', date: '2019-03-01', source: 1, ways: 3, target: '全体', publishName: '园长', auditor:'园长', content: '' }
]

const gameList = [
  { id: 1, date: '2019-11-08', result: 1},
  { id: 2, date: '2019-11-08', result: 2},
  { id: 3, date: '2019-11-08', result: 2},
  { id: 4, date: '2019-11-08', result: 1},
  { id: 5, date: '2019-11-08', result: 3},
  { id: 6, date: '2019-11-08', result: 4},
  { id: 7, date: '2019-11-08', result: 2},
  { id: 8, date: '2019-11-08', result: 3},
  { id: 9, date: '2019-11-08', result: 2},
  { id: 10, date: '2019-11-08', result: 2}
]

export default {
  class: function(key, index){
    return classList[index < 3 ? 0 : 1][key];
    // return classList[index % classList.length][key];
  },
  class2: function(key, index){
    return classList[index % classList.length][key];
  },
  teacher: function(key, index){
    return teacherList[index % teacherList.length][key];
  },
  parent: function(key, index){
    return parentList[index % parentList.length][key];
  },
  child: function(key, index){
    return childList[index % childList.length][key];
  },
  visit:function(key, index){
    return visitList[index % visitList.length][key];
  },
  info:function(key, index){
    return infoList[index % infoList.length][key];
  },
  game:function(key, index){
    return gameList[index % gameList.length][key];
  },
  classList: classList,
  childList: childList,
  infoList: infoList,
  teacherList: teacherList,
  visitList: visitList
}
