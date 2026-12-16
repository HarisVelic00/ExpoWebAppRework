// Helpers for the demo checkout. Nothing here talks to a server.

export function formatCardNumber(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 16);

  return digits.replace(/(.{4})/g, "$1 ").trim();
}

export function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);

  if (digits.length <= 2) return digits;

  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

// Luhn check: the checksum every real card number passes.
export function isValidCardNumber(value: string) {
  const digits = value.replace(/\D/g, "");

  if (digits.length !== 16) return false;

  let sum = 0;

  for (let i = 0; i < digits.length; i++) {
    let digit = Number(digits[digits.length - 1 - i]);

    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
  }

  return sum % 10 === 0;
}

export function isValidExpiry(value: string) {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);

  if (!match) return false;

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);

  if (month < 1 || month > 12) return false;

  // A card is valid until the end of its expiry month.
  const endOfMonth = new Date(year, month, 0, 23, 59, 59);

  return endOfMonth >= new Date();
}

export function isValidCvc(value: string) {
  return /^\d{3}$/.test(value);
}
