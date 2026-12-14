const DEV_SECRET = 'payme-dev-secret-faqat-lokal-uchun-0123456789';

/** JWT_SECRET (kamida 32 bayt). Productionda majburiy; lokalda dev kalit ishlatiladi. */
export function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error("JWT_SECRET o'rnatilmagan (openssl rand -base64 32)");
  }
  return DEV_SECRET;
}
