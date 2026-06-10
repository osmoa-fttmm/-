<template>
  <div class="goods_main">
    <div class="title">课程配置</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button v-if="this.nowTab != 4" plain size="medium " @click="closeForm" icon="el-icon-back" type="primary">取消编辑，返回课程列表</el-button>
      </div>
      <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
        <el-row>
          <el-tabs tab-position="right" style="height: 100%;" @tab-click="handleTabClick">
            <el-tab-pane label="课程基础配置">
              <el-col :span="12">
                <el-form-item label="课程名称" prop="title">
                  <el-input size="small" v-model="form.title" class="form_input" placeholder="请输入课程名称">
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="预计学习本课程所需时间（例如约2小时）" prop="reqNeedLearnTime">
                  <el-input size="small" v-model="form.reqNeedLearnTime" class="form_input" placeholder="请输入预计完课时间">
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="请上传课程封面图(750px*422px或同比例大小图片)" required>
                  <span> <el-button type="primary" size="mini" plain round icon="el-icon-search" @click="seeExampleCoverImage()">查看封面图示例图</el-button></span>
                  <UpAvatar :action="action" @input="upCoverImageSuccess($event)" :value="form.coverImage" />
                </el-form-item>

              </el-col>
              <el-col :span="12">
                <el-form-item label="课程介绍" prop="info">
                  <el-input type="textarea" :rows="4" size="small" v-model="form.info" class="form_input" placeholder="请输入课程介绍">
                  </el-input>

                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="是否允许评论" required>
                  <el-radio-group v-model="form.isAllowComment">
                    <el-radio :label="0">否</el-radio>
                    <el-radio :label="1">是</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="20">
                <el-form-item label="课程标签（最多3个,可不填）">
                  <el-col :span="13">

                    <div v-for="(item, index) in courseTagList" :key="index" style="margin-bottom: 10px;display: inline-block;margin-top: 10px;
                                        box-shadow: rgba(0, 0, 0, 0.15) 1.95px 1.95px 2.6px;
                                        padding: 10px;">
                      <span style="margin: 0 10px">请输入标签名：</span>
                      <el-input placeholder="请输入课程标签：" style="width: 500px" size="small" v-model="courseTagList[index].content" required></el-input>
                      <div style="margin-top: 10px;">
                        <span
                          style="padding: 10px; margin-top: 20px; box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;margin-left: 10px; background-color: #f56c6c;color: #fff;border-radius: 5px; cursor: pointer"
                          @click="delcourseTagList(item.id)">删除该条课程标签<i class="el-icon-remove-outline"></i></span>
                      </div>
                    </div>
                  </el-col>
                  <el-col :span="13">
                    <div>
                      <span style="background-color: #409eff; color: #fff; cursor: pointer; 
                                        margin-right: 20px;padding: 10px;margin-top: 20px;
                                        box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;border-radius: 5px;" @click="addcourseTagList()"><i></i> 新增一条课程标签</span>

                    </div>
                  </el-col>
                </el-form-item>
              </el-col>

              <el-col :span="24">
                <!-- <el-col :span="12">

                  <el-form-item label="开课及结课时间" required>

                    <el-date-picker v-model="form.courseTimeRange" @change="changeTimeRange($event)" type="datetimerange" range-separator="至" start-placeholder="开课日期" end-placeholder="结课日期">
                    </el-date-picker>
                  </el-form-item>
                </el-col> -->
                <el-col :span="12">
                  <el-form-item label="开课时间" required>
                    <el-date-picker @change="changeCourseStartTime($event)" v-model="form.courseStartTime" type="datetime" placeholder="选择开课时间">
                    </el-date-picker>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="结课时间" required>
                    <el-date-picker @change="changeCourseEndTime($event)" v-model="form.courseEndTime" type="datetime" placeholder="选择结课时间">
                    </el-date-picker>
                  </el-form-item>
                </el-col>
                <el-col :span="12">

                  <el-form-item label="最晚考试时间（有无关联考试，都必须填写该时间）" required>

                    <el-date-picker @change="changeDatetime($event)" v-model="form.lastExamTime" type="datetime" placeholder="选择最晚考试时间">
                    </el-date-picker>
                  </el-form-item>
                </el-col>
              </el-col>
              <el-col :span="24">
                <el-form-item label="千人千面模板" prop="templateId" required>
                  <el-col :span="8">
                    <el-select size="small" class="w100" clearable v-model="form.templateId" placeholder="请选择指定标签">
                      <el-option v-for="ele in templateList" :key="ele.value" :label="ele.label" :value="ele.value">
                      </el-option>
                    </el-select>
                  </el-col>
                  <el-col :span="2" :offset="1">
                    <el-button type="primary" size="mini" plain round icon="el-icon-search" @click="seeTemConfig()">查看千人千面模板配置</el-button>
                  </el-col>
                </el-form-item>
              </el-col>
            </el-tab-pane>
            <el-tab-pane label="关联配置">
              <el-col :span="24">
                <el-form-item label="课程分类" prop="classificationIds">
                  <el-col :span="8">
                    <el-select multiple size="small" class="w100" clearable v-model="form.classificationIds" placeholder="请选择指定课程分类">
                      <el-option v-for="ele in courseClassificationList" :key="ele.id" :label="ele.name" :value="ele.id">
                      </el-option>
                    </el-select>
                  </el-col>
                </el-form-item>
              </el-col>
              <el-col :span="13">

                <el-form-item label="关联完课考试（如不关联，则用户完课后无相关考试）">
                  <el-col :span="8">
                    <el-select size="small" class="w100" clearable v-model="form.examId" placeholder="请选择完课考试">
                      <el-option v-for="ele in examsList" :key="ele.id" :label="ele.name" :value="ele.id">
                      </el-option>
                    </el-select>
                  </el-col>
                  <el-col :span="4" :offset="1">
                    <el-button type="primary" size="mini" plain round icon="el-icon-search" @click="seeExamConfig()">查看考试详情</el-button>
                  </el-col>
                  <el-col :span="6" :offset="1">
                    <span
                      style="padding: 10px; margin-top: 20px; box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;margin-left: 10px; background-color: #f56c6c;color: #fff;border-radius: 5px; cursor: pointer"
                      @click="delRelationCourseWithExam()">清除关联考试<i class="el-icon-remove-outline"></i></span>
                  </el-col>
                </el-form-item>
              </el-col>
              <el-col :span="13">

                <el-form-item label="关联讲师" required>
                  <el-col :span="8">
                    <el-select size="small" class="w100" clearable v-model="form.lecturerId" placeholder="请选择讲师">
                      <el-option v-for="ele in lecturerList" :key="ele.id" :label="ele.name" :value="ele.id">
                      </el-option>
                    </el-select>
                  </el-col>
                  <el-col :span="4" :offset="1">
                    <el-button type="primary" size="mini" plain round icon="el-icon-search" @click="seeLecturerConfig()">查看讲师详情</el-button>
                  </el-col>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="完课是否发放证书" required>
                  <el-radio-group v-model="form.isSendCertificate">
                    <el-radio :label="1">是</el-radio>
                    <el-radio :label="2">否</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col v-if="form.isSendCertificate == 1" :span="13">

                <el-form-item label="关联完课证书" required>
                  <el-col :span="8">
                    <el-select size="small" class="w100" clearable v-model="form.certificateId" placeholder="请选择证书">
                      <el-option v-for="ele in certificateSelectList" :key="ele.id" :label="ele.name" :value="ele.id">
                      </el-option>
                    </el-select>
                  </el-col>
                  <el-col :span="4" :offset="1">
                    <el-button type="primary" size="mini" plain round icon="el-icon-search" @click="seeLecturerConfig()">查看证书详情</el-button>
                  </el-col>
                  <el-col :span="6" :offset="1">
                    <span
                      style="padding: 10px; margin-top: 20px; box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;margin-left: 10px; background-color: #f56c6c;color: #fff;border-radius: 5px; cursor: pointer"
                      @click="delRelationCourseWithCertificate()">清除关联证书<i class="el-icon-remove-outline"></i></span>
                  </el-col>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="完课是否发放奖励" required>
                  <el-radio-group v-model="form.isSendTrainIncentive">
                    <el-radio :label="1">是</el-radio>
                    <el-radio :label="2">否</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col v-if="form.isSendTrainIncentive == 1" :span="20">
                <el-form-item label="完课奖励" required>
                  <el-col :span="13">
                    <div>
                      <span
                        style="background-color: #409eff; color: #fff; cursor: pointer; margin-right: 20px;padding: 10px;margin-top: 20px;box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;border-radius: 5px;"
                        @click="addTrainIncentiveRelations()"><i></i> 新增一个完课奖励</span>
                    </div>
                  </el-col>
                  <el-col :span="13">
                    <div v-for="(item, index) in form.trainIncentiveRelations" :key="index" style="margin-bottom: 10px;display: inline-block;margin-top: 20px;padding: 10px;">
                      <el-col :span="8">
                        <span style="margin: 0 10px">选择奖励：</span>
                        <el-select v-model="form.trainIncentiveRelations[index]">
                          <el-option v-for="ele in incentiveTemplateSelectList" :key="ele.id" :label="ele.name" :value="ele.id">
                          </el-option>
                        </el-select>
                      </el-col>
                      <el-col :span="4" :offset="1">
                        <el-button type="primary" size="mini" plain round icon="el-icon-search" @click="seeLecturerConfig()">查看奖励详情</el-button>
                      </el-col>
                      <el-col :span="6" :offset="1">
                        <span
                          style="padding: 10px; margin-top: 20px; box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;margin-left: 10px; background-color: #f56c6c;color: #fff;border-radius: 5px; cursor: pointer"
                          @click="delRelationCourseWithIncentive(index)">清除关联奖励<i class="el-icon-remove-outline"></i></span>
                      </el-col>
                    </div>
                  </el-col>

                </el-form-item>
              </el-col>
            </el-tab-pane>
            <el-tab-pane label="分享配置">
              <el-col :span="24">
                <el-form-item label="是否开启分享" required>
                  <el-radio-group v-model="form.isOpenShare">
                    <el-radio :label="1">是</el-radio>
                    <el-radio :label="2">否</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <div v-if="form.isOpenShare == 1">
                <el-col :span="12">
                  <el-form-item label="分享标题" required>
                    <el-input size="small" v-model="form.shareOptions.title" class="form_input" placeholder="请输入分享标题">
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="海报标题" required>
                    <el-input size="small" v-model="form.shareOptions.posterTitle" class="form_input" placeholder="请输入海报标题">
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="分享图" required>
                    <span> <el-button type="primary" size="mini" plain round icon="el-icon-search" @click="seeShareImageConfig()">查看分享图示例图</el-button></span>
                    <UpAvatar :action="action" @input="upShareImageSuccess($event)" :value="form.shareOptions.shareImage" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="海报图" required>
                    <span> <el-button type="primary" size="mini" plain round icon="el-icon-search" @click="seePosterImageConfig()">查看海报图示例图</el-button></span>
                    <UpAvatar :action="action" @input="upPosterImageSuccess($event)" :value="form.shareOptions.posterImage" />
                  </el-form-item>
                </el-col>
              </div>
            </el-tab-pane>
            <el-tab-pane label="章节配置">

              <el-col :span="24">
                <el-form-item label="章节自定义" required>
                  <div style="box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;display: flex;flex-direction: column;">
                    <div style="font-size: 30px;font-weight: 600;margin-left: auto;margin-right: auto;margin-top: 20px;">
                      {{ form.title ? form.title : "课程名称" }}
                    </div>
                    <div style="font-size: 20px;font-weight: 300;margin-left: auto;margin-right: auto;margin-top: 20px;">
                      <span>课程介绍：<span style="font-size: 600;">{{ form.info }}</span></span>
                    </div>
                    <div style="font-size: 20px;font-weight: 300;margin-left: auto;margin-right: auto;margin-top: 20px;">
                      <span>
                        开课-完课时间：
                        <span style="font-size: 600;">
                          {{ form.formattingCourseStartTime + '至' + form.formattingCourseEndTime
                                                    }}
                        </span>
                        ，最晚考试时间：
                        <span style="font-size: 600;">
                          {{ form.formattingLastExamTime }}
                        </span>
                      </span>
                    </div>
                    <div style="font-size: 20px;font-weight: 300;margin-left: auto;margin-right: auto;margin-top: 20px;">
                      <span>章节数量：<span style="font-size: 600;">{{ sectionsNumber }}</span>，小节数量：<span style="font-size: 600;">{{ subSectionNumber }}</span></span>
                    </div>

                    <div v-for="(item, index) in trainCourseSections" :key="index"
                      style="border-radius: 20px;padding-top: 20px; font-weight: 600; margin-bottom: 10px;display: inline-block;margin-top: 20px;margin-left: auto;margin-right: auto; box-shadow: rgba(60, 64, 67, 0.3) 0px 1px 2px 0px, rgba(60, 64, 67, 0.15) 0px 1px 3px 1px;width: 90%;">
                      <el-col :span="24">
                        <el-col :span="4">
                          <span style="margin: 0 10px">第</span>
                          <span style="color: #606266">
                            <el-input style="width: 100px" size="small" v-model="trainCourseSections[index].number" disabled></el-input><span style="margin: 0 10px">章</span>
                          </span>
                        </el-col>
                        <el-col :span="12">
                          <span style="color: #606266">
                            请输入章节名称：
                            <el-input size="small" v-model="trainCourseSections[index].title" class="form_input" placeholder="请输入章节名称">
                            </el-input>
                          </span>

                        </el-col>
                        <el-col :span="4">
                          <span style="font-weight: 300; background-color: #67adf3; color: #fff; cursor: pointer;padding: 3px;box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;border-radius: 5px;"
                            @click="addSubSection(index)"><i></i> 点此新增本章小节</span>
                        </el-col>
                      </el-col>
                      <el-col :span="22" :offset="2">
                        <el-divider></el-divider>

                        <div v-for="(subitem, subindex) in item.subSections" :key="subindex" style="
                                            padding-top: 20px;
                                            padding-bottom: 20px;
                                            box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;
                                            font-weight: 600; margin-bottom: 4px;display: inline-block;margin-top: 5px;margin-left: auto;margin-right: auto;width: 90%;">
                          <el-col :span="4" :offset="2">
                            <span style="margin: 0 10px">第</span>
                            <span style="color: #606266">
                              <el-input style="width: 100px" size="small" v-model="item.subSections[subindex].subNumber" disabled></el-input><span style="margin: 0 10px">节</span>
                            </span>
                          </el-col>
                          <el-col :span="12">
                            <span style="color: #606266">
                              请输入小节名称：
                              <el-input size="small" v-model="item.subSections[subindex].subTitle" class="form_input" placeholder="请输入小节名称">
                              </el-input>
                            </span>
                          </el-col>
                          <el-col :span="12" :offset="3">
                            <el-divider></el-divider>
                            <span
                              style="padding: 10px; margin-top: 20px; box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;margin-left: 10px; background-color: #f56c6c;color: #fff;border-radius: 5px; cursor: pointer"
                              @click="delSubSection(index, subindex)">删除该小节<i class="el-icon-remove-outline"></i></span>
                          </el-col>
                          <div style="width: 100%;height: 20px;margin-top: 30px;">
                            <el-col :span="12" :offset="3">
                              <el-divider></el-divider>
                              <el-col :span="8">
                                <span style="color: #606266">
                                  请选择多媒体资源
                                  <el-select filterable size="small" class="w100" clearable v-model="item.subSections[subindex].multimediaId" placeholder="请选择多媒体资源">
                                    <el-option v-for="ele in multimediaList" :key="ele.id" :label="ele.name" :value="ele.id">
                                    </el-option>
                                  </el-select>
                                </span>
                              </el-col>
                              <el-col :span="4" :offset="1">
                                <el-button type="primary" size="mini" plain round icon="el-icon-search" @click="seeMultimediaConfig(item.subSections[subindex].multimediaId)">查看多媒体详情</el-button>
                              </el-col>
                            </el-col>
                          </div>
                          <el-col :span="12" :offset="3">
                            <el-divider></el-divider>

                            <el-form-item label="是否需要上传附件提供用户下载">
                              <el-radio-group v-model="item.subSections[subindex].type">
                                <el-radio :label="1">是</el-radio>
                                <el-radio :label="2">否</el-radio>
                              </el-radio-group>
                            </el-form-item>
                          </el-col>
                          <div v-if="item.subSections[subindex].type == 1">
                            <el-col :span="12" :offset="3">
                              <span
                                style="font-weight: 300; background-color: #67adf3; color: #fff; cursor: pointer; margin-right: 20px;padding: 3px;box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;border-radius: 5px;"
                                @click="addSubSectionDownload(index, subindex)"><i></i>
                                点此新增本小节附件</span>
                            </el-col>

                            <div v-for="(thritem, thrindex) in subitem.downloadList" :key="thrindex">
                              <el-col :span="24">
                                <el-col :span="6" :offset="3">
                                  <el-select size="small" class="w100" clearable v-model="subitem.downloadList[thrindex].downloadId" placeholder="请选择附件">
                                    <el-option v-for="ele in downloadList" :key="ele.id" :label="ele.name" :value="ele.id">
                                    </el-option>
                                  </el-select>
                                </el-col>
                                <el-col :span="3" :offset="1">
                                  <el-button type="primary" size="mini" plain round icon="el-icon-search" @click="seeDownloadConfig(subitem.downloadList[thrindex].downloadId)">查看附件详情</el-button>
                                </el-col>
                                <el-col :span="3">
                                  <span
                                    style="padding: 10px; margin-top: 20px; box-shadow: rgba(9, 30, 66, 0.25) 0px 4px 8px -2px, rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;margin-left: 10px; background-color: #f56c6c;color: #fff;border-radius: 5px; cursor: pointer"
                                    @click="delSubSectionDownload(index, subindex, thrindex)">删除该附件<i class="el-icon-remove-outline"></i></span>
                                </el-col>
                              </el-col>
                            </div>

                          </div>
                        </div>
                      </el-col>
                    </div>

                  </div>
                  <el-row>
                    <el-col :span="24">
                      <div style="width: 100%; display: flex;flex-direction: column;margin-top: 20px;">
                        <div style="margin-left: auto;margin-right: auto;">
                          <span
                            style="background-color: #409eff; color: #fff; cursor: pointer; margin-right: 20px;padding: 10px;box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;border-radius: 5px;"
                            @click="addSection()"><i></i> 新增章节</span>
                        </div>
                      </div>
                    </el-col>
                  </el-row>
                </el-form-item>
              </el-col>
            </el-tab-pane>
            <el-tab-pane label="确认提交">
              <div class="footer">
                <el-button type="primary" size="medium" :loading="loading" @click="submitForm()" icon="el-icon-plus">{{
                                        loading ? "提交中 ..." :
                                        "确 认 保 存" }}</el-button>
              </div>
            </el-tab-pane>
          </el-tabs>

        </el-row>

        <el-dialog :visible.sync="imgDialog" custom-class="imgDialog" width="450px">
          <img loading="lazy" style="width: 375px; height: 812px; margin: 0 auto" :src="showImage" alt="" />
        </el-dialog>
      </el-form>
    </div>
    <TemDialog ref="temDialogRef" />
    <ExamDialog ref="examDialogRef" />
    <LecturerDialog ref="lecturerDialogRef" />
  </div>
</template>
  
<script>
import subapi from "@/api/subapi";
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import { formatDateTime } from "@/utils/utils.js";
import TemDialog from "@/xtcomponents/DrawDialog/templateDialog.vue";
import ExamDialog from "@/xtcomponents/DrawDialog/examDialog.vue";
import LecturerDialog from "@/xtcomponents/DrawDialog/lecturerDialog.vue";

export default {
  props: {
    actParams: {
      type: Object,
      default: {},
    },
  },
  data() {
    return {
      form: {
        title: "", // 课程名称
        info: "", // 课程介绍
        reqNeedLearnTime: "", // 预计学习本课程所需时间
        courseTimeRange: [], // 课程时间范围
        formattingCourseStartTime: [], // 格式化后的课程开始时间
        courseStartTime: "", // 课程开始时间
        courseEndTime: "", // 课程结束时间
        formattingCourseEndTime: [], // 格式化后的课程结束时间
        examId: "", // 关联考试
        lecturerId: "", // 关联讲师
        lastExamTime: "", // 最晚考试时间
        formattingLastExamTime: "", // 格式化后的最晚考试时间
        templateId: "", // 千人千面模板
        isOpenShare: 2, // 是否开启分享
        shareOptions: {
          title: "", // 分享标题
          posterTitle: "", // 海报标题
          shareImage: "", // 分享图
          posterImage: "", // 海报图
        },
        coverImage: "", // 课程封面图
        classificationIds: [], // 课程分类
        isSendTrainIncentive: 2, // 是否发放奖励
        trainIncentiveRelations: [], // 完课奖励
        isSendCertificate: 2, // 是否发放证书
        certificateId: "", // 关联证书
        isAllowComment:0, // 是否允许评论
      },
      courseTagList: [], // 课程标签
      trainIncentiveRelations: [], // 完课奖励可选列表
      loading: false,
      boxLoading: false,

      action: "", // 上传图片的地址
      trainCourseSections: [], // 章节列表
      templateList: [], // 千人千面模板列表
      examsList: [], // 关联考试列表
      lecturerList: [], // 关联讲师列表
      multimediaList: [], // 多媒体资源列表
      incentiveTemplateSelectList: [], // 完课奖励列表
      certificateSelectList: [], // 关联证书列表
      courseClassificationList: [], // 课程分类列表
      sectionsNumber: 1, // 章节数量
      subSectionNumber: 0, // 小节数量
      imgDialog: false, // 查看图片弹窗
      showImage: "", // 查看图片地址
      exampleImage: {
        coverImage:
          "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/79259497-f0ba-4838-a308-ef9746979164.png",
        shareImage:
          "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/79259497-f0ba-4838-a308-ef9746979164.png",
        posterImage:
          "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/79259497-f0ba-4838-a308-ef9746979164.png",
      },
      nowTab: 0, // 当前tab
      id: "",
      courseNumber: 0, // 课程编码
    };
  },
  computed: {
    //表单校验规则
    formRules() {
      return {
        title: [{ required: true, message: "请输入课程名称" }],
        info: [{ required: true, message: "请输入课程介绍" }],
        templateId: [{ required: true, message: "请选择千人千面模板" }],
        formattingCourseStartTime: [
          { required: true, message: "请选择开课时间" },
        ],
        formattingCourseEndTime: [
          { required: true, message: "请选择结课时间" },
        ],
        lastExamTime: [{ required: true, message: "请选择最晚考试时间" }],
        lecturerId: [{ required: true, message: "请选择关联讲师" }],
        empty: [],
      };
    },
  },
  created() {
    this.init();
  },
  watch: {},
  methods: {
    init() {
      if (this.actParams.id !== "s") {
        this.form.id = this.actParams.id;

        this.getCourseDetail();
      }
      this.action = this.$baseUrl + "core/sys/upload";
      this.getListTemplate(); // 获取千人千面模板
      this.getExamsSelectPageList(); // 获取关联考试列表
      this.getLecturerSelectPageList(); // 获取关联讲师列表
      this.getMultimediaSelectPageList(); // 获取多媒体资源列表
      this.getDownloadSelectPageList(); // 获取附件列表
      this.getCertificateSelectList(); // 获取证书列表
      this.getIncentiveTemplateSelectList(); // 获取完课奖励列表
      this.getCourseClassificationSelectList(); // 获取课程分类列表
      this.form.title = "";
      this.form.info = "";
    },

    delRelationCourseWithCertificate() {
      this.form.certificateId = "";

      this.form.isSendCertificate = 2;
    },
    delRelationCourseWithIncentive(index) {
      this.form.trainIncentiveRelations.splice(index, 1);
      // 计算当前数组是否为空，为空的话，完课是否完成发放奖励设置为否
      if (this.form.trainIncentiveRelations.length == 0) {
        this.form.isSendTrainIncentive = 2;
      }
    },
    // 获取分类列表
    getCourseClassificationSelectList() {
      subapi._w.trainManage
        .getCourseClassificationSelectList({})
        .then((res) => {
          console.log(res);
          if (res.err === 0) {
            let arr = [];
            let rs = res.data;
            rs.forEach((ele) => {
              arr.push({
                name: ele.title,
                id: ele.id,
              });
            });
            this.courseClassificationList = arr;
          }
        });
    },
    // 获取课程详情
    getCourseDetail() {
      this.boxLoading = true;
      subapi._w.trainManage
        .getCourseDetail({ id: this.form.id })
        .then((res) => {
          let rs = res.data;
          this.form.title = rs.title;
          this.form.info = rs.info;
          this.form.reqNeedLearnTime = rs.reqNeedLearnTime;
          // this.form.formattingCourseStartTime = rs.startTime;
          // this.form.formattingCourseEndTime = rs.endTime;
          this.form.courseStartTime = rs.startTime;
          this.form.courseEndTime = rs.endTime;
          this.form.formattingLastExamTime = rs.lastExamTime;
          // this.form.courseTimeRange = [rs.startTime, rs.endTime];
          this.form.lastExamTime = rs.lastExamTime;
          this.form.templateId = rs.scopeTemplateId;
          this.form.examId = rs.examId;
          this.form.lecturerId = rs.lecturerId;
          this.form.certificateId = rs.certificateId;
          this.form.isAllowComment = rs.isAllowComment ? parseInt(rs.isAllowComment) : 0;
          if (rs.classificationIds.length > 0) {
            // rs.classificationIds数组去重
            rs.classificationIds = Array.from(new Set(rs.classificationIds));
            // xx,xx转数组
            this.form.classificationIds = rs.classificationIds;
          }
          if (rs.certificateId) {
            this.form.isSendCertificate = 1;
          } else {
            this.form.isSendCertificate = 2;
          }
          if (rs.isShare == "1") {
            this.form.isOpenShare = 1;
          } else {
            this.form.isOpenShare = 2;
          }
          this.form.shareOptions.title = rs.shareTitle;
          this.form.shareOptions.posterTitle = rs.posterTitle;
          this.form.shareOptions.shareImage = rs.shareImsge;
          this.form.shareOptions.posterImage = rs.posterImage;
          let trainIncentiveRelationsLen = rs.trainIncentiveTemplates.length;
          if (trainIncentiveRelationsLen > 0) {
            this.form.isSendTrainIncentive = 1;
            this.form.trainIncentiveRelations = [];
            rs.trainIncentiveTemplates.forEach((element) => {
              this.form.trainIncentiveRelations.push(element.id);
            });
          } else {
            this.form.isSendTrainIncentive = 2;
          }
          this.form.coverImage = rs.coverImage;
          // 字符串 转 数组
          this.courseTagList = rs.tag.split(",").map((ele) => {
            return { content: ele, id: new Date().getTime() };
          });
          let trainCourseSectionsLen = rs.trainCourseSections.length;
          if (trainCourseSectionsLen > 0) {
            this.trainCourseSections = [];
            let indexNo = 1;
            rs.trainCourseSections.forEach((element) => {
              let trainCourseSection = {};
              trainCourseSection.number = indexNo;
              trainCourseSection.title = element.title;
              trainCourseSection.id = new Date().getTime();
              trainCourseSection.sectionId = element.id;
              trainCourseSection.subSections = [];
              let indexSubNo = 1;
              element.children.forEach((item) => {
                let subSection = {};
                subSection.subNumber = indexSubNo;
                subSection.subTitle = item.title;
                subSection.multimediaId = item.multimediaId;
                subSection.id = new Date().getTime();
                // 有附件 type=1 没附件 type=2
                let itemCoursewareListLen = item.courseDownloads.length;
                if (itemCoursewareListLen > 0) {
                  subSection.type = 1;
                } else {
                  subSection.type = 2;
                }
                subSection.pid = element.id;
                subSection.subSectionId = item.id;
                subSection.downloadList = [];
                item.courseDownloads.forEach((ele) => {
                  let download = {};
                  download.downloadId = ele.id;
                  download.id = new Date().getTime();
                  subSection.downloadList.push(download);
                });
                trainCourseSection.subSections.push(subSection);
                indexSubNo++;
              });
              this.trainCourseSections.push(trainCourseSection);
              indexNo++;
            });
          }
          this.countSubSectionNumber();
          this.boxLoading = false;
        });
    },

    // handleTabClick
    handleTabClick(tab, event) {
      this.nowTab = tab.index;
    },

    // 查看千人千面模板配置
    seeTemConfig() {
      if (this.form.templateId) {
        this.$refs.temDialogRef.openDialog(this.form.templateId);
      } else {
        this.$message.error("请先选择模板");
      }
    },
    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          let obj = {};
          // 课程id
          obj.id = this.form.id;
          obj.isAllowComment = this.form.isAllowComment;
          // 课程名称
          obj.title = this.form.title;
          // 课程封面图
          obj.coverImage = this.form.coverImage;
          // 预计学习本课程所需时间
          obj.reqNeedLearnTime = this.form.reqNeedLearnTime;
          // 课程介绍
          obj.info = this.form.info;
          // 课程标签 数组转字符串
          obj.tag = this.courseTagList.map((ele) => ele.content).join(",");
          // 开课时间
          obj.startTime = this.form.courseStartTime;
          // 结课时间
          obj.endTime = this.form.courseEndTime;
          // 最晚考试时间
          obj.lastExamTime = this.form.formattingLastExamTime;
          // 千人千面模板
          obj.scopeTemplateId = this.form.templateId;
          // 关联考试
          obj.examId = this.form.examId;
          // 关联讲师
          obj.lecturerId = this.form.lecturerId;
          // 关联证书

          if (this.form.isSendCertificate == 1) {
            obj.certificateId = this.form.certificateId;
          } else {
            obj.certificateId = "";
          }

          // 课程分类
          obj.classificationIds = this.form.classificationIds;
          // 关联奖励
          if (this.form.isSendTrainIncentive == 1) {
            let trainIncentiveRelations = this.form.trainIncentiveRelations;
            let newTrainIncentiveRelations = [];
            // ele =》 id=ele
            trainIncentiveRelations.forEach((ele) => {
              newTrainIncentiveRelations.push({
                id: this.form.id,
                incentiveId: ele,
                source: "2",
              });
            });
            obj.trainIncentiveRelations = newTrainIncentiveRelations;
          } else {
            obj.trainIncentiveRelations = [];
          }

          // 是否开启分享 1 是 0 否
          obj.isShare = "0";
          if (this.form.isOpenShare == 1) {
            obj.isShare = "1";
          }
          // 分享标题、分享图、海报标题、海报图
          obj.shareTitle = this.form.shareOptions.title;
          obj.shareImsge = this.form.shareOptions.shareImage;
          obj.posterTitle = this.form.shareOptions.posterTitle;
          obj.posterImage = this.form.shareOptions.posterImage;
          // 课程章节
          let newTrainCourseSections = [];

          let nowTrainCourseSections = this.trainCourseSections;

          // 遍历章节
          nowTrainCourseSections.forEach((element) => {
            let children = element.subSections;
            let sections = {};
            sections.indexNo = element.number;
            sections.title = element.title;
            sections.type = "0";
            sections.courseId = this.form.id;
            // 章节id
            if (element.sectionId != "") {
              sections.id = element.sectionId;
            }
            // 遍历小节
            let newChildren = [];
            children.forEach((item) => {
              let subSections = {};
              // 父节点id
              subSections.pid = item.pid;
              // 小节id
              if (item.subSectionId != "") {
                subSections.id = item.subSectionId;
              }
              // 课程编码及id
              subSections.courseId = this.form.id;
              subSections.indexNo = item.subNumber;
              subSections.title = item.subTitle;
              subSections.type = "1";
              subSections.multimediaId = item.multimediaId;
              subSections.coursewareId = item.downloadList
                .map((ele) => ele.downloadId)
                .join(",");
              newChildren.push(subSections);
            });
            sections.children = newChildren;
            newTrainCourseSections.push(sections);
          });
          obj.trainCourseSections = newTrainCourseSections;
          console.log(obj);
          subapi._w.trainManage.addOrUpCourse(obj).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.$emit("closeForm", true);
            } else {
              this.$message.error(res.msg);
            }
            this.loading = false;
          });
        } else {
          this.loading = false;
          this.$message.error("请填写必填项!");
        }
      });
    },

    // 查看考试详情
    seeExamConfig() {
      if (this.form.examId) {
        this.$refs.examDialogRef.openDialog(this.form.examId);
      } else {
        this.$message.error("请先选择考试");
      }
    },

    // 清除关联考试
    delRelationCourseWithExam() {
      this.form.examId = "";
    },

    // 查看讲师详情
    seeLecturerConfig() {
      if (this.form.lecturerId) {
        this.$refs.lecturerDialogRef.openDialog(this.form.lecturerId);
      } else {
        this.$message.error("请先选择讲师");
      }
    },

    //
    seeCourseConfig(id) {},
    // 新增章节
    addSection() {
      let len = this.trainCourseSections.length;
      if (len == 0) {
        this.trainCourseSections.push({
          number: "1",
          title: "",
          id: new Date().getTime(),
          sectionId: "",
          subSections: [
            {
              subNumber: "1",
              subTitle: "",
              id: new Date().getTime(),
              downloadList: [],
              multimediaId: "",
              type: 2,
              subSectionId: "",
              pid: "",
            },
          ],
        });
      } else {
        let isFull = this.trainCourseSections.every((ele) => ele.title);

        if (isFull) {
          let lastNum = this.trainCourseSections[len - 1].number;
          this.trainCourseSections.push({
            number: parseInt(lastNum) + 1,
            title: "",
            id: new Date().getTime(),
            sectionId: "",
            subSections: [
              {
                subNumber: "1",
                subTitle: "",
                downloadList: [],
                multimediaId: "",
                type: 2,
                sectionId: "",
                subSectionId: "",
                pid: "",
              },
            ],
          });
          this.sectionsNumber = this.trainCourseSections.length;
        } else {
          this.$message.error("请先补齐当前的章节信息!");
        }
      }
    },

    // 新增一个小节
    addSubSection(index) {
      // index 章节的索引
      let len = this.trainCourseSections[index].subSections.length;
      if (len == 0) {
        this.trainCourseSections[index].subSections.push({
          subNumber: "1",
          subTitle: "",
          id: new Date().getTime(),
          downloadList: [],
          multimediaId: "",
          type: 2,
          pid: this.trainCourseSections[index].sectionId,
          subSectionId: "",
        });
      } else {
        let isFull = this.trainCourseSections[index].subSections.every(
          (ele) => ele.subTitle
        );

        if (isFull) {
          let lastNum =
            this.trainCourseSections[index].subSections[len - 1].subNumber;
          this.trainCourseSections[index].subSections.push({
            subNumber: parseInt(lastNum) + 1,
            subTitle: "",
            id: new Date().getTime(),
            downloadList: [],
            multimediaId: "",
            type: 2,
            pid: this.trainCourseSections[index].sectionId,
            subSectionId: "",
          });
        } else {
          this.$message.error("请先补齐当前的小节信息!");
        }
      }
      this.countSubSectionNumber();
    },

    // 新增一个小节附件
    addSubSectionDownload(index, subindex) {
      // 新增新的小节附件前确保已经选择了多媒体资源且上一个附件已经选择了附件
      if (this.trainCourseSections[index].subSections[subindex].multimediaId) {
        let len = this.trainCourseSections[index].subSections[subindex]
          .downloadList.length
          ? this.trainCourseSections[index].subSections[subindex].downloadList
              .length
          : 0;

        if (len == 0) {
          this.trainCourseSections[index].subSections[
            subindex
          ].downloadList.push({
            downloadId: "",
            id: new Date().getTime(),
          });
        } else {
          let isFull = this.trainCourseSections[index].subSections[
            subindex
          ].downloadList.every((ele) => ele.downloadId);

          if (isFull) {
            this.trainCourseSections[index].subSections[
              subindex
            ].downloadList.push({
              downloadId: "",
              id: new Date().getTime(),
            });
          } else {
            this.$message.error("请先补齐当前的小节的附件信息!");
          }
        }
      } else {
        this.$message.error("请先选择当前的小节的多媒体资源!");
      }
    },

    // 删除一个小节附件
    delSubSectionDownload(index, subindex, thrindex) {
      // 删除对应索引 不需要校验
      this.trainCourseSections[index].subSections[subindex].downloadList.splice(
        thrindex,
        1
      );
    },

    // 计算小节数量
    countSubSectionNumber() {
      let num = 0;
      this.trainCourseSections.forEach((ele) => {
        num += ele.subSections.length;
      });
      this.subSectionNumber = num;
    },

    // 新增一条完课奖励
    addTrainIncentiveRelations() {
      let len = this.form.trainIncentiveRelations.length;

      if (len == 0) {
        this.form.trainIncentiveRelations.push("");
      } else {
        let isFull = this.form.trainIncentiveRelations.every(ele);
        if (isFull) {
          this.form.trainIncentiveRelations.push("");
        } else {
          this.$message.error("请先补齐当前的完课奖励信息!");
        }
      }
    },

    // 新增一条课程标签
    addcourseTagList() {
      let len = this.courseTagList.length;
      if (len == 0) {
        this.courseTagList.push({
          content: "",
          id: new Date().getTime(),
        });
      } else {
        let isFull = this.courseTagList.every((ele) => ele.content);

        if (isFull) {
          this.courseTagList.push({
            content: "",
            id: new Date().getTime(),
          });
        } else {
          this.$message.error("请先补齐当前的课程标签!");
        }
      }
    },

    // 删除一条课程标签
    delcourseTagList(id) {
      this.courseTagList = this.courseTagList.filter((ele) => ele.id !== id);
    },

    // // 改变课程时间范围
    // changeTimeRange(e) {
    //   this.form.formattingCourseStartTime = formatDateTime(e[0]);
    //   this.form.formattingCourseEndTime = formatDateTime(e[1]);
    // },

    // 改变开课时间
    changeCourseStartTime(e) {
      this.form.courseStartTime = formatDateTime(e);
    },

    // 改变结课时间
    changeCourseEndTime(e) {
      this.form.courseEndTime = formatDateTime(e);
    },

    // 改变最晚考试时间
    changeDatetime(e) {
      this.form.formattingLastExamTime = formatDateTime(e);
    },

    //单图片上传成功
    upAvatarSuccess(e) {
      this.form.coverImage = e;
    },

    // 获取完课奖励列表
    getIncentiveTemplateSelectList() {
      subapi._w.trainManage.getIncentiveTemplateSelectList({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data;
          rs.forEach((ele) => {
            arr.push({
              name: ele.title,
              id: ele.id,
            });
          });
          this.incentiveTemplateSelectList = arr;
        }
      });
    },

    // 获取证书列表
    getCertificateSelectList() {
      subapi._w.trainManage.getCertificateSelectList({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data;
          rs.forEach((ele) => {
            arr.push({
              name: ele.title,
              id: ele.id,
            });
          });
          this.certificateSelectList = arr;
        }
      });
    },

    //获取附件列表
    getDownloadSelectPageList() {
      subapi._w.trainManage.getDownloadSelectPageList({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data;
          rs.forEach((ele) => {
            arr.push({
              name: "【" + ele.fileType + "】" + ele.fileName,
              id: ele.id,
            });
          });
          this.downloadList = arr;
        }
      });
    },

    //获取多媒体资源列表
    getMultimediaSelectPageList() {
      subapi._w.trainManage.getMultimediaSelectPageList({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data;
          rs.forEach((ele) => {
            arr.push({
              name: ele.title,
              id: ele.id,
            });
          });
          this.multimediaList = arr;
        }
      });
    },

    //获取考试列表
    getExamsSelectPageList() {
      subapi._w.trainManage.getExamsSelectPageList({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data;
          rs.forEach((ele) => {
            arr.push({
              name: ele.title,
              id: ele.id,
            });
          });
          this.examsList = arr;
        }
      });
    },

    //获取讲师列表
    getLecturerSelectPageList() {
      subapi._w.trainManage.getLecturerSelectPageList({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data;
          rs.forEach((ele) => {
            arr.push({
              name: ele.name,
              id: ele.id,
            });
          });
          this.lecturerList = arr;
        }
      });
    },

    //获取千人千面模板
    getListTemplate() {
      subapi._w.templateManage.getListTemplate({}).then((res) => {
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              label: ele.templateName,
              value: ele.id,
            });
          });
          this.templateList = arr;
        }
      });
    },

    // 分享图上传成功
    upShareImageSuccess(e) {
      this.form.shareOptions.shareImage = e;
    },

    // 海报图上传成功
    upPosterImageSuccess(e) {
      this.form.shareOptions.posterImage = e;
    },

    // 查看分享图示例
    seeShareImageConfig() {
      this.imgDialog = true;
      this.showImage = this.exampleImage.shareImage;
    },

    // 查看海报图示例
    seePosterImageConfig() {
      this.imgDialog = true;
      this.showImage = this.exampleImage.posterImage;
    },

    // 封面图上传成功
    upCoverImageSuccess(e) {
      this.form.coverImage = e;
    },

    // 查看封面图示例
    seeExampleCoverImage() {
      this.imgDialog = true;
      this.showImage = this.exampleImage.coverImage;
    },

    // 删除该小节
    delSubSection(index, subindex) {
      this.trainCourseSections[index].subSections.splice(subindex, 1);
      this.countSubSectionNumber();
      // 重新计算subNumber
      let len = this.trainCourseSections[index].subSections.length;
      if (len > 0) {
        this.trainCourseSections[index].subSections.forEach((ele, index) => {
          ele.subNumber = index + 1;
        });
      }
    },

    closeForm() {
      this.form.title = "";
      this.form.info = "";

      this.$emit("closeForm", true);
    },
  },
  components: {
    UpAvatar,
    formatDateTime,
    TemDialog,
    ExamDialog,
    LecturerDialog,
  },
};
</script>
  
<style scoped lang="scss">
.goods_main {
  padding: 0 28px;

  .title {
    padding: 10px 0;
  }

  .tab_header {
    padding-bottom: 15px;
    margin-bottom: 10px;
    border-bottom: 1px solid #dcdfe6;
  }

  .el-form-item {
    margin-bottom: 10px;
  }

  .container {
    padding: 20px 30px 0;
    background-color: #fff;
    height: calc(100vh - 130px);
    position: relative;

    .form_input {
      width: 80%;
    }

    .head {
      text-align: left;
      padding-right: 30px;
      margin-top: 20px;
      width: 100%;
      height: 80px;
      line-height: 64px;
      border-top: 1px solid #dcdfe6;
    }

    .footer {
      text-align: left;
      padding-right: 30px;
      margin-top: 20px;
      width: 100%;
      height: 80px;
      line-height: 64px;
      border-top: 1px solid #dcdfe6;
    }
  }
}
</style>
  