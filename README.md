# AI Chat Application

A complete AI chat application built with Next.js, featuring image generation and Instagram scraping tools powered by Groq AI.

## Features

- **Authentication** - Email/password signup and signin with Supabase
- **AI Chat** - Powered by Groq (Llama 3.3 70B) with streaming support
- **Image Generation** - Generate images using Replicate's prunaai/p-image model
- **Instagram Scraper** - Search popular Instagram posts using Apify
- **Replicate Instagram Image** - Create AI-generated images inspired by Instagram content
- **Persistent Chat History** - All chats saved to Supabase PostgreSQL

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui
- **Backend**: Next.js API Routes
- **Database & Auth**: Supabase (PostgreSQL, Auth, RLS)
- **AI**: Groq API (Llama 3.3 70B)
- **Image Generation**: Replicate
- **Web Scraping**: Apify

## Prerequisites

1. **Supabase Account** - [supabase.com](https://supabase.com)
2. **Groq API Key** - [console.groq.com](https://console.groq.com)
3. **Replicate API Token** - [replicate.com](https://replicate.com)
4. **Apify API Token** - [apify.com](https://apify.com)

## Setup

### 1. Clone and Install

```bash
cd ai-chat-app
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API and copy your URL and anon key
3. Run the SQL migration in the Supabase SQL Editor:
   - Open `supabase/migrations/001_initial_schema.sql`
   - Copy and execute the contents in Supabase SQL Editor

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your values:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

# Groq API
GROQ_API_KEY=your-groq-api-key

# Replicate API
REPLICATE_API_TOKEN=your-replicate-api-token

# Apify API
APIFY_API_TOKEN=your-apify-api-token
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
ai-chat-app/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/           # Auth API routes
│   │   │   ├── chat/           # Chat API route
│   │   │   └── chats/          # Chat management API
│   │   ├── auth/               # Auth page
│   │   ├── chat/               # Chat page
│   │   ├── layout.tsx          # Root layout
│   │   └── page.tsx            # Home redirect
│   ├── components/
│   │   ├── ui/                 # shadcn/ui components
│   │   ├── chat-container.tsx  # Main chat container
│   │   ├── chat-input.tsx      # Message input
│   │   ├── chat-message.tsx    # Message display
│   │   └── chat-sidebar.tsx    # Chat history sidebar
│   ├── lib/
│   │   ├── groq.ts             # Groq AI client
│   │   ├── supabase/           # Supabase clients
│   │   └── tools/              # Tool implementations
│   └── types/
│       └── database.ts         # Supabase types
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
├── .env.local
├── .env.example
└── README.md
```

## AI Tools

### 1. generate_image
Generate an image from a text prompt.

```
User: Generate an image of a sunset over mountains
```

### 2. scrape_instagram_popular
Search for popular Instagram posts.

```
User: Find popular #photography posts on Instagram
```

### 3. replicate_instagram_image
Generate an image inspired by Instagram content.

```
User: Create an artistic image based on nature photography themes
```

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy!

### Environment Variables for Vercel

Make sure to add all environment variables from `.env.example` in your Vercel project settings.

## Database Schema

### Tables

- **users** - User profiles linked to auth.users
- **chats** - Chat conversations
- **messages** - Individual messages with tool call support

### RLS Policies

All tables have Row Level Security enabled with policies ensuring users can only access their own data.

## License

MIT
