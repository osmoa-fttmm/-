/**
 * 培训通课程列表格式化工具
 * 从 app.js 提取的纯函数，无副作用
 */

/**
 * 格式化课程列表数据
 * @param {Array} courseList - 原始课程列表
 * @returns {Array} 格式化后的去重课程列表
 */
function formatCourlist(courseList) {
  let formatCourseList = [];
  courseList.forEach(element => {
    // 处理激励
    let trainIncentiveTemplatesLen = 0;
    if (element.trainIncentiveTemplates != null) {
      trainIncentiveTemplatesLen = element.trainIncentiveTemplates.length;
    }
    let pointNumber = 0
    if (trainIncentiveTemplatesLen > 0) {
      let trainIncentiveTemplates = element.trainIncentiveTemplates;
      trainIncentiveTemplates.forEach(item => {
        // 如果激励为积分激励
        if (item.type == '1') {
          pointNumber = item.integralNo + pointNumber;
        }
      })
    }
    // 1 未学习
    let statusMode = 1;
    if (element.studyStatus == '1' || element.study_history.study_status == '1') {
      // 2学习中
      statusMode = 2;
    }
    // 3 已完课
    if (element.studyStatus == '2' || element.study_history.study_status == '2') {
      if (element.examStudyStatus == '3' || element.study_history.exam_status == '3') {
        // 已考试
        statusMode = 4;
      } else {
        // 未考试
        statusMode = 3;
      }
    }

    let lecturerName = element.lecturerName || element.trainLecturer.name;
    formatCourseList.push({
      id: element.id,
      title: element.title,
      coverImage: element.coverImage,
      courseStudyStatus: element.courseStudyStatus ? element.courseStudyStatus : false,
      learning: element.learning == null ? false : true,
      reqNeedLearnTime: element.reqNeedLearnTime || element.reqNeed,
      statusMode: statusMode,
      lecturerName: lecturerName,
      pointNumber: pointNumber,
    });
  });
  let finalCourseList = [];
  // 去重
  formatCourseList.forEach(item => {
    let flag = true;
    finalCourseList.forEach(ele => {
      if (ele.id == item.id) {
        flag = false;
      }
    })
    if (flag) {
      finalCourseList.push(item);
    }
  })
  return finalCourseList
}

module.exports = { formatCourlist: formatCourlist }
