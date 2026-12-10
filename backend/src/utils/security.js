import crypto from 'crypto';

const JWT_SECRET = process.env.JWT_SECRET || 'fittrack_pro_super_secret_jwt_key_2026_fitness_brand';

// Cryptographically secure password hashing using native PBKDF2 with salt
export const hashPassword = async (password) => {
  try {
    const bcrypt = await import('bcryptjs');
    const salt = await bcrypt.default.genSalt(10);
    return await bcrypt.default.hash(password, salt);
  } catch (e) {
    // Robust fallback to native crypto PBKDF2
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
    return `pbkdf2$${salt}$${hash}`;
  }
};

export const comparePassword = async (password, storedHash) => {
  if (!storedHash) return false;
  if (storedHash.startsWith('pbkdf2$')) {
    const parts = storedHash.split('$');
    const salt = parts[1];
    const originalHash = parts[2];
    const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
    return hash === originalHash;
  }
  try {
    const bcrypt = await import('bcryptjs');
    return await bcrypt.default.compare(password, storedHash);
  } catch (e) {
    return false;
  }
};

// RFC 7519 Compliant JSON Web Token Generator & Verifier
export const generateToken = (user) => {
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    id: user._id || user.id,
    email: user.email,
    role: user.role || 'user',
    name: user.name,
    exp: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60) // 30 days
  };

  const b64Header = Buffer.from(JSON.stringify(header)).toString('base64url');
  const b64Payload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${b64Header}.${b64Payload}`)
    .digest('base64url');

  return `${b64Header}.${b64Payload}.${signature}`;
};

export const verifyToken = (token) => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [b64Header, b64Payload, signature] = parts;

    const expectedSig = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${b64Header}.${b64Payload}`)
      .digest('base64url');

    if (signature !== expectedSig) return null;

    const payload = JSON.parse(Buffer.from(b64Payload, 'base64url').toString('utf8'));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null; // Expired
    }
    return payload;
  } catch (e) {
    return null;
  }
};

