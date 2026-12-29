# DarshanFx — Secure Admin Panel Setup Guide

Aapka admin panel **`/admin`** (ya `/admin.html`) par hai. Isme **real server-side authentication** use hui hai — koi bhi password HTML/JS code mein hardcoded nahi hai.

## Security Architecture
- **Password hashing:** `crypto.scryptSync` + `crypto.timingSafeEqual`
- **Session:** `HttpOnly; Secure; SameSite=Strict` HMAC-SHA256 signed cookie (12-hour expiry)
- **CSRF protection:** Origin check on every `POST` / `PUT` request
- **Image upload validation:** Auth required, max 3 MB, allowed `.webp`/`.png`/`.jpg` + real image magic-byte check
- **Storage:** Updates commit directly to `data/content.json` & `assets/images/projects/...` in your GitHub repo (`Darshan-fx/darshanfx`) via GitHub Contents API
- **Privacy:** `robots.txt` aur `vercel.json` mein `X-Robots-Tag: noindex, nofollow` + `X-Frame-Options: DENY`

---

## Step 1: Secure Password Hash & Session Secret Generate Karo

Apne PC terminal mein run karo:

```bash
node scripts/hash-password.js "ApnaStrongSecretPassword123!"
```

Ye command 2 values print karega:
- `ADMIN_PASSWORD_HASH=...`
- `SESSION_SECRET=...`

> In values ko **kabhi GitHub par commit mat karna**.

---

## Step 2: Fine-Grained GitHub Token Banao (Live Save & Image Upload Ke Liye)

1. GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**
2. **Repository access:** *Only select repositories* → select `Darshan-fx/darshanfx`
3. **Permissions → Repository permissions:** **Contents** = **Read and write** (baaki sab *No access*)
4. Token generate karke copy kar lo (`github_pat_...`)

---

## Step 3: Vercel Environment Variables Set Karo

Vercel Dashboard → **`darshanfx` project** → **Settings** → **Environment Variables** mein ye 4–6 keys add karo (**Production** + **Preview**):

| Key | Value |
|---|---|
| `ADMIN_USERNAME` | Apna secret username (e.g. `kanha-admin`) |
| `ADMIN_PASSWORD_HASH` | Step 1 se mila `scrypt$...` |
| `SESSION_SECRET` | Step 1 se mila 64-char hex secret |
| `GITHUB_TOKEN` | Step 2 se mila `github_pat_...` |
| `GITHUB_REPO` | `Darshan-fx/darshanfx` *(optional default)* |
| `GITHUB_BRANCH` | `main` *(optional default)* |

Save karke Vercel par **Redeploy** karo!

---

## Step 4: Use Karo!

1. Open: `https://darshanfx.vercel.app/admin`
2. Apna `ADMIN_USERNAME` aur password daal ke sign in karo.
3. Projects add/edit/reorder karo, images upload karo, availability badge / WhatsApp / testimonials update karo.
4. **`Publish Live`** button click karo — changes turant GitHub repo mein save hoke **live site par sab visitors ko dikhenge**!

*(Note: Plain local static server `http://127.0.0.1:8080/` serverless `api/*.js` nahi chalata. Local test ke liye `npx vercel dev` use kar sakte ho, ya Vercel par deploy karke directly `/admin` use karo.)*
