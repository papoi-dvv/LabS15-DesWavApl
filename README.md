# Frontend Marketplace

Frontend en Next.js para el marketplace. Está preparado para desplegarse en Vercel y consumir la API del backend desde `NEXT_PUBLIC_API_URL`.

## Requisitos

- Node.js 22.x
- npm
- Backend disponible localmente o desplegado

## Variables de entorno

Crea `.env.local` a partir de `.env.example`:

```bash
cp .env.example .env.local
```

Para desarrollo local:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

Para producción en Vercel:

```bash
NEXT_PUBLIC_API_URL=https://tu-backend.com/api
```

## Desarrollo local

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`.

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Despliegue en Vercel

Configura el proyecto de Vercel con:

```bash
Root Directory: frontend-marketplace
Framework Preset: Next.js
Build Command: npm run build
Install Command: npm install
Output Directory: .next
```

Agrega `NEXT_PUBLIC_API_URL` en las variables de entorno de Vercel. Después de desplegar, copia el dominio de Vercel y configúralo en `FRONTEND_URL` del backend.
