import argon2 from "argon2"
import bcrypt from "bcryptjs"

export const hashPassword = async (password: string): Promise<string> => {
  try {
    return await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 2 ** 16,
      timeCost: 3,
      parallelism: 1,
    })
  } catch (err) {
    // Fallback to bcrypt if argon2 fails
    return bcrypt.hashSync(password, 10)
  }
}

export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  try {
    return await argon2.verify(hash, password)
  } catch (err) {
    return bcrypt.compareSync(password, hash)
  }
}
