// Supabase bağlantısı (kütüphanesiz, doğrudan REST).
// Bu "publishable" anahtar tarayıcıda görünmek için tasarlandı, gizli değildir.
// Veritabanını koruyan şey Supabase'deki kurallardır (RLS): supabase/kurulum.sql
import { store } from './util.js';

export const SUPABASE_URL = 'https://vzxrxaeddlqznejnevug.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_gNjO-GjNxq-Ufyp6Q3-0GA_eTFzRq4M';
export const ready = () => Boolean(SUPABASE_URL && SUPABASE_KEY);

// Veritabanının hata kodları → öğrencinin/öğretmenin anlayacağı açıklamalar
const ERRORS = {
  SINIF_YOK: 'Bu kodla bir sınıf bulunamadı. Kodu kontrol et.',
  SINIF_KAPALI: 'Bu sınıf yeni öğrenci kabul etmiyor. Öğretmenine söyle.',
  SINIF_DOLU: 'Sınıf dolu. Öğretmenine söyle.',
  NUMARA_KAYITLI: 'Bu numara bu sınıfta başka bir telefonda kayıtlı. Telefon değiştirdiysen öğretmenine "cihazı sıfırla" dedir.',
  NUMARA_GECERSIZ: 'Okul numaranı doğru yaz.',
  AD_GECERSIZ: 'Adını ve soyadını yaz.',
  ANAHTAR_GECERSIZ: 'Tarayıcı hatası. Sayfayı yenileyip tekrar dene.',
  OTURUM_YOK: 'Sınıf kaydın bulunamadı (öğretmenin silmiş ya da cihazı sıfırlamış olabilir). Yeniden katıl.',
  COK_HIZLI: 'Çok hızlı! Biraz bekleyip tekrar dene.',
  COK_SINIF: 'En fazla 30 sınıf açabilirsiniz.',
  GIRIS_GEREK: 'Oturum süresi doldu. Yeniden giriş yapın.',
  invalid_credentials: 'E-posta ya da şifre yanlış.',
  email_not_confirmed: 'E-posta adresi henüz onaylanmamış.',
};

export class DbError extends Error {
  constructor(code, status) {
    super(ERRORS[code] || (status === 0 ? 'İnternet bağlantısı yok gibi görünüyor.' : 'Bir sorun oldu. Biraz sonra tekrar dene.'));
    this.code = code;
    this.status = status;
  }
}

async function call(path, { method = 'GET', body, token, headers = {} } = {}) {
  let res;
  try {
    res = await fetch(SUPABASE_URL + path, {
      method,
      headers: {
        apikey: SUPABASE_KEY,
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new DbError('NETWORK', 0);
  }
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new DbError(data?.message || data?.error_code || data?.code || data?.error, res.status);
  return data;
}

// ---- Öğrenci: veritabanı fonksiyonları ----
export const rpc = (name, args) => call('/rest/v1/rpc/' + name, { method: 'POST', body: args });

// ---- Öğretmen oturumu (Supabase Auth) ----
const SESSION_KEY = 'teacher';
export const teacher = () => store.get(SESSION_KEY, null);

function saveSession(d) {
  store.set(SESSION_KEY, {
    access: d.access_token,
    refresh: d.refresh_token,
    exp: Date.now() + (d.expires_in - 60) * 1000,
    email: d.user?.email,
  });
}

export async function signIn(email, password) {
  const d = await call('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } });
  saveSession(d);
}

export async function signOut() {
  const s = teacher();
  store.set(SESSION_KEY, null);
  if (s) call('/auth/v1/logout', { method: 'POST', token: s.access }).catch(() => {});
}

async function accessToken() {
  const s = teacher();
  if (!s) throw new DbError('GIRIS_GEREK', 401);
  if (Date.now() < s.exp) return s.access;
  try {
    const d = await call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refresh } });
    saveSession(d);
    return d.access_token;
  } catch (e) {
    if (e.status !== 0) store.set(SESSION_KEY, null);
    throw new DbError('GIRIS_GEREK', 401);
  }
}

// Öğretmenin tablolara erişimi: db('siniflar?select=*'), db('siniflar', { method: 'POST', body })
export async function db(path, opts = {}) {
  const token = await accessToken();
  const headers = opts.method && opts.method !== 'GET' ? { Prefer: 'return=representation' } : {};
  try {
    return await call('/rest/v1/' + path, { ...opts, token, headers });
  } catch (e) {
    if (e.status === 401) { store.set(SESSION_KEY, null); throw new DbError('GIRIS_GEREK', 401); }
    throw e;
  }
}
