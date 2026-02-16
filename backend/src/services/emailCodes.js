const codes = new Map();

export function setCode(userId, newEmail, code) {
  codes.set(userId, {
    newEmail,
    code,
    expiresAt: Date.now() + 10 * 60 * 1000,
  });
}

export function verifyCode(userId, code) {
  const data = codes.get(userId);
  if (!data || data.expiresAt < Date.now()) return null;
  if (data.code !== String(code)) return null;
  codes.delete(userId);
  return data.newEmail;
}
