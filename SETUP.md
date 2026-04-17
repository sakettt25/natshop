# Universal Cart - Setup & Deployment Guide

A production-ready Next.js application for managing shopping carts from multiple e-commerce platforms in one unified interface.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm/yarn
- MongoDB database (Atlas free tier recommended)
- Google OAuth credentials
- A code editor (VS Code recommended)

### 1. Environment Setup

```bash
# Copy environment variables template
cp .env.example .env.local
```

Edit `.env.local` with your credentials:

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/natshop?retryWrites=true&w=majority

# NextAuth Configuration
NEXTAUTH_SECRET=<generate-with-openssl-rand-base64-32>
NEXTAUTH_URL=http://localhost:3000

# Google OAuth (get from https://console.cloud.google.com/)
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
```

### 2. Generate NEXTAUTH_SECRET

```bash
# macOS/Linux
openssl rand -base64 32

# Windows (PowerShell)
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

Copy the output to `NEXTAUTH_SECRET` in `.env.local`.

### 3. Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 4. Run Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

## 📋 Configuration Guide

### MongoDB Setup

1. **Create MongoDB Cluster:**
   - Visit https://www.mongodb.com/cloud/atlas
   - Sign up for free account
   - Create a new project and cluster
   - Get connection string
   - Replace `<username>` and `<password>` in connection string

2. **Whitelist IP Address:**
   - Go to Network Access in Atlas
   - Add your current IP (or 0.0.0.0 for development)

### Google OAuth Setup

1. **Create Google Cloud Project:**
   - Visit https://console.cloud.google.com/
   - Create new project
   - Enable Google+ API

2. **Create OAuth Credentials:**
   - Go to Credentials
   - Click "Create Credentials" → "OAuth client ID"
   - Choose "Web application"
   - Add authorized JavaScript origins:
     - `http://localhost:3000` (for development)
     - `https://yourdomain.com` (for production)
   - Add authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback/google`
     - `https://yourdomain.com/api/auth/callback/google`

3. **Copy Credentials:**
   - Copy Client ID and Secret
   - Paste into `.env.local`

## 🧪 Development & Testing

### Run Tests (Setup when needed)

```bash
# Install testing dependencies when ready
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
```

### Type Checking

```bash
# Check TypeScript errors
npm run type-check
# Add to package.json: "type-check": "tsc --noEmit"
```

### Build for Production

```bash
npm run build
```

### Start Production Server

```bash
npm start
# Runs on http://localhost:3000 in production mode
```

## 📁 Project Structure

```
natshop/
├── app/                    # Next.js App Router
│   ├── api/                # API routes
│   │   ├── auth/           # Authentication endpoints
│   │   └── cart/           # Cart management endpoints
│   ├── dashboard/          # Dashboard page (protected)
│   ├── page.tsx            # Homepage (landing page)
│   ├── layout.tsx          # Root layout
│   ├── globals.css         # Global styles
│   └── providers.tsx       # Client providers (auth, theme)
├── components/             # Reusable React components
│   ├── Navbar.tsx
│   ├── CartItemCard.tsx
│   ├── AddProductModal.tsx
│   ├── ThemeToggle.tsx
│   ├── Toast.tsx           # Toast notifications
│   ├── ErrorBoundary.tsx   # Error boundary
│   └── Skeletons.tsx       # Loading skeletons
├── lib/                    # Utility functions
│   ├── db.ts               # MongoDB connection
│   ├── auth.ts             # NextAuth configuration
│   ├── scraper.ts          # Web scraping utilities
│   ├── store.ts            # Zustand state management
│   ├── validation.ts       # Input validation
│   └── errors.ts           # Error handling
├── models/                 # Mongoose schemas
│   ├── User.ts
│   ├── CartItem.ts
│   └── PriceHistory.ts
├── types/                  # TypeScript type definitions
│   └── index.ts
├── middleware.ts           # NextAuth middleware
├── tailwind.config.ts      # Tailwind CSS configuration
├── next.config.ts          # Next.js configuration
├── postcss.config.js       # PostCSS configuration
├── tsconfig.json           # TypeScript configuration
├── package.json            # Dependencies
└── .env.example            # Environment variables template
```

## 🔐 Security Features

- ✅ **Authentication**: NextAuth.js with Google OAuth
- ✅ **Authorization**: Protected routes with middleware
- ✅ **Input Validation**: Server-side validation on all API routes
- ✅ **XSS Prevention**: HTML sanitization
- ✅ **CSRF Protection**: Built-in NextAuth CSRF tokens
- ✅ **Rate Limiting**: Implement using express-rate-limit (production)
- ✅ **Database Security**: MongoDB connection string encrypted

## 🌐 Deployment

### Deploy on Vercel (Recommended)

1. **Push to GitHub:**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy on Vercel:**
   - Visit https://vercel.com/new
   - Import GitHub repository
   - Add environment variables
   - Deploy

3. **Update Google OAuth:**
   - Add `https://yourdomain.vercel.app` as authorized origin
   - Add `https://yourdomain.vercel.app/api/auth/callback/google` as redirect URI

### Environment Variables for Production

```bash
# Production values
NEXTAUTH_URL=https://yourdomain.com
NEXTAUTH_SECRET=<production-secret>
MONGODB_URI=<production-mongodb-uri>
GOOGLE_CLIENT_ID=<production-client-id>
GOOGLE_CLIENT_SECRET=<production-client-secret>
```

## 🐛 Troubleshooting

### MongoDB Connection Issues

```
Error: Cannot connect to MongoDB
```

**Solution:**
- Check connection string in `.env.local`
- Verify IP address is whitelisted in MongoDB Atlas
- Check database name in connection string

### Google OAuth Not Working

```
Error: Invalid client_id
```

**Solution:**
- Verify credentials in `.env.local`
- Check authorized origins/redirect URIs in Google Cloud Console
- Ensure NEXTAUTH_SECRET is set

### Port Already in Use

```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution:**
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
npm run dev -- -p 3001
```

## 📊 API Endpoints

### Cart Management

```
GET  /api/cart              # Get user's cart items
POST /api/cart/add          # Add product to cart
DELETE /api/cart/:id        # Delete item from cart
```

### Authentication

```
GET  /api/auth/signin       # Sign in page
POST /api/auth/callback/google    # OAuth callback
GET  /api/auth/signout      # Sign out
```

## 🚀 Performance Optimization

- ✅ Image optimization with Next.js Image component
- ✅ Automatic code splitting
- ✅ Lazy loading components
- ✅ Responsive images with srcset
- ✅ Tailwind CSS optimization

## 📝 Environment Variables Checklist

- [ ] `MONGODB_URI` set and tested
- [ ] `NEXTAUTH_SECRET` generated (min 32 characters)
- [ ] `NEXTAUTH_URL` matches deployment URL
- [ ] `GOOGLE_CLIENT_ID` from Google Cloud Console
- [ ] `GOOGLE_CLIENT_SECRET` from Google Cloud Console
- [ ] Database whitelisted IP
- [ ] Google OAuth authorized URIs updated

## 🔄 Common Tasks

### Add New API Endpoint

1. Create file: `app/api/[route]/route.ts`
2. Use error handling utilities from `lib/errors.ts`
3. Validate input using `lib/validation.ts`
4. Protect with authentication check

### Add New Component

1. Create file: `components/[Component].tsx`
2. Add TypeScript interface for props
3. Export as named export
4. Use Tailwind classes for styling

### Modify Database Schema

1. Update Mongoose model in `models/[Model].ts`
2. Create migration script if needed
3. Update API endpoints that use the model
4. Update types in `types/index.ts`

## 📚 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [MongoDB Documentation](https://docs.mongodb.com)
- [NextAuth.js Documentation](https://next-auth.js.org)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)

## 📄 License

MIT

## 🤝 Support

For issues and questions:
1. Check this guide first
2. Review error messages carefully
3. Check browser console and server logs
4. Verify environment variables are set correctly

---

**Last Updated:** 2026-04-17
