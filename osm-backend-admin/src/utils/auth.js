import Cookies from 'js-cookie'

const TokenKey = 'Admin-Token'
const TokenKey2 = 'Mrzz-Token'

export function getToken() {
  return Cookies.get(TokenKey)
}

export function setToken(token) {
  return Cookies.set(TokenKey, token)
}

export function removeToken() {
  return Cookies.remove(TokenKey)
}

export function getMrzzToken() {
  return Cookies.get(TokenKey2)
}

export function setMrzzToken(token) {
  return Cookies.set(TokenKey2, token)
}

export function removeMrzzToken() {
  return Cookies.remove(TokenKey2)
}


