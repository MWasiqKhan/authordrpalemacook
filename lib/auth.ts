import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// One fixed author login, no user table. Set in Vercel env:
//   ADMIN_EMAIL, ADMIN_PASSWORD   the login
//   ADMIN_SECRET                  (optional) signs the session cookie; changing it signs everyone out
const COOKIE = "pc_admin";
const DAYS = 7;

const key = () =>
  createHash("sha256")
    .update(process.env.ADMIN_SECRET || `${process.env.ADMIN_EMAIL}|${process.env.ADMIN_PASSWORD}|palema`)
    .digest();

const sign = (value: string) => createHmac("sha256", key()).update(value).digest("base64url");

const same = (a: string, b: string) => {
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
};

export const loginConfigured = () => Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD);

export function checkLogin(email: string, password: string) {
  if (!loginConfigured()) return false;
  const okEmail = same(email.trim().toLowerCase(), process.env.ADMIN_EMAIL!.trim().toLowerCase());
  const okPass = same(password, process.env.ADMIN_PASSWORD!);
  return okEmail && okPass;
}

export async function startSession() {
  const exp = String(Date.now() + DAYS * 86400_000);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DAYS * 86400,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value || !loginConfigured()) return false;
  const [exp, sig] = value.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return same(sig, sign(exp));
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
