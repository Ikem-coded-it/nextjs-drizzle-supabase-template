@AGENTS.md

# Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Drizzle ORM
- PostgreSQL
- Vercel deployment
- Supabase bucket file storage
- Resend for emails

# Rules

- Use server components by default
- Avoid client components unless necessary
- Use Zod for validation
- Use React Hook Form for forms
- Keep components modular
- Prefer composition over prop drilling
- Use react query for api calls
- Database schema changes belong only in `src/db/schema.ts`. Do **not** add, edit, or delete generated migrations in `/drizzle` or `/drizzle/meta` (including `_journal.json` and `*_snapshot.json`); the maintainer runs `drizzle-kit generate` / `drizzle-kit migrate` locally.
- Avoid writing raw SQL unless necessary
- Use zustand for global state management
- Do not hardcode routes inside component files, instead add them to the ApplicationRoutes object in /config/routes (create if it does not exist)
- Database (SQL) errors must never show up in a frontend toast message, that is a security risk
- Supabase edge functions are created in /functions

# Styling

- Use Tailwind only
- Use shadcn/ui components
- Maintain consistent spacing

# Database

- Drizzle ORM only
- Never write raw SQL unless necessary