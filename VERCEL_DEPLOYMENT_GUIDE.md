# 🚀 Vercel Production Deployment Guide — Iskawarqab

Project-kan wuxuu **100% u diyaarsan yahay Vercel Production Deployment**! Wuxuu iskugu jiraa **Vite React Frontend** iyo **Express Serverless API (MongoDB & OpenRouter AI)** oo ku dhex jira hal Vercel project.

---

## 📋 1. Vercel Environment Variables (Ugu Muhiimsan)

Kahor ama inta aad samaynayso Deployment-ka Vercel Dashboard-ka, dhig Environment Variables-kan ee **Settings → Environment Variables**:

| Variable Name | Value Sample | Faahfaahin |
|---|---|---|
| `MONGODB_URI` | `mongodb+srv://<user>:<password>@cluster.mongodb.net/iskawarqab` | **MongoDB Atlas URI** (Must be live Atlas cloud link) |
| `OPENROUTER_API_KEY` | `sk-or-v1-...` | API Key-ga OpenRouter ee AI-da (Agent 1-4) |
| `NODE_ENV` | `production` | Reassures production mode & disables insecure default admin seeding |
| `DEFAULT_ADMIN_EMAIL` | `admin@iskawarqab.com` | (Ikhtiyaari) Super Admin Email-ka ee ugu horeeya |
| `DEFAULT_ADMIN_PASSWORD` | `YourSecurePassword123!` | (Ikhtiyaari) Super Admin Password-ka |

---

## 🛠️ 2. Sida loo Deploy-gareeyo Vercel Dashboard-ka (GUI)

1. Soo kaxee ama ku push-gareey repo-ga GitHub.
2. Booqo [vercel.com](https://vercel.com) ➔ Taabo **Add New Project**.
3. Soo dooro repository-ga **Iskawarqab**.
4. Qeybta **Framework Preset**: Dooro **Vite**.
5. Qeybta **Root Directory**: U deay `./` (Root directory).
6. Qeybta **Build and Output Settings**:
   - **Build Command**: `cd client && npm install && npm run build` (Waa laga akhrisanayaa `vercel.json` ama waad ku dhihi kartaa)
   - **Output Directory**: `client/dist`
7. Dhig Environment Variables-ka sare ku qoran.
8. Taabo **Deploy**! 🚀

---

## 💻 3. Sida loo Deploy-gareeyo Vercel CLI (Terminal)

Haddii aad isticmaalayso Vercel CLI:

```bash
# 1. Install vercel CLI (haddii aadan lahayn)
npm install -g vercel

# 2. Deploy to Production
vercel --prod
```

---

## ✅ 4. Qaabka Nidaamku u Shaqaynayo (Architecture)

- **Frontend**: Single Page Application (SPA) React + Ant Design, oo Vercel ka shaqaysiinayo `client/dist`.
- **Backend Serverless API**: Express application lagu duubay Vercel Function (`api/index.js`).
- **Rewrites**: `vercel.json` wuxuu u kala dirayaa:
  - `/api/...`, `/users/...`, `/catagory/...`, `/transection/...` ➔ Express Serverless (`api/index.js`)
  - Route kasta oo kale (e.g. `/dashboard`, `/analytics`, `/admin`) ➔ Vite React SPA (`/index.html`)
- **Database Connection**: MongoDB Cached Serverless Connection oo ka hortagaya Connection Leakage.

---

## 🎉 Ready for Production!
- 0 Localhost hardcoded URLs.
- 0 Hardcoded insecure passwords in production mode.
- 100% path compatibility for legacy & v1 routes.
