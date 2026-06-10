<template>
  <div>
    <UpAvatar :useOss="true" :value="imageUrl" />
    <UpImgs :useOss="true" :limit="limit" :value="imgList" />
    <SingleVideo :useOss="true" :value="videoUrl" />
    <UpVideo :useOss="true" :limit="limit" :value="videoList" />
  </div>
</template>

<script>
import UpAvatar from "@/xtcomponents/xtComps/xUpAvatar";
import UpImgs from "@/xtcomponents/xtComps/xUpImgs";
import SingleVideo from "@/xtcomponents/xtComps/SingleVideo";
import UpVideo from "@/xtcomponents/xtComps/xUpVideo";

export default {
  name: 'OssUploadTest',
  components: { UpAvatar, UpImgs, SingleVideo, UpVideo },
  data(){
    return {
      imageUrl:"",
      imgList: [],
      videoUrl:"",
      videoList: [],
      limit:3
    }
  },
  methods: {
    
  }
}
</script>
