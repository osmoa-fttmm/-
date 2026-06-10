import subapi from '@/api/subapi'

export const login = (data) => {
  return subapi.user.login(data);
}

export const getInfo = (token) => {
  return subapi.user.getuserinfo({token:token});
}

export const logout = (token) => {
  return subapi.user.logout({token:token});
}
