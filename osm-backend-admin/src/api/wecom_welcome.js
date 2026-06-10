import mrzzapiCM from '@/api/mrzzapiCommon'

export const getConfig = () => mrzzapiCM.getAjax('get', 'wecom.welcome/getConfig', {})
export const saveConfig = (data) => mrzzapiCM.getAjax('post', 'wecom.welcome/save', data)
export const deleteConfig = () => mrzzapiCM.getAjax('post', 'wecom.welcome/delete', {})
export const getSendLog = (params) => mrzzapiCM.getAjax('get', 'wecom.welcome/getSendLog', params)
