import {createHash, randomBytes, scryptSync, timingSafeEqual} from 'crypto';
import {prisma} from './prisma';

export const cookieName = 'mc_admin';
const digest = (value: string) => createHash('sha256').update(value).digest('hex');
export function newSession() {
  const token = randomBytes(32).toString('hex');
  return {token, stored: digest(token) + ':' + (Date.now() + 8 * 3600000)};
}
export function sessionCookie(token: string, clear = false) {
  return cookieName + '=' + token + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' +
    (clear ? '0' : '28800') + (process.env.NODE_ENV === 'production' ? '; Secure' : '');
}
export async function getAdmin(token?: string) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const admin = await prisma.administrator.findFirst({where:{connectionToken:{startsWith:digest(token)+':'}},select:{id:true,connectionToken:true}});
  if (!admin || Number(admin.connectionToken?.split(':')[1]) <= Date.now() || !Number.isFinite(Number(admin.connectionToken?.split(':')[1]))) return null;
  return admin;
}
export function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  return 'scrypt:' + salt + ':' + scryptSync(password,salt,64).toString('hex');
}
export function verifyPassword(password: string, stored: string) {
  if (!stored.startsWith('scrypt:')) return timingSafeEqual(Buffer.from(digest(password)),Buffer.from(digest(stored)));
  const [,salt,hash] = stored.split(':');
  if (!salt || !hash || !/^[a-f0-9]{128}$/.test(hash)) return false;
  return timingSafeEqual(scryptSync(password,salt,64),Buffer.from(hash,'hex'));
}
