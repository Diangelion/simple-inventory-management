export const generateJWT = (user, type, exp) => {
  const header = {
    alg: "HS256",
    typ: "JWT",
  };

  const payload = {
    sub: user.id,
    name: user.nama_user,
    type,
    iat: Math.floor(Date.now() / 1000),
    exp,
  };

  const encode = (obj) =>
    btoa(JSON.stringify(obj))
      .replace(/=/g, "")
      .replace(/\+/g, "-")
      .replace(/\//g, "_");

  const headerBase64 = encode(header);
  const payloadBase64 = encode(payload);
  const signature = import.meta.env.VITE_SECRET_KEY;

  return `${headerBase64}.${payloadBase64}.${signature}`;
};
