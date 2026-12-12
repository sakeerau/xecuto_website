# XECUTO.com

A responsive character-universe and business problem-solving website for **XECUTO — The Business Executor**.

## Stack
- React + Vite frontend
- Node.js + Express API
- Responsive custom CSS
- Navy, metallic gold and pearl-white visual system

## Run locally
Open two terminals:

### API
```bash
cd server
npm install
npm run dev
```

### Website
```bash
cd client
npm install
npm run dev
```

Frontend: http://localhost:5173  
API health: http://localhost:5000/api/health

Set `VITE_API_URL` in `client/.env` if the API is hosted elsewhere.

## Before production
Connect the contact endpoint to a real email/CRM/database provider, configure production CORS, and add the approved XECUTO master artwork at `client/public/xecuto-hero.png`.
