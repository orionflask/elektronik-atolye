-- Elektronik Atölye: sınıf yönetimi veritabanı kurulumu
-- Supabase → SQL Editor'a bu dosyanın tamamını yapıştırıp Run'a basın (bir kez).
--
-- Kim ne yapabilir?
--   Öğretmen (Supabase Auth ile giriş yapmış kullanıcı):
--     yalnızca KENDİ sınıflarını, o sınıfların öğrencilerini, ödevlerini ve sonuçlarını görür/yönetir.
--   Öğrenci (giriş yok, "anon"):
--     tablolara doğrudan hiç erişemez. Yalnızca aşağıdaki üç fonksiyonu çağırabilir:
--       ogrenci_katil  : sınıf koduyla sınıfa katılır
--       ogrenci_durum  : kendi sınıfını ve ödevlerini görür
--       sonuc_kaydet   : test sonucunu gönderir
--     Her öğrenci numarası, ilk katıldığı telefonda üretilen gizli bir anahtara bağlanır.
--     Veritabanında anahtarın kendisi değil, yalnızca özeti (md5) tutulur.

-- ---------------------------------------------------------------------------
-- Tablolar
-- ---------------------------------------------------------------------------
create table public.siniflar (
  id uuid primary key default gen_random_uuid(),
  ogretmen_id uuid not null references auth.users on delete cascade,
  ad text not null check (char_length(btrim(ad)) between 1 and 40),
  kod text not null unique,
  acik boolean not null default true,          -- false: yeni öğrenci katılamaz
  olusturma timestamptz not null default now()
);

create table public.ogrenciler (
  id uuid primary key default gen_random_uuid(),
  sinif_id uuid not null references public.siniflar on delete cascade,
  numara int not null check (numara between 1 and 99999),
  ad_soyad text not null check (char_length(btrim(ad_soyad)) between 3 and 60),
  anahtar_ozet text not null,                  -- '' = öğretmen cihazı sıfırladı
  olusturma timestamptz not null default now(),
  unique (sinif_id, numara)
);

create table public.odevler (
  id uuid primary key default gen_random_uuid(),
  sinif_id uuid not null references public.siniflar on delete cascade,
  konu text not null check (konu ~ '^[a-z0-9:-]{1,40}$'),   -- konu id'si, 'ders:<id>' ya da 'hepsi'
  soru_sayisi int not null default 10 check (soru_sayisi between 5 and 20),
  son_tarih timestamptz,
  olusturma timestamptz not null default now()
);

create table public.sonuclar (
  id bigint generated always as identity primary key,
  sinif_id uuid not null references public.siniflar on delete cascade,
  ogrenci_id uuid not null references public.ogrenciler on delete cascade,
  odev_id uuid references public.odevler on delete set null,
  konu text not null check (konu ~ '^[a-z0-9:-]{1,40}$'),
  dogru int not null,
  toplam int not null,
  olusturma timestamptz not null default now(),
  check (toplam between 1 and 20 and dogru between 0 and toplam)
);

create index on public.ogrenciler (sinif_id);
create index on public.odevler (sinif_id);
create index on public.sonuclar (sinif_id, olusturma desc);
create index on public.sonuclar (ogrenci_id);

-- ---------------------------------------------------------------------------
-- Yetkiler: önce herkesten her şeyi al, sonra yalnızca gerekeni ver.
-- ---------------------------------------------------------------------------
revoke all on public.siniflar, public.ogrenciler, public.odevler, public.sonuclar from anon, authenticated;

grant select, insert, delete on public.siniflar to authenticated;
grant update (ad, acik) on public.siniflar to authenticated;
grant select, delete on public.ogrenciler to authenticated;
grant update (ad_soyad, anahtar_ozet) on public.ogrenciler to authenticated;
grant select, insert, delete on public.odevler to authenticated;
grant update (konu, soru_sayisi, son_tarih) on public.odevler to authenticated;
grant select, delete on public.sonuclar to authenticated;

alter table public.siniflar enable row level security;
alter table public.ogrenciler enable row level security;
alter table public.odevler enable row level security;
alter table public.sonuclar enable row level security;

-- Öğretmen yalnızca kendi sınıflarını görür
create policy "Kendi sınıfların" on public.siniflar for all to authenticated
  using (ogretmen_id = (select auth.uid())) with check (ogretmen_id = (select auth.uid()));

create policy "Kendi öğrencilerin" on public.ogrenciler for all to authenticated
  using (sinif_id in (select id from public.siniflar where ogretmen_id = (select auth.uid())))
  with check (sinif_id in (select id from public.siniflar where ogretmen_id = (select auth.uid())));

create policy "Kendi ödevlerin" on public.odevler for all to authenticated
  using (sinif_id in (select id from public.siniflar where ogretmen_id = (select auth.uid())))
  with check (sinif_id in (select id from public.siniflar where ogretmen_id = (select auth.uid())));

create policy "Kendi sonuçların" on public.sonuclar for all to authenticated
  using (sinif_id in (select id from public.siniflar where ogretmen_id = (select auth.uid())))
  with check (sinif_id in (select id from public.siniflar where ogretmen_id = (select auth.uid())));

-- ---------------------------------------------------------------------------
-- Yeni sınıf: sahibi giriş yapan öğretmen olur, 6 haneli kod kendiliğinden üretilir.
-- "ozel" şeması Supabase API'sine açık değildir.
-- ---------------------------------------------------------------------------
create schema if not exists ozel;

create function ozel.sinif_hazirla() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  harfler constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';  -- karışan I, O, 0, 1 yok
  yeni text;
begin
  new.ogretmen_id := auth.uid();
  if new.ogretmen_id is null then raise exception 'GIRIS_GEREK'; end if;
  if (select count(*) from public.siniflar where ogretmen_id = new.ogretmen_id) >= 30 then
    raise exception 'COK_SINIF';
  end if;
  loop
    yeni := '';
    for i in 1..6 loop
      yeni := yeni || substr(harfler, 1 + floor(random() * length(harfler))::int, 1);
    end loop;
    exit when not exists (select 1 from public.siniflar where kod = yeni);
  end loop;
  new.kod := yeni;
  new.ad := btrim(new.ad);
  return new;
end $$;

create trigger sinif_hazirla before insert on public.siniflar
  for each row execute function ozel.sinif_hazirla();

-- Öğrencinin anahtarını doğrular; doğruysa öğrenci satırını döndürür.
create function ozel.ogrenci_dogrula(p_ogrenci uuid, p_anahtar text) returns public.ogrenciler
language plpgsql security definer set search_path = '' as $$
declare o public.ogrenciler;
begin
  select * into o from public.ogrenciler
    where id = p_ogrenci and anahtar_ozet <> '' and anahtar_ozet = md5(coalesce(p_anahtar, ''));
  if o.id is null then raise exception 'OTURUM_YOK'; end if;
  return o;
end $$;
revoke all on function ozel.ogrenci_dogrula(uuid, text) from public;

-- ---------------------------------------------------------------------------
-- Öğrenci fonksiyonları (sitedeki öğrenciler bunları çağırır)
-- ---------------------------------------------------------------------------

-- Sınıfa katıl. Aynı numara aynı telefondan tekrar katılırsa sorun yok.
-- Numara başka bir telefonda kayıtlıysa reddedilir (öğretmen panelden "cihazı sıfırla" diyebilir).
create function public.ogrenci_katil(p_kod text, p_numara int, p_ad_soyad text, p_anahtar text)
returns json
language plpgsql security definer set search_path = '' as $$
declare
  s public.siniflar;
  o public.ogrenciler;
  ozet text;
begin
  if char_length(coalesce(p_anahtar, '')) < 20 then raise exception 'ANAHTAR_GECERSIZ'; end if;
  ozet := md5(p_anahtar);
  select * into s from public.siniflar where kod = upper(btrim(p_kod));
  if s.id is null then raise exception 'SINIF_YOK'; end if;
  if p_numara is null or p_numara not between 1 and 99999 then raise exception 'NUMARA_GECERSIZ'; end if;
  if char_length(btrim(coalesce(p_ad_soyad, ''))) not between 3 and 60 then raise exception 'AD_GECERSIZ'; end if;

  select * into o from public.ogrenciler where sinif_id = s.id and numara = p_numara;
  if o.id is not null then
    if o.anahtar_ozet = '' then
      update public.ogrenciler set anahtar_ozet = ozet, ad_soyad = btrim(p_ad_soyad) where id = o.id returning * into o;
    elsif o.anahtar_ozet <> ozet then
      raise exception 'NUMARA_KAYITLI';
    end if;
  else
    if not s.acik then raise exception 'SINIF_KAPALI'; end if;
    if (select count(*) from public.ogrenciler where sinif_id = s.id) >= 80 then raise exception 'SINIF_DOLU'; end if;
    insert into public.ogrenciler (sinif_id, numara, ad_soyad, anahtar_ozet)
      values (s.id, p_numara, btrim(p_ad_soyad), ozet) returning * into o;
  end if;
  return json_build_object('ogrenci_id', o.id, 'numara', o.numara, 'ad_soyad', o.ad_soyad, 'sinif_ad', s.ad, 'kod', s.kod);
end $$;

-- Öğrencinin sınıfı ve ödevleri (her ödev için yapıldı mı, en iyi puanı)
create function public.ogrenci_durum(p_ogrenci uuid, p_anahtar text)
returns json
language plpgsql security definer set search_path = '' as $$
declare
  o public.ogrenciler;
begin
  o := ozel.ogrenci_dogrula(p_ogrenci, p_anahtar);
  return json_build_object(
    'numara', o.numara,
    'ad_soyad', o.ad_soyad,
    'sinif_ad', (select ad from public.siniflar where id = o.sinif_id),
    'odevler', coalesce((
      select json_agg(json_build_object(
        'id', d.id, 'konu', d.konu, 'soru_sayisi', d.soru_sayisi, 'son_tarih', d.son_tarih,
        'en_iyi', (select max(round(100.0 * r.dogru / r.toplam)) from public.sonuclar r
                   where r.odev_id = d.id and r.ogrenci_id = o.id)
      ) order by d.olusturma desc)
      from public.odevler d where d.sinif_id = o.sinif_id
    ), '[]'::json)
  );
end $$;

-- Test sonucunu kaydet
create function public.sonuc_kaydet(p_ogrenci uuid, p_anahtar text, p_konu text, p_dogru int, p_toplam int, p_odev uuid default null)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  o public.ogrenciler;
begin
  o := ozel.ogrenci_dogrula(p_ogrenci, p_anahtar);
  if exists (select 1 from public.sonuclar where ogrenci_id = o.id and olusturma > now() - interval '15 seconds') then
    raise exception 'COK_HIZLI';
  end if;
  if p_odev is not null and not exists (select 1 from public.odevler where id = p_odev and sinif_id = o.sinif_id) then
    p_odev := null;   -- silinmiş ya da başka sınıfın ödevi: sonuç yine kaydedilir, ödevsiz
  end if;
  insert into public.sonuclar (sinif_id, ogrenci_id, odev_id, konu, dogru, toplam)
    values (o.sinif_id, o.id, p_odev, p_konu, p_dogru, p_toplam);
end $$;

revoke all on function public.ogrenci_katil(text, int, text, text) from public;
revoke all on function public.ogrenci_durum(uuid, text) from public;
revoke all on function public.sonuc_kaydet(uuid, text, text, int, int, uuid) from public;
grant execute on function public.ogrenci_katil(text, int, text, text) to anon, authenticated;
grant execute on function public.ogrenci_durum(uuid, text) to anon, authenticated;
grant execute on function public.sonuc_kaydet(uuid, text, text, int, int, uuid) to anon, authenticated;
