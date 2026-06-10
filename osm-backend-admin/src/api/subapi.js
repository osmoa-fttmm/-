import subapiCM from './subapiCommon'
import subapi_w from './subapi_w'
import oss from './oss'

// 创建主API对象，合并多个子模块的功能
let subapi = {
	...subapi_w,
	...oss
}; 

let isTest = false; // 全局测试模式开关

// 继承服务器URL配置
subapi.serverURL = subapiCM.serverURL;

// 扩展用户相关功能
subapi.user={
	login:function(params){
		return subapiCM.login(params);	
	},
	getuserinfo:function(params){
		return new Promise(function(resolve,reject){
			if(isTest){
				let da = {}
				return resolve({err:0,data:da});
			}else{
  				return subapiCM.getAjax("post","permission/account/getDetail",params).then(resolve,reject);
			}
		})
	},
	logout:function(params){
		return new Promise(function(resolve,reject){
			return resolve({err:0});
		})
	}
}

// Vue实例管理
subapi.vm=null;
subapi.setVM=function(vm){
	subapi.vm=vm;
	window.tvm=vm;
}

subapi.subapiCM=subapiCM;

export default subapi;
