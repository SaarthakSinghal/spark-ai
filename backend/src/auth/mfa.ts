import speakeasy from "speakeasy"
import qrcode from "qrcode"

export const generateMFASecret = async (email: string) => {
  const secret = speakeasy.generateSecret({
    name: `Spark LMS (${email})`,
    issuer: "Spark LMS",
    length: 32,
  })

  const qrCode = await qrcode.toDataURL(secret.otpauth_url!)

  return {
    secret: secret.base32,
    qrCode,
  }
}

export const verifyMFAToken = (secret: string, token: string): boolean => {
  return speakeasy.totp.verify({
    secret,
    encoding: "base32",
    token,
    window: 2,
  })
}
