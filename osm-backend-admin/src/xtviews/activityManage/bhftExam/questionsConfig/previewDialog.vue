<template>
  <el-dialog :visible.sync="visible" width="700px" title="试卷预览" :close-on-click-modal="false" append-to-body>
    <div v-loading="loading" class="preview-container">
      <div v-if="examInfo" class="exam-header">
        <h2>{{ examInfo.title }}</h2>
        <div class="exam-meta">
          <el-tag size="small">共 {{ questions.length }} 题</el-tag>
          <el-tag size="small" type="info">总分 {{ questions.length * 5 }} 分</el-tag>
          <el-tag size="small" type="warning">限时 30 分钟</el-tag>
        </div>
      </div>
      <div class="questions-list">
        <div v-for="(q, index) in questions" :key="q.id" class="question-item">
          <div class="question-title">
            <span class="question-num">{{ index + 1 }}.</span>
            <el-tag size="mini" :type="q.type == '1' ? '' : q.type == '2' ? 'warning' : 'info'" style="margin-right: 8px;">
              {{ q.type == '1' ? '单选' : q.type == '2' ? '多选' : '判断' }}
            </el-tag>
            <span>{{ q.title }}</span>
            <span class="question-score">（5分）</span>
          </div>
          <div class="options-list">
            <div v-for="(opt, optIdx) in q.answerList" :key="opt.id || optIdx" class="option-item" :class="{ 'option-right': opt.isRight == '1' || opt.isRight == 1 }">
              <span class="option-label">{{ String.fromCharCode(65 + optIdx) }}.</span>
              <span>{{ opt.title || opt.name }}</span>
              <i v-if="opt.isRight == '1' || opt.isRight == 1" class="el-icon-circle-check" style="color: #67c23a; margin-left: 8px;"></i>
            </div>
          </div>
        </div>
      </div>
      <div v-if="questions.length === 0 && !loading" class="empty-text">
        该试卷暂无题目
      </div>
    </div>
  </el-dialog>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

export default {
  data() {
    return {
      visible: false,
      loading: false,
      examInfo: null,
      questions: [],
    }
  },
  methods: {
    open(examId, testpaperId) {
      this.visible = true
      this.loading = true
      this.questions = []
      this.examInfo = null

      // 获取试卷信息（用 examId，即试卷表 PK）
      mrzzapi._z.baExamManage.examRecordDetail({ id: examId }).then(res => {
        if (res.err === 0) {
          this.examInfo = res.data
        }
      })

      // 获取题目列表（用 testpaperId，即试卷编码）
      mrzzapi._z.baExamManage.getQuertionPageRecord({
        currpage: 1,
        pagesize: 200,
        testpaper_id: testpaperId
      }).then(res => {
        if (res.err === 0) {
          // 获取每题的详情（含选项）
          const list = res.data.list || []
          if (list.length === 0) {
            this.loading = false
            return
          }
          const promises = list.map(q =>
            mrzzapi._z.baExamManage.quertionRecordDetail({ id: q.id })
          )
          Promise.all(promises).then(results => {
            this.loading = false
            this.questions = results
              .filter(r => r.err === 0)
              .map(r => r.data)
          }).catch(() => {
            this.loading = false
            this.$message.error('加载题目详情失败')
          })
        } else {
          this.loading = false
        }
      }).catch(() => {
        this.loading = false
        this.$message.error('加载题目列表失败')
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.preview-container {
  max-height: 70vh;
  overflow-y: auto;
  padding: 4px 16px;

  .exam-header {
    text-align: center;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 2px solid #409EFF;

    h2 {
      font-size: 20px;
      margin-bottom: 12px;
    }

    .exam-meta {
      display: flex;
      gap: 10px;
      justify-content: center;
    }
  }

  .question-item {
    margin-bottom: 20px;
    padding: 12px;
    border-radius: 4px;
    background: #fafafa;

    .question-title {
      font-size: 14px;
      font-weight: 500;
      margin-bottom: 10px;
      line-height: 1.6;

      .question-num {
        font-weight: 600;
        margin-right: 4px;
      }

      .question-score {
        color: #909399;
        font-size: 12px;
      }
    }

    .options-list {
      padding-left: 20px;

      .option-item {
        padding: 6px 10px;
        margin-bottom: 4px;
        border-radius: 3px;
        font-size: 13px;

        .option-label {
          font-weight: 500;
          margin-right: 6px;
        }

        &.option-right {
          background: #f0f9eb;
          color: #67c23a;
        }
      }
    }
  }

  .empty-text {
    text-align: center;
    padding: 40px;
    color: #909399;
  }
}
</style>
