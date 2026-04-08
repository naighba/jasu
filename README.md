# JASU — Burger Joint Site

Site complet pentru JASU burgers cu pagină publică, panou admin și sistem de gestiune rezervări.

## ⚠️ Important — Despre stocare

În această versiune, toate datele sunt stocate în **localStorage** (browserul fiecărui vizitator). Asta înseamnă:

- ✅ Funcționează imediat, fără backend
- ✅ Perfect pentru demo, prototipare, prezentare
- ❌ **Nu** sincronizează între dispozitive sau utilizatori
- ❌ **Nu** este potrivit pentru rezervări reale (rezervarea unui client de pe telefonul lui nu va apărea pe ecranul staff-ului din restaurant)

Pentru producție reală, va fi nevoie de migrare la un backend (Supabase, Firebase, etc.) — vezi secțiunea "Următorii pași".

---

## 🚀 Rulare locală

```bash
# Instalează dependențele
npm install

# Pornește serverul de dezvoltare
npm run dev
```

Deschide http://localhost:5173 în browser.

## 📦 Build pentru producție

```bash
npm run build
```

Output-ul ajunge în folderul `dist/`.

```bash
# Preview build-ul local
npm run preview
```

---

## 🌐 Deploy pe Vercel (recomandat)

### Pași:

1. **Creează cont pe GitHub** (dacă nu ai deja) la github.com
2. **Creează un repo nou** (gol, fără README)
3. **Push-uiește codul:**
   ```bash
   git init
   git add .
   git commit -m "JASU site initial"
   git branch -M main
   git remote add origin https://github.com/USER/REPO.git
   git push -u origin main
   ```
4. **Du-te pe vercel.com**, loghează-te cu GitHub
5. **Import Project** → alege repo-ul tău
6. Vercel detectează automat Vite — click **Deploy**
7. În ~60 secunde ai un URL live: `jasu-site.vercel.app`

### Conectare domeniu propriu (ex. jasu.ro)

În Vercel:
1. Project Settings → Domains → **Add Domain**
2. Adaugă `jasu.ro` și `www.jasu.ro`

La registrar (unde ai cumpărat domeniul, ex. RoTLD, GoDaddy, Namecheap):
1. **Tip A record** pentru `jasu.ro` → `76.76.21.21`
2. **Tip CNAME** pentru `www` → `cname.vercel-dns.com`

DNS-ul se propagă în 5 minute - 24h. Vercel configurează automat HTTPS (SSL gratuit, Let's Encrypt).

---

## 🔐 Acces Admin / Staff

Credențiale default (schimbă-le din cod înainte de deploy!):

**Admin Panel** (`/` → click "Admin" în footer):
- User: `admin`
- Parola: `admin123`

**Staff Rezervări** (`/` → click "Staff" în footer):
- User: `staff`
- Parola: `staff123`

⚠️ **Schimbă parolele** în `src/jasu.jsx`, caută `DEFAULT_CREDENTIALS`.

---

## 📂 Structură proiect

```
jasu-site/
├── index.html          # HTML root + Tailwind CDN
├── package.json        # Dependențe
├── vite.config.js      # Config Vite
├── vercel.json         # Config Vercel (SPA routing)
└── src/
    ├── main.jsx        # Entry point React
    └── jasu.jsx        # Toată aplicația (1 fișier, ~6000 linii)
```

---

## ✨ Funcționalități incluse

### Site public
- Landing cu hero, polaroid frames decorative, watermark
- News ticker auto-populat din specials și program special
- Pagini: Despre, Meniu (cu poze pop-up), Rezervă, Contact
- Popup la prima vizită pentru program special
- Social links (Instagram, TikTok, Facebook)

### Admin Panel
- Editor conținut (hero, despre, contact, galerie, social)
- Manager meniu (categorii, items cu gramaj/preț/addons/poze)
- Manager specials (cu zile programate)
- Editor program (orar de bază + excepții)
- Setări (credențiale, durată rezervare, mese, layout terasă)

### Staff Rezervări
- Dashboard cu calendar și ocupare per zi
- Lista rezervări (filtru: active, afectate, istoric)
- Walk-in rapid și rezervări manuale
- Status flow: pending → confirmed → arrived → completed / no-show
- Profile clienți cu istoric (tier nou/recurent/VIP)
- Manager mese cu drag & drop
- Editor program cu detectie conflicte automate
- Prognoză și analytics

---

## 🔄 Următorii pași — Producție reală

Pentru a transforma asta într-un sistem real cu rezervări multi-user:

### 1. Backend cu Supabase (gratuit până la 500MB)
- Creează cont pe supabase.com
- Tabele necesare: `reservations`, `content`, `menu_items`, `specials`, `hours`, `clients`, `tables`
- Înlocuiește `loadData/saveData` din `jasu.jsx` cu Supabase client
- Setează Row Level Security pentru:
  - Public: poate insera rezervări (insert only)
  - Staff: poate citi/modifica toate

### 2. Auth real
- Supabase Auth pentru admin/staff (înlocuiește credențialele hardcoded)
- Magic link sau email + parolă

### 3. Email confirmare
- **Resend** (3000 email/lună gratis) sau **SendGrid**
- Trigger pe insert rezervare → email către client + notificare staff

### 4. Upload poze
- Supabase Storage pentru poze meniu
- Sau Cloudinary (10GB gratis)
- Din Admin Panel → upload direct, nu doar URL

### 5. Securitate & Performanță
- Rate limiting pe rezervări (împotriva spam)
- Captcha pe form public (hCaptcha)
- Analytics: Plausible sau Umami (GDPR-friendly)
- Backup-uri automate baza de date

---

## 🎨 Design tokens

CSS variables în `jasu.jsx`:

```css
--cream: #E8E4D9      /* fundal principal */
--olive: #4b573e      /* brand primary */
--olive-dark: #3A4A1C
--charcoal: #2C2C2C
--warm-gray: #8A8475
--error: #C4533A
```

Fonts: Playfair Display (display), DM Sans (body), Caveat (accent) — încărcate de la Google Fonts în CSS.

---

## 📝 Licență

Cod proprietar — JASU Bucharest. Nu distribui fără acord.
