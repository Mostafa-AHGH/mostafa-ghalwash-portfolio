import { createHash, timingSafeEqual } from "crypto";
import { jwtVerify, SignJWT } from "jose";

const cookieName = "mg_admin_access";
const encoder = new TextEncoder();

export const adminAccess = {
  passwordIsValid(password: string) {
    const configured = (process.env as Record<string, string | undefined>).ADMIN_PASSWORD;
    if (!configured) return false;
    const receivedHash = createHash("sha256").update(password).digest();
    const configuredHash = createHash("sha256").update(configured).digest();
    return timingSafeEqual(receivedHash, configuredHash);
  },
  async createToken() {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("Admin session secret is not configured");
    return new SignJWT({ scope: "portfolio-admin" })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("8h")
      .sign(encoder.encode(secret));
  },
  async verifyRequest(request: Request) {
    const secret = process.env.JWT_SECRET;
    if (!secret) return false;
    const cookieHeader = request.headers.get("cookie") ?? "";
    const token = cookieHeader.split(";").map(part => part.trim()).find(part => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
    if (!token) return false;
    try {
      const { payload } = await jwtVerify(decodeURIComponent(token), encoder.encode(secret));
      return payload.scope === "portfolio-admin";
    } catch {
      return false;
    }
  },
  setCookie(response: Response, token: string) {
    response.headers.set("Set-Cookie", `${cookieName}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`);
  },
  clearCookie(response: Response) {
    response.headers.set("Set-Cookie", `${cookieName}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`);
  },
};