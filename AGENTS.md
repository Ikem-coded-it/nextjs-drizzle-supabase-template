<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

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
- Database schema changes belong only in `src/db/schema.ts`. Do **not** add, edit, or delete generated migrations in `/drizzle` or `/drizzle/meta` (including `_journal.json` and `*_snapshot.json`); the maintainer runs `drizzle-kit generate` / `drizzle-kit migrate` locally. If schema changes are made, prompt the maintainer to run `drizzle-kit generate` and `drizzle-kit migrate`.
- Avoid writing raw SQL unless necessary
- Use zustand for global state management
- Do not hardcode routes inside component files, instead add them to the ApplicationRoutes object in /config/routes (create if it does not exist)
- Database (SQL) errors must never show up in a frontend toast message, that is a security risk

#Project structure
- Use and create route handlers in /app/api
- User and create server actions in /app/actions
- Commonly used components such as button go in /components/global
- Components specific to a particular page go in /components/pages
- Shadcn components go in /components/ui (shadcn components are installed, you do not create them)
- Create hooks in /hooks
- Typescript interfaces are created in /lib/interfaces
- Mock data and static text are created in /lib/store
- Utils and helper function and created in /lib/utils
- API services classes are created in /services
- Zustand state is created in /lib/store/zustand
- Supabase edge functions are created in /functions