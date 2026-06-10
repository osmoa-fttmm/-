/**
 * 珍珠蚌配置配置
 */
<template>
  <div class="userTag_main">
    <div class="title">游戏基础配置</div>
    <div>
      <div class="container" v-loading="boxLoading" :style="{ 'overflow-y': boxLoading ? 'hidden' : 'auto' }">
        <el-form ref="submitForm" :model="form" label-width="190px" :rules="formRules" :validate-on-rule-change="false" label-position="top">
          <el-row>
            <div style="margin-bottom: 10px;display: inline-block;margin-top: 20px;
                  box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px;
                  padding: 10px;
                  width:60%;">
              <el-col :span="13">
                <el-form-item label="是否开启敲击可获取卡片" required>
                  <el-radio-group v-model="form.isCard">
                    <el-radio :label="1">开启</el-radio>
                    <el-radio :label="2">关闭</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="13">
                <el-form-item label="获取奖励敲击区间：最少敲击次数" prop="beatMin">
                  <el-input type="number" size="small" v-model="form.beatMin" class="form_input" placeholder="请输入最少敲击次数">
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="13">
                <el-form-item label="获取奖励敲击区间：最多敲击次数" prop="beatMax">
                  <el-input type="number" size="small" v-model="form.beatMax" class="form_input" placeholder="请输入最多敲击次数">
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="13">
                <el-form-item label="每日最多可获取卡片数量" prop="dayMaxCardGet">
                  <el-input type="number" size="small" v-model="form.dayMaxCardGet" class="form_input" placeholder="请输入每日最多卡片获取量">
                  </el-input>
                </el-form-item>
              </el-col>
            </div>
            <div style="margin-bottom: 10px;display: inline-block;margin-top: 20px;
                  box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px;
                  padding: 10px;
                  width:60%;">
              <el-col :span="13">
                <el-form-item label="是否开启敲击可获取珍珠币" required>
                  <el-radio-group v-model="form.isIntegral">
                    <el-radio :label="1">开启</el-radio>
                    <el-radio :label="2">关闭</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="13">
                <el-form-item label="获取珍珠币区间：最少获得数量" prop="scoreMin">
                  <el-input type="number" size="small" v-model="form.scoreMin" class="form_input" placeholder="请输入最少获得数量">
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="13">
                <el-form-item label="获取珍珠币区间：最多获得数量" prop="scoreMax">
                  <el-input type="number" size="small" v-model="form.scoreMax" class="form_input" placeholder="请输入最多获得数量">
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="13">
                <el-form-item label="每日最多珍珠币获取量" prop="dayMaxScoreGet">
                  <el-input type="number" size="small" v-model="form.dayMaxScoreGet" class="form_input" placeholder="请输入每日最多珍珠币获取量">
                  </el-input>
                </el-form-item>
              </el-col>
            </div>
            <div style="margin-bottom: 10px;display: inline-block;margin-top: 20px;
                  box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px;
                  padding: 10px;
                  width:60%;">
              <el-col :span="13">
                <el-form-item label="合成大福卡奖励珍珠币数量" prop="mergeRewardsNumber">
                  <el-input type="number" size="small" v-model="form.mergeRewardsNumber" class="form_input" placeholder="请输入合成大福卡奖励珍珠币数量">
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="13">
                <el-form-item label="合成大福卡奖励次数限制" prop="mergeRewardsLimit">
                  <el-input type="number" size="small" v-model="form.mergeRewardsLimit" class="form_input" placeholder="请输入合成大福卡奖励次数限制">
                  </el-input>
                </el-form-item>
              </el-col>
            </div>
            <div style="margin-bottom: 10px;display: inline-block;margin-top: 20px;
                  box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px;
                  padding: 10px;
                  width:60%;">
              <el-col :span="13">
                <el-form-item label="是否开启发放礼品奖励" required>
                  <el-radio-group v-model="form.isGift" >
                    <el-radio :label="1">开启</el-radio>
                    <el-radio :label="2">关闭</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="13" v-if="form.isGift == 1">
                <el-form-item label="礼品清单" prop="giftRange">
                  <el-col :span="8">
                    <el-select filterable multiple size="small" class="w100" clearable v-model="form.giftRange" placeholder="请选择礼品清单">
                      <el-option v-for="ele in prizeList" :key="ele.id" :label="ele.name" :value="ele.id">
                      </el-option>
                    </el-select>
                  </el-col>
                </el-form-item>
              </el-col>
            </div>
            <div style="margin-bottom: 10px;display: inline-block;margin-top: 20px;
                  box-shadow: rgba(0, 0, 0, 0.16) 0px 1px 4px;
                  padding: 10px;
                  width:60%;">
              <el-col :span="13">
                <el-form-item label="默认敲击音乐" prop="musicId">
                  <el-col :span="8">
                    <el-select size="small" class="w100" clearable v-model="form.musicId" placeholder="请选择默认敲击音乐">
                      <el-option v-for="ele in musicList" :key="ele.id" :label="ele.name" :value="ele.id">
                      </el-option>
                    </el-select>
                  </el-col>
                </el-form-item>
              </el-col>
              <el-col :span="13">
                <el-form-item label="中奖音乐" prop="winningMusicId">
                  <el-col :span="8">
                    <el-select size="small" class="w100" clearable v-model="form.winningMusicId" placeholder="请选择中奖音乐">
                      <el-option v-for="ele in musicList" :key="ele.id" :label="ele.name" :value="ele.id">
                      </el-option>
                    </el-select>
                  </el-col>
                </el-form-item>
              </el-col>
            </div>
            <el-col :span="13">
              <el-form-item label="活动规则" prop="rule">
                <template>
                  <x-editor editorClass="multimediaRichText" v-model="form.rule" :isClear="isClear" ref="problemAnalysisRef"></x-editor>
                </template>
              </el-form-item>
            </el-col>
            <el-col :span="13">
              <el-form-item label="备注" prop="remark">
                <el-input type="textarea" :rows="2" size="small" v-model="form.remark" class="form_input" placeholder="请输入备注">
                </el-input>
              </el-form-item>
            </el-col>

          </el-row>
          <div class="footer">
            <el-button type="success" size="medium" :loading="loading" @click="submitForm" icon="el-icon-plus">
              {{ loading ? "提交中 ..." : "确 认 保 存" }}
            </el-button>
          </div>
        </el-form>
      </div>
    </div>
  </div>

</template>

<script>
import subapi from "@/api/subapi";
import { formatDateTime } from "@/utils/utils.js";
import xEditor from "@/xtcomponents/xtComps/xEditor";

export default {
  components: {
    xEditor,
  },
  data() {
    return {
      routeData: { name: "activityManage_clockInGame_index" },
      loading: false,
      boxLoading: false,
      form: {
        id: "",
        beatMin: 0,
        beatMax: 0,
        dayMaxCardGet: 0,
        scoreMax: 0,
        scoreMin: 0,
        dayMaxScoreGet: 0,
        isCard: 1,
        isIntegral: 1,
        remark: "",
        musicId: "",
        rule: "",
        winningMusicId: "",
        mergeRewardsNumber: 0,
        mergeRewardsLimit: 0,
        isGift: 2,
        giftRange: [],
      },
      musicList: [],
      isClear: false,
      prizeList: [],
    };
  },
  computed: {
    formRules() {
      return {
        beatMin: [{ required: true, message: "请输入最少敲击次数" }],
        beatMax: [{ required: true, message: "请输入最多敲击次数" }],
        dayMaxCardGet: [{ required: true, message: "请输入每日最多卡片获得数量" },],
        scoreMin: [{ required: true, message: "请输入最少获得数量" }],
        scoreMax: [{ required: true, message: "请输入最多获得数量" }],
        dayMaxScoreGet: [{ required: true, message: "请输入每日最多珍珠币获得数量" },],
        musicId: [{ required: true, message: "请选择默认音乐" }],
        winningMusicId: [{ required: true, message: "请选择中奖音乐" }],
        rule: [{ required: true, message: "请输入活动规则" }],
        mergeRewardsNumber: [{ required: true, message: "请输入合成大福卡奖励珍珠币数量" }],
        mergeRewardsLimit: [{ required: true, message: "请输入合成大福卡奖励次数限制" }],
      };
    },
  },
  created() {
    this.getDatas();
    this.getMusicSelectList();
    this.getPrizeSelectList();
  },
  methods: {
    
        //获取奖品信息
        getPrizeSelectList() {

let giftType = '1'
subapi._w.giftManage.getmyGiftSelectList({giftType}).then((res) => {
    if (res.err === 0) {
        let arr = [];
        let rs = res.data;
        rs.forEach((ele) => {
            arr.push({
                name: ele.name,
                id: ele.id,
            });
        });
        this.prizeList = arr;
    }
});
},
    // 获取音乐
    getMusicSelectList() {
      console.log("获取音乐");
      subapi._w.clockInGame.getMusicSelectList({}).then((res) => {
        console.log(res);
        if (res.err === 0) {
          let arr = [];
          let rs = res.data.list;
          rs.forEach((ele) => {
            arr.push({
              name: ele.name,
              id: ele.id,
            });
          });
          this.musicList = arr;
        }
      });
    },
    //分页获取规格列表
    getDatas() {
      this.$store.commit("user/SET_TABLELOADING", true);
      subapi._w.clockInGame
        .getClockInConfigDetail(this.pageOpitons)
        .then((res) => {
          if (res.err === 0) {
            this.$store.commit("user/SET_TABLELOADING", false);
            let rs = res;
            if (rs.data == null) {
              // 初始化 全部设置为
              this.form.beatMin = 0;
              this.form.beatMax = 0;
              this.form.dayMaxCardGet = 0;
              this.form.scoreMax = 0;
              this.form.scoreMin = 0;
              this.form.dayMaxScoreGet = 0;
              this.form.isCard = 1;
              this.form.isIntegral = 1;
              this.form.remark = "";
              this.form.musicId = "";
              this.form.rule = "";
              this.form.winningMusicId = "";
              this.form.mergeRewardsNumber = 0;
              this.form.mergeRewardsLimit = 0;
              this.form.isGift = 2;
              this.form.giftRange = "";
            } else {
              this.form.id = rs.data.id;
              this.form.beatMin = parseInt(rs.data.beatMin);
              this.form.beatMax = parseInt(rs.data.beatMax);
              this.form.dayMaxCardGet = parseInt(rs.data.dayMaxCardGet);
              this.form.scoreMax = parseInt(rs.data.scoreMax);
              this.form.scoreMin = parseInt(rs.data.scoreMin);
              this.form.dayMaxScoreGet = parseInt(rs.data.dayMaxScoreGet);
              this.form.isCard = parseInt(rs.data.isCard);
              this.form.isIntegral = parseInt(rs.data.isIntegral);
              this.form.remark = rs.data.remark;
              this.form.musicId = rs.data.musicId;
              this.form.rule = rs.data.rule;
              this.form.winningMusicId = rs.data.winningMusicId;
              this.form.mergeRewardsNumber = parseInt(rs.data.mergeRewardsNumber);
              this.form.mergeRewardsLimit = parseInt(rs.data.mergeRewardsLimit);
              this.form.isGift =rs.data.isGift ? parseInt(rs.data.isGift) : 2;
              // giftRange xx,xx转换为数组
              let giftRange = rs.data.giftRange;
              if (giftRange) {
                let giftRangeArr = giftRange.split(",");
                this.form.giftRange = giftRangeArr;
              }
            }
          }
        });
    },
    // 提交表单
    submitForm() {
      this.$refs.submitForm.validate((valid) => {
        if (valid) {
          // 如果开启礼品奖励，必须选择礼品清单
          if (this.form.isGift == 1 && this.form.giftRange.length == 0) {
            this.$message.error("请选择礼品清单");
            return;
          }

          let obj = {};
          if (this.form.id) {
            obj.id = this.form.id;
          }
          obj.beatMin = this.form.beatMin;
          obj.beatMax = this.form.beatMax;
          obj.dayMaxCardGet = this.form.dayMaxCardGet;
          obj.scoreMax = this.form.scoreMax;
          obj.scoreMin = this.form.scoreMin;
          obj.dayMaxScoreGet = this.form.dayMaxScoreGet;
          obj.isCard = this.form.isCard;
          obj.isIntegral = this.form.isIntegral;
          obj.remark = this.form.remark;
          obj.musicId = this.form.musicId;
          obj.rule = this.form.rule;
          obj.winningMusicId = this.form.winningMusicId;
          obj.mergeRewardsNumber = this.form.mergeRewardsNumber;
          obj.mergeRewardsLimit = this.form.mergeRewardsLimit;
          obj.isGift = this.form.isGift;
          obj.giftRange = this.form.giftRange.join(",");
          this.loading = true;
          subapi._w.clockInGame.addOrUpClockInConfig(obj).then((res) => {
            if (res.err === 0) {
              this.$message.success(res.msg);
              this.getDatas();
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
    closeForm(ref) {
      this.$refs[ref].resetFields();
    },
    formatDateTime,
  },
};
</script>
<style lang="scss" scoped>
.userTag_main {
  padding: 0 14px;
  .add-button {
    width: 30%;
    margin: 0 10px;
    height: 100%;
    background: #fff;
    border: 1px solid #ebeef5;
    border-radius: 4px;
    color: #409eff;
    font-size: 20px;
    padding: 10px 0;
    text-align: center;
    cursor: pointer;
  }
  .title {
    padding-top: 10px;
    padding-bottom: 10px;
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
