# QuestFill

AI-powered security questionnaire auto-filler for small B2B teams.

## Features

- **Knowledge Base**: Upload security documents (SOC2, policies, etc.) once
- **AI Extraction**: GPT-4o extracts security facts from your documents
- **Auto-Fill**: Upload questionnaires, AI generates answers instantly
- **Review & Edit**: Simple interface to review and edit AI-generated answers
- **Export**: Download completed questionnaires (Excel, Text)

## Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS, Shadcn/ui
- **Backend**: Next.js API Routes
- **Database**: Supabase (Postgres + Auth + Storage)
- **AI**: OpenAI GPT-4o
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+
- Supabase account
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/aparajithn/questfill.git
cd questfill
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
OPENAI_API_KEY=your_openai_api_key
```

4. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Setup

The database schema is automatically created in Supabase. See `schema.sql` for details.

## Deployment

Deploy to Vercel:

```bash
vercel --prod
```

Make sure to set environment variables in Vercel dashboard.

## License

MIT

## Support

For support, email support@questfill.com or open an issue.
