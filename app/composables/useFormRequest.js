import {
  RU_PHONE_PLACEHOLDER,
  deleteRuPhoneDigits,
  digitsFromPhone,
  formatRuPhone,
  formatRuPhoneDigits,
  isCompleteRuPhone,
  normalizeRuPhoneDigits,
} from '~/utils/ruPhoneMask'

export function useFormRequest({ withName = true } = {}) {
  const config = useRuntimeConfig()
  const store = useCounterStore()

  const name = ref('')
  const phone = ref('')
  const consent = ref(false)
  const error = ref('')
  const sending = ref(false)

  function setPhoneValue(event, value, caret) {
    phone.value = value
    const input = event?.target
    if (!input) return

    input.value = value
    if (typeof caret === 'number') {
      nextTick(() => {
        input.setSelectionRange(caret, caret)
      })
    }
  }

  function applyPhoneMask(event, rawValue) {
    setPhoneValue(event, formatRuPhone(rawValue))
  }

  function applyPhoneDeletion(event, key) {
    const input = event.target
    const result = deleteRuPhoneDigits(
      phone.value || input.value,
      input.selectionStart,
      input.selectionEnd,
      key,
    )
    setPhoneValue(event, result.value, result.caret)
  }

  function onPhoneInput(event) {
    const inputType = event.inputType || ''

    if (inputType.startsWith('delete')) {
      const prevDigits = digitsFromPhone(phone.value)
      const rawDigits = digitsFromPhone(event.target.value)

      if (event.target.value === phone.value) return

      if (rawDigits.length >= prevDigits.length && prevDigits) {
        applyPhoneDeletion(event, inputType.includes('Forward') ? 'Delete' : 'Backspace')
        return
      }

      setPhoneValue(event, formatRuPhoneDigits(rawDigits), event.target.selectionStart)
      return
    }

    applyPhoneMask(event, event.target.value)
  }

  function onPhoneFocus(event) {
    if (!phone.value) {
      applyPhoneMask(event, '7')
    }
  }

  function onPhoneBlur(event) {
    const digits = normalizeRuPhoneDigits(phone.value)
    if (!digits || digits === '7') {
      phone.value = ''
      if (event?.target) event.target.value = ''
    }
  }

  function onPhoneKeydown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return

    const allowed = [
      'Backspace',
      'Delete',
      'Tab',
      'Escape',
      'Enter',
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
      'Home',
      'End',
    ]

    if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault()
      applyPhoneDeletion(event, event.key)
      return
    }

    if (allowed.includes(event.key)) return
    if (!/^\d$/.test(event.key)) event.preventDefault()
  }

  function currentPageUrl() {
    if (import.meta.client) return window.location.href
    return ''
  }

  async function submit() {
    error.value = ''

    if (!phone.value || normalizeRuPhoneDigits(phone.value) === '7') {
      error.value = 'Укажите номер телефона'
      return false
    }

    if (!isCompleteRuPhone(phone.value)) {
      error.value = 'Введите номер телефона полностью'
      return false
    }

    if (!consent.value) {
      error.value = 'Подтвердите согласие с пользовательским соглашением и политикой конфиденциальности'
      return false
    }

    if (sending.value) return false

    sending.value = true

    try {
      await $fetch(`${config.public.strapiUrl}/api/forms-requests`, {
        method: 'POST',
        body: {
          data: {
            name: withName ? name.value.trim() : '',
            phone: phone.value,
            url_page: currentPageUrl(),
          },
        },
      })

      name.value = ''
      phone.value = ''
      consent.value = false
      store.openModal('success')
      return true
    } catch {
      error.value = 'Не удалось отправить заявку. Попробуйте ещё раз'
      return false
    } finally {
      sending.value = false
    }
  }

  return {
    name,
    phone,
    consent,
    error,
    sending,
    phonePlaceholder: RU_PHONE_PLACEHOLDER,
    onPhoneInput,
    onPhoneFocus,
    onPhoneBlur,
    onPhoneKeydown,
    submit,
  }
}
