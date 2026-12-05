// Checks for the public forms, so visitors get a clear message instead of a failed send.
// The database has matching limits (see supabase/migrations), these just catch them first.

// Australian numbers: mobiles (04..), landlines (02/03/07/08), 1300/1800, or +61 versions.
// Overseas numbers starting with + are allowed if they have 8 to 15 digits.
export function checkPhone(raw) {
  const value = (raw || '').trim()
  if (!value) return 'Please enter your phone number so we can call you.'
  if (/[^\d\s()+-]/.test(value)) return 'Your phone number can only contain numbers, spaces and a leading +.'
  const digits = value.replace(/\D/g, '')
  if (value.startsWith('+')) {
    if (digits.startsWith('61')) {
      const local = '0' + digits.slice(2)
      if (/^0[2-478]\d{8}$/.test(local)) return ''
      return 'That +61 number doesn’t look right. It should have 9 digits after +61, like +61 412 345 678.'
    }
    if (digits.length >= 8 && digits.length <= 15) return ''
    return 'That phone number doesn’t look right. Please check it and try again.'
  }
  if (/^04\d{8}$/.test(digits)) return ''
  if (/^0[2378]\d{8}$/.test(digits)) return ''
  if (/^1[38]00\d{6}$/.test(digits) || /^13\d{4}$/.test(digits)) return ''
  if (digits.startsWith('04')) return `Mobile numbers have 10 digits, like 0412 345 678. You entered ${digits.length}.`
  if (digits.startsWith('0') && digits.length !== 10) return `Australian numbers have 10 digits including the area code, like 07 3123 4567. You entered ${digits.length}.`
  return 'Please enter an Australian phone number, like 0412 345 678, or include the country code (for example +64).'
}

export function checkEmail(raw) {
  const value = (raw || '').trim()
  if (!value) return 'Please enter your email address.'
  if (value.length > 254) return 'That email address is too long.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'That email address doesn’t look right. Check it’s in the form name@example.com.'
  return ''
}

export function checkText(raw, label, { min = 1, max }) {
  const value = (raw || '').trim()
  if (value.length < min) return min === 1 ? `Please enter your ${label}.` : `Your ${label} needs at least ${min} characters.`
  if (max && value.length > max) return `Your ${label} is too long. Please keep it under ${max} characters.`
  return ''
}

// Turn a failed send into something the visitor can act on
export function submitErrorMessage(error, phone) {
  const msg = `${error?.message || ''} ${error?.details || ''}`.toLowerCase()
  if (msg.includes('failed to fetch') || msg.includes('network') || msg.includes('load failed')) {
    return `We couldn’t reach our server. Check your internet connection and try again, or call us on ${phone}.`
  }
  if (msg.includes('input_limits') || error?.code === '23514') {
    return 'Some details are too long or in the wrong format. Please check the form and try again.'
  }
  return `Something went wrong on our side and your details weren’t sent. Please try again in a minute, or call us on ${phone}.`
}
