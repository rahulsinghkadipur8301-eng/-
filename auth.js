import { initializeApp, getApps } from 'firebase/app'
import {
  getAuth,
  signInAnonymously,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  onAuthStateChanged,
  signOut,
} from 'firebase/auth'

export function login(config, cb, language) {
  const app = getApps().length ? getApps()[0] : initializeApp(config)
  const auth = getAuth(app)
  auth.languageCode = language
  let captcha = null
  let result = null
  onAuthStateChanged(auth, cb)
  return {
    guest: () => signInAnonymously(auth),
    send: async phone => {
      if (captcha) {
        try { captcha.clear() } catch {}
      }
      captcha = new RecaptchaVerifier(auth, 'captcha', { size: 'normal' })
      result = await signInWithPhoneNumber(auth, phone, captcha)
    },
    confirm: async code => {
      if (!result) throw Object.assign(new Error('No verification session'), { code: 'auth/missing-verification-id' })
      return result.confirm(code)
    },
    leave: () => signOut(auth),
    clear: () => {
      if (captcha) {
        try { captcha.clear() } catch {}
        captcha = null
      }
    },
    currentUser: () => auth.currentUser,
  }
}
