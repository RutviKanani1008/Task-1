const prisma = require("../utils/db");
const { hashPassword, verifyPassword } = require("../utils/security");
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
} = require("../utils/tokens");
const { registerSchema, loginSchema } = require("../utils/validators");

function getRefreshExpiryDate() {
  // simple: 7 days default
  const days = 7;
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

console.log("///inside register");
async function register(req, res) {
  console.log(
    "///////////////////////",
    req.body,
    registerSchema.safeParse(req.body)
  );
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ errors: parsed.error.flatten() });

  const { email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing)
    return res.status(409).json({ message: "Email already registered" });

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({ data: { email, passwordHash } });

  return res.status(201).json({ id: user.id, email: user.email });
}

async function login(req, res) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ errors: parsed.error.flatten() });

  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  await prisma.refreshSession.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: getRefreshExpiryDate(),
    },
  });

  // best practice: store refresh token in HttpOnly cookie
  res.cookie("refresh_token", refreshToken, {
    httpOnly: true,
    secure: false, // set true in production with HTTPS
    sameSite: "lax",
    path: "/auth/refresh",
  });

  return res.json({ accessToken });
}

async function refresh(req, res) {
  const refreshToken = req.cookies.refresh_token || req.body.refreshToken;
  if (!refreshToken)
    return res.status(401).json({ message: "Missing refresh token" });

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (e) {
    return res.status(401).json({ message: "Invalid refresh token" });
  }

  const tokenHash = hashToken(refreshToken);
  const session = await prisma.refreshSession.findFirst({
    where: { userId: payload.sub, tokenHash, revoked: false },
  });

  if (!session)
    return res.status(401).json({ message: "Session not found or revoked" });
  if (session.expiresAt < new Date())
    return res.status(401).json({ message: "Refresh token expired" });

  // rotation (recommended): revoke old, issue new
  await prisma.refreshSession.update({
    where: { id: session.id },
    data: { revoked: true },
  });

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  const newAccessToken = signAccessToken(user);
  const newRefreshToken = signRefreshToken(user);

  await prisma.refreshSession.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(newRefreshToken),
      expiresAt: getRefreshExpiryDate(),
    },
  });

  res.cookie("refresh_token", newRefreshToken, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/auth/refresh",
  });

  return res.json({ accessToken: newAccessToken });
}

async function logout(req, res) {
  const refreshToken = req.cookies.refresh_token || req.body.refreshToken;
  if (!refreshToken) return res.status(200).json({ message: "Logged out" });

  try {
    const payload = verifyRefreshToken(refreshToken);
    await prisma.refreshSession.updateMany({
      where: { userId: payload.sub, tokenHash: hashToken(refreshToken) },
      data: { revoked: true },
    });
  } catch (e) {
    // ignore
  }

  res.clearCookie("refresh_token", { path: "/auth/refresh" });
  return res.json({ message: "Logged out" });
}

module.exports = { register, login, refresh, logout };
