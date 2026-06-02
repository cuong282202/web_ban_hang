// Helper tải Google Identity Services và trigger popup đăng nhập.
// Trả về ID token (credential) để backend verify qua /api/auth/google.

const GIS_SRC = 'https://accounts.google.com/gsi/client'

let scriptPromise = null

const loadScript = () => {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'))
  if (window.google?.accounts?.id) return Promise.resolve()
  if (scriptPromise) return scriptPromise

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GIS_SRC}"]`)
    if (existing) {
      existing.addEventListener('load', () => resolve())
      existing.addEventListener('error', () => reject(new Error('Không tải được Google script')))
      return
    }
    const s = document.createElement('script')
    s.src = GIS_SRC
    s.async = true
    s.defer = true
    s.onload = () => resolve()
    s.onerror = () => reject(new Error('Không tải được Google script'))
    document.head.appendChild(s)
  })
  return scriptPromise
}

const makeCancelError = (msg = 'Đã huỷ đăng nhập Google') => {
  const err = new Error(msg)
  err.cancelled = true
  return err
}

// Mở popup đăng nhập Google và trả về credential (ID token JWT).
// Nếu user đóng tab/popup hoặc dismiss → reject với err.cancelled = true
// để caller có thể phân biệt với lỗi thật và xoá trạng thái loading lặng lẽ.
export const signInWithGoogle = async () => {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
  if (!clientId) {
    throw new Error('Chưa cấu hình VITE_GOOGLE_CLIENT_ID trong frontend/.env')
  }

  await loadScript()

  return new Promise((resolve, reject) => {
    let settled = false
    let popupOpened = false
    let focusGraceTimer = null

    const cleanup = () => {
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      if (focusGraceTimer) {
        clearTimeout(focusGraceTimer)
        focusGraceTimer = null
      }
      try { window.google?.accounts?.id?.cancel() } catch { /* noop */ }
    }

    const settleResolve = (v) => {
      if (settled) return
      settled = true
      cleanup()
      resolve(v)
    }
    const settleReject = (e) => {
      if (settled) return
      settled = true
      cleanup()
      reject(e)
    }

    // Khi popup Google mở, tab chính mất focus → blur fire.
    const onBlur = () => { popupOpened = true }

    // Khi popup đóng (cả khi đăng nhập xong lẫn khi user tắt tab),
    // tab chính lấy lại focus. Đợi grace 1.5s — nếu callback credential
    // chưa về thì coi như user đã huỷ.
    const onFocus = () => {
      if (!popupOpened || settled) return
      if (focusGraceTimer) clearTimeout(focusGraceTimer)
      focusGraceTimer = setTimeout(() => {
        settleReject(makeCancelError('Bạn đã đóng cửa sổ đăng nhập Google'))
      }, 1500)
    }

    window.addEventListener('blur', onBlur)
    window.addEventListener('focus', onFocus)

    try {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response?.credential) settleResolve(response.credential)
          else settleReject(new Error('Không nhận được credential từ Google'))
        },
        ux_mode: 'popup',
        auto_select: false,
        cancel_on_tap_outside: true,
      })

      window.google.accounts.id.prompt((notification) => {
        // One Tap không hiển thị được → fallback dựng button rồi click
        if (notification.isNotDisplayed?.() || notification.isSkippedMoment?.()) {
          const holder = document.createElement('div')
          holder.style.position = 'fixed'
          holder.style.top = '-9999px'
          document.body.appendChild(holder)
          try {
            window.google.accounts.id.renderButton(holder, { type: 'standard', theme: 'outline' })
          } catch (e) {
            settleReject(e)
            return
          }
          setTimeout(() => {
            const btn = holder.querySelector('div[role="button"]')
            if (btn) btn.click()
            else settleReject(new Error('Không mở được popup Google'))
          }, 100)
          return
        }
        // User đóng One Tap mà không chọn → coi như huỷ
        if (notification.isDismissedMoment?.()) {
          const reason = notification.getDismissedReason?.()
          if (reason && reason !== 'credential_returned') {
            settleReject(makeCancelError('Bạn đã huỷ đăng nhập Google'))
          }
        }
      })
    } catch (err) {
      settleReject(err)
    }
  })
}
