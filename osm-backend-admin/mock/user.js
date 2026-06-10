
const tokens = {
  sup: {
    token: 'sup-token'
  },
  admin: {
    token: 'admin-token'
  },
  manage: {
    token: 'manage-token'
  },
  editor: {
    token: 'editor-token'
  },
  editor2: {
    token: 'editor2-token'
  }
}

const users = {
  'sup-token': {
    roles: '5,5_1,100,1007,1008,1009,1010'.split(','),
    introduction: '超级管理员',
    avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
    name: '超级管理员'
  },
  'admin-token': {
    roles: '100,1002,1006'.split(','),
    introduction: '管理员',
    avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
    name: '管理员'
  },
  'manage-token': {
    roles: '1,4,5,6,601,602,603,604,605,606,7,701,702,703,704,705,9,901,902,100,1001,1002,1003,1004,1005'.split(','),
    introduction: '园长',
    avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
    name: '园长'
  },
  'editor-token': {
    roles: '2,5,6,607,608,609,610,611,612,8,801,802,100,1001'.split(','),
    introduction: '保健老师',
    avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
    name: '保健老师'
  },
  'editor2-token': {
    roles: '3,4,5,6,613,614,615,616,8,803,804,9,901,100,1001'.split(','),
    introduction: '保教教师',
    avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
    name: '保教教师'
  }
}

export default [
  // user login
  {
    url: '/user/login',
    type: 'post',
    response: config => {
      const { username } = config.body
      const token = tokens[username]

      // mock error
      if (!token) {
        return {
          code: 60204,
          message: '账号或密码错误'
        }
      }

      return {
        code: 20000,
        data: token
      }
    }
  },

  // get user info
  {
    url: '/user/info\.*',
    type: 'get',
    response: config => {
      const { token } = config.query
      const info = users[token]

      // mock error
      if (!info) {
        return {
          code: 50008,
          message: 'Login failed, unable to get user details.'
        }
      }

      return {
        code: 20000,
        data: info
      }
    }
  },

  // user logout
  {
    url: '/user/logout',
    type: 'post',
    response: _ => {
      return {
        code: 20000,
        data: 'success'
      }
    }
  }
]
