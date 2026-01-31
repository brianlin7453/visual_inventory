# Copilot Instructions for AI Agents

## Project Overview
- **Friendly Spirits** is a Next.js 14 full-stack inventory management system for spirits, wine, and beverages.
- Uses **TypeScript**, **Chakra UI** (with custom theming), **Tailwind CSS** utilities, and **Prisma ORM** (MySQL backend).
- Key features: barcode-based item lookup, responsive UI, dark mode, real-time feedback, and robust form validation.

## Architecture & Key Patterns
- **API routes**: Located in `src/app/api/items/` (RESTful endpoints for inventory CRUD, barcode search).
- **UI Components**: In `src/app/components/` (e.g., `ItemForm.tsx`, `ItemsTable.tsx`, `Sidebar.tsx`).
- **Custom Hooks**: `src/hooks/useInventory.ts` centralizes inventory logic for UI/API integration.
- **Prisma Client**: Initialized in `src/lib/prisma.ts`. Schema in `prisma/schema.prisma`.
- **Types**: Shared TypeScript types in `src/types/inventory.ts`.
- **Styling**: Chakra UI theme in `src/lib/theme.ts`, global styles in `src/app/globals.css`.

## Developer Workflows
- **Install**: `npm install`
- **Migrate DB**: `npx prisma migrate deploy`
- **Generate Prisma Client**: `npx prisma generate`
- **Run Dev Server**: `npm run dev` (Next.js on [http://localhost:3000](http://localhost:3000))
- **Environment**: Set `DATABASE_URL` in `.env` (see `.env.example`).

## Conventions & Practices
- **API**: Use RESTful patterns for `/api/items` endpoints. Barcode is a key identifier.
- **Validation**: Client-side form validation is required for all item forms.
- **State**: Use React hooks for state and data fetching (see `useInventory.ts`).
- **Styling**: Prefer Chakra UI components, use Tailwind for utility classes.
- **Types**: Always use shared types from `src/types/inventory.ts` for API and UI consistency.
- **Prisma**: All DB access via Prisma client. Update schema in `prisma/schema.prisma` and run migrations.

## Integration Points
- **Database**: MySQL via Prisma ORM.
- **UI**: Chakra UI + Tailwind CSS.
- **API**: Next.js App Router API routes.

## Examples
- To add a new inventory field, update `prisma/schema.prisma`, regenerate the client, and update types/components accordingly.
- For new API endpoints, add handlers in `src/app/api/items/` and update `useInventory.ts` if needed.

Refer to the [README.md](../README.md) for more details on setup and API endpoints.
