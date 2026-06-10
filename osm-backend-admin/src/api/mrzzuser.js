import mrzzapi from '@/api/mrzzapi'

export const login = (data) => {
  return mrzzapi.user.login(data);
}

export const getInfo = (token) => {
  return mrzzapi.user.getuserinfo({token:token});
}

export const logout = (token) => {
  return mrzzapi.user.logout({token:token});
}
