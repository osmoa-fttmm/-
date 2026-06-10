/**
 * 敲蚌活动新增/编辑
 */
<template>
  <div class="activity-form-main">
    <div class="title">{{ isEdit ? '编辑活动' : '新增活动' }}</div>
    <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
      <div class="head">
        <el-button size="medium" @click="goBack" icon="el-icon-back" type="primary">返回活动列表</el-button>
      </div>

      <el-alert
        v-if="form.status == 2"
        title="该活动正在进行中，修改配置将立即影响参与用户"
        type="warning"
        show-icon
        :closable="false"
        style="margin-bottom: 16px"
      />

      <el-form
        ref="submitForm"
        :model="form"
        label-width="190px"
        :rules="formRules"
        :validate-on-rule-change="false"
        label-position="top"
        :disabled="isReadonly"
      >
        <!-- 基本信息 -->
        <div class="section-card">
          <div class="section-title">基本信息</div>
          <el-row>
            <el-col :span="13">
              <el-form-item label="活动名称" prop="title">
                <el-input size="small" v-model="form.title" class="form_input" placeholder="请输入活动名称" />
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="活动模式" prop="mode">
                <el-radio-group v-model="form.mode">
                  <el-radio :label="1">集卡模式</el-radio>
                  <el-radio :label="2">珍珠模式</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="活动时间" prop="start_time">
                <el-date-picker
                  v-model="dateRange"
                  type="datetimerange"
                  size="small"
                  range-separator="至"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                  value-format="yyyy-MM-dd HH:mm:ss"
                  class="form_input"
                  @change="onDateChange"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 图片配置 -->
        <div class="section-card">
          <div class="section-title">图片配置</div>
          <el-row>
            <el-col :span="13">
              <el-form-item label="背景图 (bg_image)">
                <UpAvatar :action="uploadAction" v-model="form.bg_image" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="蚌壳动画帧 (clam_images，共4张)">
                <div class="clam-images-row">
                  <div v-for="(img, idx) in clamImagesList" :key="idx" class="clam-img-item">
                    <UpAvatar :action="uploadAction" :value="img" @input="onClamImageChange(idx, $event)" />
                    <span class="clam-img-label">第{{ idx + 1 }}帧</span>
                  </div>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="引导手指GIF (click_gif)">
                <UpAvatar :action="uploadAction" v-model="form.click_gif" />
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="中奖GIF (card_image)">
                <UpAvatar :action="uploadAction" v-model="form.card_image" />
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="海报图 (poster_image)">
                <UpAvatar :action="uploadAction" v-model="form.poster_image" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="24">
              <el-form-item label="侧边按钮图">
                <div class="side-btn-row">
                  <div class="side-btn-item">
                    <span class="side-btn-label">动态 (trends)</span>
                    <UpAvatar :action="uploadAction" :value="sideBtnImages.trends" @input="onSideBtnChange('trends', $event)" />
                  </div>
                  <div class="side-btn-item">
                    <span class="side-btn-label">公告 (notice)</span>
                    <UpAvatar :action="uploadAction" :value="sideBtnImages.notice" @input="onSideBtnChange('notice', $event)" />
                  </div>
                  <div class="side-btn-item">
                    <span class="side-btn-label">蚌壳 (mussel)</span>
                    <UpAvatar :action="uploadAction" :value="sideBtnImages.mussel" @input="onSideBtnChange('mussel', $event)" />
                  </div>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 分享配置 -->
        <div class="section-card">
          <div class="section-title">分享配置</div>
          <el-row>
            <el-col :span="13">
              <el-form-item label="微信分享标题 (share_title)">
                <el-input size="small" v-model="form.share_title" class="form_input" placeholder="请输入微信分享标题" />
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="微信分享图 (share_image)">
                <UpAvatar :action="uploadAction" v-model="form.share_image" />
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="朋友圈分享标题 (share_timeline_title)">
                <el-input size="small" v-model="form.share_timeline_title" class="form_input" placeholder="请输入朋友圈分享标题" />
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="朋友圈分享图 (share_timeline_image)">
                <UpAvatar :action="uploadAction" v-model="form.share_timeline_image" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 音乐配置 -->
        <div class="section-card">
          <div class="section-title">音乐配置</div>
          <el-row>
            <el-col :span="13">
              <el-form-item label="默认敲击音乐 (music_id)">
                <el-select size="small" class="form_input" clearable v-model="form.music_id" placeholder="请选择默认敲击音乐">
                  <el-option v-for="ele in musicList" :key="ele.id" :label="ele.name" :value="ele.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="中奖音乐 (winning_music_id)">
                <el-select size="small" class="form_input" clearable v-model="form.winning_music_id" placeholder="请选择中奖音乐">
                  <el-option v-for="ele in musicList" :key="ele.id" :label="ele.name" :value="ele.id" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 活动规则 -->
        <div class="section-card">
          <div class="section-title">活动规则</div>
          <el-row>
            <el-col :span="18">
              <el-form-item label="活动规则 (rule)">
                <x-editor editorClass="multimediaRichText" v-model="form.rule" :isClear="isClear" ref="ruleEditorRef" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 集卡模式配置 -->
        <div class="section-card" v-if="form.mode === 1">
          <div class="section-title">集卡模式配置</div>
          <el-row>
            <el-col :span="13">
              <el-form-item label="是否开启敲击可获取卡片" required>
                <el-radio-group v-model="form.is_card">
                  <el-radio label="1">开启</el-radio>
                  <el-radio label="2">关闭</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="获取奖励最少敲击次数 (beat_min)" prop="beat_min">
                <el-input type="number" size="small" v-model="form.beat_min" class="form_input" placeholder="请输入最少敲击次数" />
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="获取奖励最多敲击次数 (beat_max)" prop="beat_max">
                <el-input type="number" size="small" v-model="form.beat_max" class="form_input" placeholder="请输入最多敲击次数" />
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="每日最多可获取卡片数量 (day_max_card_get)">
                <el-input type="number" size="small" v-model="form.day_max_card_get" class="form_input" placeholder="请输入每日最多卡片获取量" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="13">
              <el-form-item label="是否开启敲击可获取珍珠币" required>
                <el-radio-group v-model="form.is_integral">
                  <el-radio label="1">开启</el-radio>
                  <el-radio label="2">关闭</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="珍珠币最少获得数量 (score_min)">
                <el-input type="number" size="small" v-model="form.score_min" class="form_input" placeholder="请输入最少获得数量" />
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="珍珠币最多获得数量 (score_max)">
                <el-input type="number" size="small" v-model="form.score_max" class="form_input" placeholder="请输入最多获得数量" />
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="每日最多珍珠币获取量 (day_max_score_get)">
                <el-input type="number" size="small" v-model="form.day_max_score_get" class="form_input" placeholder="请输入每日最多珍珠币获取量" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="13">
              <el-form-item label="合成大福卡奖励珍珠币数量 (merge_rewards_number)">
                <el-input type="number" size="small" v-model="form.merge_rewards_number" class="form_input" placeholder="请输入合成大福卡奖励珍珠币数量" />
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="合成大福卡奖励次数限制 (merge_rewards_limit)">
                <el-input type="number" size="small" v-model="form.merge_rewards_limit" class="form_input" placeholder="请输入合成大福卡奖励次数限制" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="13">
              <el-form-item label="是否开启发放礼品奖励" required>
                <el-radio-group v-model="form.is_gift">
                  <el-radio label="1">开启</el-radio>
                  <el-radio label="2">关闭</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="13" v-if="form.is_gift === '1'">
              <el-form-item label="礼品清单 (gift_range)">
                <el-select filterable remote :remote-method="remoteGiftSearch" multiple size="small" class="form_input" clearable v-model="giftRangeArr" placeholder="请选择礼品清单">
                  <el-option v-for="ele in giftList" :key="ele.id" :label="ele.title" :value="ele.id" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 卡片管理 (集卡模式) -->
        <div class="section-card" v-if="form.mode === 1">
          <div class="section-title">卡片管理</div>
          <div style="margin-bottom: 12px">
            <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="openCardDialog(null)" v-if="!isReadonly">新增卡片</el-button>
          </div>
          <el-table :data="cardList" border size="small" style="width: 100%">
            <el-table-column label="卡片图片" width="100" align="center">
              <template slot-scope="scope">
                <img v-if="scope.row.picture" :src="scope.row.picture" style="max-height:60px;max-width:60px;object-fit:contain;" />
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="卡片名称" min-width="120" align="center" />
            <el-table-column prop="cardNumber" label="编号" width="80" align="center" />
            <el-table-column prop="remark" label="备注" min-width="120" align="center">
              <template slot-scope="scope">{{ scope.row.remark || '-' }}</template>
            </el-table-column>
            <el-table-column label="操作" width="160" align="center" v-if="!isReadonly">
              <template slot-scope="scope">
                <el-button size="mini" type="primary" plain round @click="openCardDialog(scope.row)">编辑</el-button>
                <el-button size="mini" type="danger" plain round @click="delCard(scope.row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 珍珠模式配置 -->
        <div class="section-card" v-if="form.mode === 2">
          <div class="section-title">珍珠模式配置</div>
          <el-row>
            <el-col :span="13">
              <el-form-item label="每N下出珍珠 (pearl_beat_count)" prop="pearl_beat_count">
                <el-input type="number" size="small" v-model="form.pearl_beat_count" class="form_input" placeholder="请输入每N下出珍珠" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="24">
              <el-form-item label="珍珠比例（白/金/黑）" prop="pearl_ratio">
                <div class="pearl-ratio-row">
                  <div class="pearl-ratio-item">
                    <span class="pearl-ratio-label">白珍珠</span>
                    <el-input type="number" size="small" v-model="form.pearl_white_ratio" placeholder="白" />
                  </div>
                  <span class="pearl-ratio-sep">:</span>
                  <div class="pearl-ratio-item">
                    <span class="pearl-ratio-label">金珍珠</span>
                    <el-input type="number" size="small" v-model="form.pearl_gold_ratio" placeholder="金" />
                  </div>
                  <span class="pearl-ratio-sep">:</span>
                  <div class="pearl-ratio-item">
                    <span class="pearl-ratio-label">黑珍珠</span>
                    <el-input type="number" size="small" v-model="form.pearl_black_ratio" placeholder="黑" />
                  </div>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="13">
              <el-form-item label="N白珍珠兑换1金珍珠 (pearl_merge_white)">
                <el-input type="number" size="small" v-model="form.pearl_merge_white" class="form_input" placeholder="请输入白珍珠兑换数" />
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="N金珍珠兑换1黑珍珠 (pearl_merge_gold)">
                <el-input type="number" size="small" v-model="form.pearl_merge_gold" class="form_input" placeholder="请输入金珍珠兑换数" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="13">
              <el-form-item label="每人最多抽奖次数 (lottery_max_times)">
                <el-input type="number" size="small" v-model="form.lottery_max_times" class="form_input" placeholder="请输入每人最多抽奖次数" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="抽奖所需珍珠数量">
                <div class="pearl-ratio-row">
                  <div class="pearl-ratio-item">
                    <span class="pearl-ratio-label">白珍珠</span>
                    <el-input type="number" size="small" v-model="form.lottery_need_white" placeholder="白" />
                  </div>
                  <div class="pearl-ratio-item">
                    <span class="pearl-ratio-label">金珍珠</span>
                    <el-input type="number" size="small" v-model="form.lottery_need_gold" placeholder="金" />
                  </div>
                  <div class="pearl-ratio-item">
                    <span class="pearl-ratio-label">黑珍珠</span>
                    <el-input type="number" size="small" v-model="form.lottery_need_black" placeholder="黑" />
                  </div>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="参与奖珍珠币 (participation_reward)">
                <el-input type="number" size="small" v-model="form.participation_reward" class="form_input" placeholder="请输入参与奖珍珠币" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="13">
              <el-form-item label="获取奖励最少敲击次数 (beat_min)" prop="beat_min">
                <el-input type="number" size="small" v-model="form.beat_min" class="form_input" placeholder="请输入最少敲击次数" />
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="获取奖励最多敲击次数 (beat_max)" prop="beat_max">
                <el-input type="number" size="small" v-model="form.beat_max" class="form_input" placeholder="请输入最多敲击次数" />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 奖品配置 (珍珠模式) -->
        <div class="section-card" v-if="form.mode === 2">
          <div class="section-title">奖品配置</div>
          <div style="margin-bottom: 12px" v-if="!isReadonly">
            <el-button size="mini" type="primary" icon="el-icon-circle-plus" @click="openPrizeDialog(null)">新增奖品</el-button>
          </div>
          <div class="probability-summary" v-if="prizeList.length > 0">
            <span>概率合计：</span>
            <span :style="{ color: totalProbability !== 100 ? '#F56C6C' : '#67C23A', fontWeight: 600 }">
              {{ totalProbability }}%
            </span>
            <span v-if="totalProbability !== 100" style="color: #F56C6C; margin-left: 4px;">（需为100%）</span>
            <span v-else style="color: #67C23A; margin-left: 4px;">（已达标）</span>
          </div>
          <el-table :data="prizeList" border size="small" style="width: 100%">
            <el-table-column prop="prize_level" label="等级" width="80" align="center">
              <template slot-scope="scope">
                <el-tag v-if="scope.row.prize_level === 1" type="danger" size="mini">一等奖</el-tag>
                <el-tag v-else-if="scope.row.prize_level === 2" type="warning" size="mini">二等奖</el-tag>
                <el-tag v-else-if="scope.row.prize_level === 3" size="mini">三等奖</el-tag>
                <el-tag v-else type="info" size="mini">参与奖</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="prize_name" label="奖品名称" min-width="150" align="center" />
            <el-table-column prop="prize_desc" label="描述" min-width="150" align="center" />
            <el-table-column label="关联礼品" min-width="150" align="center">
              <template slot-scope="scope">
                {{ getGiftName(scope.row.gift_id) || (scope.row.gift_id ? scope.row.gift_id : '-') }}
              </template>
            </el-table-column>
            <el-table-column label="库存 (总/剩余)" width="130" align="center">
              <template slot-scope="scope">
                <span v-if="scope.row.total_stock === -1">不限</span>
                <span v-else>{{ scope.row.total_stock }} / {{ scope.row.remaining_stock }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="probability" label="概率(%)" width="100" align="center" />
            <el-table-column label="操作" width="160" align="center" v-if="!isReadonly">
              <template slot-scope="scope">
                <el-button size="mini" type="primary" plain round @click="openPrizeDialog(scope.row)">编辑</el-button>
                <el-button size="mini" type="danger" plain round @click="delPrize(scope.row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 提交 -->
        <div class="footer" v-if="!isReadonly">
          <el-button type="success" size="medium" :loading="loading" @click="submitForm" icon="el-icon-check">
            {{ loading ? '提交中 ...' : '确 认 保 存' }}
          </el-button>
        </div>
      </el-form>
    </div>

    <!-- 奖品编辑弹窗 -->
    <el-dialog :title="prizeDialogTitle" :visible.sync="prizeDialogVisible" width="560px" :close-on-click-modal="false">
      <el-form ref="prizeForm" :model="prizeForm" :rules="prizeFormRules" label-width="120px" size="small">
        <el-form-item label="奖品等级" prop="prize_level">
          <el-select v-model="prizeForm.prize_level" placeholder="请选择奖品等级">
            <el-option label="一等奖" :value="1" />
            <el-option label="二等奖" :value="2" />
            <el-option label="三等奖" :value="3" />
            <el-option label="参与奖" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="奖品名称" prop="prize_name">
          <el-input v-model="prizeForm.prize_name" placeholder="请输入奖品名称" />
        </el-form-item>
        <el-form-item label="奖品描述">
          <el-input v-model="prizeForm.prize_desc" placeholder="请输入奖品描述" />
        </el-form-item>
        <el-form-item label="关联礼品" v-if="prizeForm.prize_level !== 4">
          <el-select v-model="prizeForm.gift_id" filterable remote :remote-method="remoteGiftSearch" clearable placeholder="请选择关联礼品">
            <el-option v-for="ele in giftList" :key="ele.id" :label="ele.title" :value="ele.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="总库存" prop="total_stock">
          <el-input type="number" v-model="prizeForm.total_stock" placeholder="参与奖填 -1 表示不限" />
        </el-form-item>
        <el-form-item label="剩余库存" prop="remaining_stock">
          <el-input type="number" v-model="prizeForm.remaining_stock" placeholder="参与奖填 -1 表示不限" :readonly="!!prizeForm.id" />
          <div v-if="prizeForm.id" style="font-size: 12px; color: #909399; line-height: 1.4;">编辑时剩余库存为只读，请通过修改总库存调整</div>
        </el-form-item>
        <el-form-item label="中奖概率(%)" prop="probability">
          <el-input type="number" v-model="prizeForm.probability" placeholder="请输入概率百分比" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input type="number" v-model="prizeForm.sort" placeholder="请输入排序值" />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button size="small" @click="prizeDialogVisible = false">取 消</el-button>
        <el-button size="small" type="primary" :loading="prizeLoading" @click="submitPrize">确 定</el-button>
      </div>
    </el-dialog>

    <!-- 卡片编辑弹窗 -->
    <el-dialog :title="cardDialogTitle" :visible.sync="cardDialogVisible" width="600px" :close-on-click-modal="false">
      <el-form ref="cardForm" :model="cardForm" :rules="cardFormRules" label-width="100px" size="small">
        <el-form-item label="卡片名称" prop="name">
          <el-input v-model="cardForm.name" placeholder="请输入卡片名称" />
        </el-form-item>
        <el-form-item label="卡片编码" prop="cardNumber">
          <el-input type="number" v-model="cardForm.cardNumber" placeholder="请输入编号（1、2、3类推）" />
        </el-form-item>
        <el-form-item label="主图" required>
          <UpAvatar :action="uploadAction" v-model="cardForm.picture" />
        </el-form-item>
        <el-form-item label="缩略图">
          <UpAvatar :action="uploadAction" v-model="cardForm.reducedPicture" />
        </el-form-item>
        <el-form-item label="静态图">
          <UpAvatar :action="uploadAction" v-model="cardForm.staticPicture" />
        </el-form-item>
        <el-form-item label="分享图">
          <UpAvatar :action="uploadAction" v-model="cardForm.sharePicture" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input type="textarea" :rows="2" v-model="cardForm.remark" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button size="small" @click="cardDialogVisible = false">取 消</el-button>
        <el-button size="small" type="primary" :loading="cardLoading" @click="submitCard">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import subapi from '@/api/subapi'
import UpAvatar from '@/xtcomponents/xtComps/xUpAvatar'
import xEditor from '@/xtcomponents/xtComps/xEditor'

export default {
  components: { UpAvatar, xEditor },
  data() {
    return {
      boxLoading: false,
      loading: false,
      isClear: false,
      isEdit: false,
      isReadonly: false,
      uploadAction: '',
      dateRange: [],
      musicList: [],
      giftList: [],
      giftRangeArr: [],
      clamImagesList: ['', '', '', ''],
      sideBtnImages: { trends: '', notice: '', mussel: '' },
      form: {
        id: '',
        title: '',
        mode: 1,
        status: 0,
        start_time: '',
        end_time: '',
        rule: '',
        bg_image: '',
        clam_images: '',
        side_btn_images: '',
        click_gif: '',
        card_image: '',
        poster_image: '',
        share_title: '',
        share_image: '',
        share_timeline_title: '',
        share_timeline_image: '',
        music_id: '',
        winning_music_id: '',
        // 集卡模式
        beat_min: 0,
        beat_max: 0,
        is_card: '1',
        is_integral: '1',
        score_min: 0,
        score_max: 0,
        day_max_card_get: 0,
        day_max_score_get: 0,
        merge_rewards_number: 0,
        merge_rewards_limit: 0,
        is_gift: '2',
        gift_range: null,
        // 珍珠模式
        pearl_beat_count: 10,
        pearl_white_ratio: 7,
        pearl_gold_ratio: 2,
        pearl_black_ratio: 1,
        pearl_merge_white: 5,
        pearl_merge_gold: 5,
        lottery_max_times: 1,
        lottery_need_white: 1,
        lottery_need_gold: 1,
        lottery_need_black: 1,
        participation_reward: 100
      },
      // 奖品
      prizeList: [],
      prizeDialogVisible: false,
      prizeDialogTitle: '新增奖品',
      prizeLoading: false,
      prizeForm: {
        id: '',
        activity_id: '',
        prize_level: 1,
        prize_name: '',
        prize_desc: '',
        gift_id: '',
        total_stock: 0,
        remaining_stock: 0,
        probability: '0',
        sort: 1
      },
      // 卡片
      cardList: [],
      cardDialogVisible: false,
      cardDialogTitle: '新增卡片',
      cardLoading: false,
      cardForm: {
        id: '',
        name: '',
        cardNumber: 0,
        picture: '',
        reducedPicture: '',
        staticPicture: '',
        sharePicture: '',
        remark: ''
      }
    }
  },
  computed: {
    totalProbability() {
      return this.prizeList.reduce((sum, item) => sum + (parseFloat(item.probability) || 0), 0)
    },
    formRules() {
      const beatMinValidator = (rule, value, callback) => {
        const v = Number(value)
        if (!v && v !== 0) return callback(new Error('请输入最少敲击次数'))
        if (!Number.isInteger(v) || v <= 0) return callback(new Error('必须为正整数'))
        callback()
      }
      const beatMaxValidator = (rule, value, callback) => {
        const v = Number(value)
        if (!v && v !== 0) return callback(new Error('请输入最多敲击次数'))
        if (!Number.isInteger(v) || v <= 0) return callback(new Error('必须为正整数'))
        const min = Number(this.form.beat_min)
        if (min > 0 && v < min) return callback(new Error('最多敲击次数不能小于最少敲击次数'))
        callback()
      }
      const rules = {
        title: [{ required: true, message: '请输入活动名称', trigger: 'blur' }],
        mode: [{ required: true, message: '请选择活动模式' }],
        start_time: [{ required: true, message: '请选择活动时间' }],
        beat_min: [{ required: true, validator: beatMinValidator, trigger: 'blur' }],
        beat_max: [{ required: true, validator: beatMaxValidator, trigger: 'blur' }]
      }
      if (this.form.mode === 2) {
        rules.pearl_beat_count = [{
          required: true,
          validator: (rule, value, callback) => {
            const v = Number(value)
            if (!v && v !== 0) return callback(new Error('请输入每N下出珍珠'))
            if (!Number.isInteger(v) || v <= 0) return callback(new Error('必须为正整数'))
            callback()
          },
          trigger: 'blur'
        }]
        rules.pearl_ratio = [{
          required: true,
          validator: (rule, value, callback) => {
            const w = Number(this.form.pearl_white_ratio)
            const g = Number(this.form.pearl_gold_ratio)
            const b = Number(this.form.pearl_black_ratio)
            if (isNaN(w) || isNaN(g) || isNaN(b)) return callback(new Error('请输入珍珠比例'))
            if (w < 0 || g < 0 || b < 0) return callback(new Error('比例不能为负数'))
            if (w + g + b <= 0) return callback(new Error('珍珠比例合计必须大于0'))
            callback()
          },
          trigger: 'blur'
        }]
      }
      return rules
    },
    prizeFormRules() {
      return {
        prize_level: [{ required: true, message: '请选择奖品等级' }],
        prize_name: [{ required: true, message: '请输入奖品名称', trigger: 'blur' }],
        total_stock: [{ required: true, message: '请输入总库存' }],
        remaining_stock: [{
          validator: (rule, value, callback) => {
            const remaining = Number(value)
            const total = Number(this.prizeForm.total_stock)
            if (total === -1) return callback() // 不限库存
            if (remaining > total) return callback(new Error('剩余库存不能大于总库存'))
            callback()
          },
          trigger: 'blur'
        }],
        probability: [{ required: true, message: '请输入概率' }]
      }
    },
    cardFormRules() {
      return {
        name: [{ required: true, message: '请输入卡片名称', trigger: 'blur' }],
        cardNumber: [{ required: true, message: '请输入卡片编码' }]
      }
    }
  },
  created() {
    this.uploadAction = this.$baseUrl + 'core/sys/upload'
    this.getMusicList()
    this.getGiftList()
    const { id, readonly } = this.$route.query
    if (id) {
      this.isEdit = true
      this.isReadonly = readonly === '1' || readonly === 1
      this.getDetail(id)
    }
  },
  methods: {
    goBack() {
      this.$router.push({ path: '/activityManage/clockInGame/activityList' })
    },
    onDateChange(val) {
      if (val && val.length === 2) {
        this.form.start_time = val[0]
        this.form.end_time = val[1]
      } else {
        this.form.start_time = ''
        this.form.end_time = ''
      }
    },
    onClamImageChange(idx, url) {
      this.$set(this.clamImagesList, idx, url)
    },
    onSideBtnChange(key, url) {
      this.$set(this.sideBtnImages, key, url)
    },
    getMusicList() {
      subapi._w.clockInGame.getMusicSelectList({}).then((res) => {
        if (res.err === 0 && res.data) {
          const list = res.data.list || res.data || []
          this.musicList = list.map(ele => ({ id: ele.id, name: ele.name }))
        }
      })
    },
    getGiftList(title) {
      subapi._w.muyuActivity.getGiftSelectList({ title: title || '' }).then((res) => {
        if (res.code === 1) {
          this.giftList = res.data || []
        }
      })
    },
    remoteGiftSearch(query) {
      this.getGiftList(query)
    },
    getGiftName(giftId) {
      if (!giftId) return ''
      const found = this.giftList.find(g => g.id === giftId)
      return found ? found.title : ''
    },
    getDetail(id) {
      this.boxLoading = true
      subapi._w.muyuActivity.getActivityDetail({ id }).then((res) => {
        this.boxLoading = false
        if (res.code === 1 && res.data) {
          const d = res.data
          // 基本信息
          Object.keys(this.form).forEach(key => {
            if (d[key] !== undefined && d[key] !== null) {
              this.form[key] = d[key]
            }
          })
          // 日期范围
          if (d.start_time && d.end_time) {
            this.dateRange = [d.start_time, d.end_time]
          }
          // clam_images: 后端已解码为数组，兼容字符串
          if (d.clam_images) {
            const arr = Array.isArray(d.clam_images) ? d.clam_images : (() => { try { return JSON.parse(d.clam_images) } catch (e) { return [] } })()
            this.clamImagesList = [arr[0] || '', arr[1] || '', arr[2] || '', arr[3] || '']
          }
          // side_btn_images: 后端已解码为对象，兼容字符串
          if (d.side_btn_images) {
            const obj = typeof d.side_btn_images === 'object' && !Array.isArray(d.side_btn_images) ? d.side_btn_images : (() => { try { return JSON.parse(d.side_btn_images) } catch (e) { return {} } })()
            this.sideBtnImages = {
              trends: obj.trends || '',
              notice: obj.notice || '',
              mussel: obj.mussel || ''
            }
          }
          // is_card / is_integral / is_gift 转字符串（避免 0 被 falsy 短路）
          this.form.is_card = d.is_card != null ? String(d.is_card) : '1'
          this.form.is_integral = d.is_integral != null ? String(d.is_integral) : '1'
          this.form.is_gift = d.is_gift != null ? String(d.is_gift) : '2'
          // gift_range
          if (d.gift_range) {
            const arr = d.gift_range.split(',').filter(Boolean)
            // 与 giftList[].id 类型对齐（后端可能返回字符串或数字 ID）
            this.giftRangeArr = arr
          }
          // 奖品列表
          if (d.prize_list && Array.isArray(d.prize_list)) {
            this.prizeList = d.prize_list
          }
          // 卡片列表（编辑模式才加载）
          this.loadCardList()
        } else {
          this.$message.error(res.msg || '获取详情失败')
        }
      }).catch(() => {
        this.boxLoading = false
      })
    },
    loadPrizeList() {
      if (!this.form.id) return
      subapi._w.muyuActivity.getPrizeList({ activityId: this.form.id }).then((res) => {
        if (res.code === 1) {
          this.prizeList = res.data || []
        }
      })
    },
    async submitForm() {
      try {
        await new Promise((resolve, reject) => {
          this.$refs.submitForm.validate((valid) => {
            if (valid) resolve()
            else reject(new Error('validate'))
          })
        })
      } catch (e) {
        this.$message.error('请填写必填项!')
        return
      }
      // 珍珠模式奖品概率校验
      if (this.form.mode === 2 && this.prizeList.length > 0) {
        if (this.totalProbability !== 100) {
          this.$message.error('奖品概率合计必须为100%，当前为' + this.totalProbability + '%')
          return
        }
      }
      // 进行中活动二次确认
      if (Number(this.form.status) === 2) {
        try {
          await this.$confirm('该活动正在进行中，修改配置将立即影响参与用户，确定要保存吗？', '提示', {
            type: 'warning'
          })
        } catch (e) {
          return
        }
      }
      {
        // 组装提交数据
        const obj = { ...this.form }
        // clam_images
        obj.clam_images = JSON.stringify(this.clamImagesList)
        // side_btn_images
        obj.side_btn_images = JSON.stringify(this.sideBtnImages)
        // gift_range
        if (this.form.mode === 1 && this.form.is_gift === '1') {
          obj.gift_range = this.giftRangeArr.join(',')
        }
        // 数值字段转数字
        const numFields = [
          'beat_min', 'beat_max', 'day_max_card_get', 'score_min', 'score_max',
          'day_max_score_get', 'merge_rewards_number', 'merge_rewards_limit',
          'pearl_beat_count', 'pearl_white_ratio', 'pearl_gold_ratio', 'pearl_black_ratio',
          'pearl_merge_white', 'pearl_merge_gold', 'lottery_max_times',
          'lottery_need_white', 'lottery_need_gold', 'lottery_need_black', 'participation_reward'
        ]
        numFields.forEach(f => {
          if (obj[f] !== undefined && obj[f] !== null && obj[f] !== '') {
            obj[f] = Number(obj[f])
          }
        })
        this.loading = true
        subapi._w.muyuActivity.addOrUpdateActivity(obj).then((res) => {
          this.loading = false
          if (res.code === 1) {
            this.$message.success(res.msg || '保存成功')
            if (!this.isEdit && res.data && res.data.id) {
              // 新增成功后跳到编辑模式
              this.form.id = res.data.id
              this.isEdit = true
              this.$router.replace({
                path: '/activityManage/clockInGame/activityForm',
                query: { id: res.data.id }
              })
            }
          } else {
            this.$message.error(res.msg || '保存失败')
          }
        }).catch(() => {
          this.loading = false
        })
      }
    },
    // 奖品弹窗
    openPrizeDialog(row) {
      if (!row && !this.form.id) {
        this.$message.warning('请先保存活动后再新增奖品')
        return
      }
      if (row) {
        this.prizeDialogTitle = '编辑奖品'
        this.prizeForm = { ...row }
      } else {
        this.prizeDialogTitle = '新增奖品'
        this.prizeForm = {
          id: '',
          activity_id: this.form.id,
          prize_level: 1,
          prize_name: '',
          prize_desc: '',
          gift_id: '',
          total_stock: 0,
          remaining_stock: 0,
          probability: '0',
          sort: 1
        }
      }
      this.prizeDialogVisible = true
      this.$nextTick(() => {
        if (this.$refs.prizeForm) {
          this.$refs.prizeForm.clearValidate()
        }
      })
    },
    submitPrize() {
      this.$refs.prizeForm.validate((valid) => {
        if (!valid) return
        this.prizeLoading = true
        const params = { ...this.prizeForm }
        params.activity_id = this.form.id
        params.total_stock = Number(params.total_stock)
        params.remaining_stock = Number(params.remaining_stock)
        params.sort = Number(params.sort) || 1
        subapi._w.muyuActivity.addOrUpdatePrize(params).then((res) => {
          this.prizeLoading = false
          if (res.code === 1) {
            this.$message.success(res.msg || '保存成功')
            this.prizeDialogVisible = false
            this.loadPrizeList()
          } else {
            this.$message.error(res.msg || '保存失败')
          }
        }).catch(() => {
          this.prizeLoading = false
        })
      })
    },
    delPrize(id) {
      this.$confirm('确定删除该奖品？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        subapi._w.muyuActivity.deletePrize({ id }).then((res) => {
          if (res.code === 1) {
            this.$message.success('删除成功')
            this.loadPrizeList()
          } else {
            this.$message.error(res.msg || '删除失败')
          }
        }).catch(() => { this.$message.error('操作失败，请重试') })
      }).catch(() => {})
    },
    // ============= 卡片管理 =============
    loadCardList() {
      subapi._w.clockInGame.getCardPageList({ currpage: 1, pagesize: 999 }).then((res) => {
        if (res.err === 0 && res.data) {
          this.cardList = res.data.list || []
        }
      })
    },
    openCardDialog(row) {
      if (row) {
        this.cardDialogTitle = '编辑卡片'
        this.cardLoading = true
        subapi._w.clockInGame.getCardDetail({ id: row.id }).then((res) => {
          this.cardLoading = false
          if (res.err === 0 && res.data) {
            this.cardForm = {
              id: res.data.id || row.id,
              name: res.data.name || '',
              cardNumber: res.data.cardNumber || 0,
              picture: res.data.picture || '',
              reducedPicture: res.data.reducedPicture || '',
              staticPicture: res.data.staticPicture || '',
              sharePicture: res.data.sharePicture || '',
              remark: res.data.remark || ''
            }
            this.cardDialogVisible = true
            this.$nextTick(() => {
              if (this.$refs.cardForm) this.$refs.cardForm.clearValidate()
            })
          } else {
            this.$message.error(res.msg || '获取卡片详情失败')
          }
        }).catch(() => {
          this.cardLoading = false
          this.$message.error('获取卡片详情失败')
        })
      } else {
        this.cardDialogTitle = '新增卡片'
        this.cardForm = {
          id: '',
          name: '',
          cardNumber: 0,
          picture: '',
          reducedPicture: '',
          staticPicture: '',
          sharePicture: '',
          remark: ''
        }
        this.cardDialogVisible = true
        this.$nextTick(() => {
          if (this.$refs.cardForm) this.$refs.cardForm.clearValidate()
        })
      }
    },
    submitCard() {
      this.$refs.cardForm.validate((valid) => {
        if (!valid) return
        this.cardLoading = true
        const params = { ...this.cardForm }
        params.cardNumber = Number(params.cardNumber) || 0
        subapi._w.clockInGame.addOrUpCard(params).then((res) => {
          this.cardLoading = false
          if (res.err === 0) {
            this.$message.success(res.msg || '保存成功')
            this.cardDialogVisible = false
            this.loadCardList()
          } else {
            this.$message.error(res.msg || '保存失败')
          }
        }).catch(() => {
          this.cardLoading = false
        })
      })
    },
    delCard(id) {
      this.$confirm('确定删除该卡片？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        subapi._w.clockInGame.deleteCard({ id }).then((res) => {
          if (res.err === 0) {
            this.$message.success('删除成功')
            this.loadCardList()
          } else {
            this.$message.error(res.msg || '删除失败')
          }
        }).catch(() => { this.$message.error('操作失败，请重试') })
      }).catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.activity-form-main {
  padding: 0 14px;

  .title {
    padding-top: 10px;
    padding-bottom: 10px;
    font-size: 16px;
    font-weight: 500;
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
      margin-bottom: 20px;
      width: 100%;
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

  .section-card {
    margin-bottom: 16px;
    padding: 16px;
    box-shadow: rgba(0, 0, 0, 0.08) 0px 1px 4px;
    border-radius: 4px;

    .section-title {
      font-size: 15px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 14px;
      padding-bottom: 8px;
      border-bottom: 1px solid #ebeef5;
    }
  }

  .clam-images-row {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;

    .clam-img-item {
      text-align: center;

      .clam-img-label {
        display: block;
        margin-top: 4px;
        font-size: 12px;
        color: #909399;
      }
    }
  }

  .side-btn-row {
    display: flex;
    gap: 24px;
    flex-wrap: wrap;

    .side-btn-item {
      text-align: center;

      .side-btn-label {
        display: block;
        margin-bottom: 4px;
        font-size: 12px;
        color: #606266;
      }
    }
  }

  .pearl-ratio-row {
    display: flex;
    align-items: center;
    gap: 8px;

    .pearl-ratio-item {
      width: 120px;

      .pearl-ratio-label {
        display: block;
        margin-bottom: 4px;
        font-size: 12px;
        color: #606266;
      }
    }

    .pearl-ratio-sep {
      font-size: 18px;
      font-weight: 600;
      color: #909399;
      padding-top: 18px;
    }
  }

  .probability-summary {
    padding: 8px 12px;
    margin-bottom: 12px;
    background: #fafafa;
    border-radius: 4px;
    font-size: 14px;
    color: #606266;
  }

  .el-form-item {
    margin-bottom: 12px;
  }
}
</style>
