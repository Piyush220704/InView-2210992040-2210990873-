import crypto from "crypto";

function base64UrlEncode(data: Buffer | string): string {
  const buf = Buffer.isBuffer(data) ? data : Buffer.from(data, "utf8");
  return buf.toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

/**
 * HS256 user JWT compatible with Stream's `generateUserToken` defaults
 * (user_id, iat, exp) — avoids jsonwebtoken / @stream-io/node-sdk in the Next bundle.
 */
export function generateStreamUserToken(userId: string, secret: string): string {
  const defaultIat = Math.floor((Date.now() - 1000) / 1000);
  const validityInSeconds = 60 * 60;
  const payload = {
    user_id: userId,
    iat: defaultIat,
    exp: defaultIat + validityInSeconds,
  };

  const header = { alg: "HS256", typ: "JWT" };
  const headerB64 = base64UrlEncode(JSON.stringify(header));
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const data = `${headerB64}.${payloadB64}`;
  const signature = crypto
    .createHmac("sha256", secret)
    .update(data)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  return `${data}.${signature}`;
}
