# GoalFlow - Goal-Focused Calendar Application

## Overview

GoalFlow is a goal-focused calendar application that connects projects, goals, and aims to daily schedules. The application enables users to manage hierarchical project structures (Projects → Goals → Aims) while visualizing deadlines and milestones in an integrated monthly calendar view. The system emphasizes tracking progress toward goals and managing time effectively through the integration of task management with calendar events.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server with HMR support
- Wouter for client-side routing (lightweight alternative to React Router)
- ESM module format throughout the codebase

**UI Component System**
- Shadcn UI component library (New York variant) with Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Class Variance Authority (CVA) for component variant management
- Design system inspired by Linear and Notion aesthetics (documented in design_guidelines.md)

**State Management & Data Fetching**
- TanStack Query (React Query) for server state management, caching, and data synchronization
- React Hook Form with Zod for form handling and validation
- Local component state with React hooks

**Project Structure**
- `/client/src/pages` - Route-level components (calendar, projects, project-detail, goal-detail)
- `/client/src/components` - Reusable UI components organized by feature (calendar, projects, ui)
- `/client/src/lib` - Utility functions (date utilities, query client configuration)
- `/client/src/hooks` - Custom React hooks

### Backend Architecture

**Server Framework**
- Express.js RESTful API server
- HTTP-only server (no WebSocket implementation)
- Middleware: JSON body parsing, request logging, raw body capture for webhook support

**API Design Pattern**
- RESTful endpoints following resource-based URL structure
- CRUD operations for four main entities: Projects, Goals, Aims, Events
- POST endpoints: Full validation with insertSchema.parse() for date coercion
- PATCH endpoints: Partial validation with insertSchema.partial().parse()
- Error handling: ZodError returns 400, server errors return 500 with logging
- Consistent HTTP semantics throughout

**Code Organization**
- `/server/routes.ts` - API route definitions and handlers
- `/server/storage.ts` - Abstract storage interface with DbStorage implementation
- `/server/vite.ts` - Vite middleware integration for development
- `/shared/schema.ts` - Shared type definitions and validation schemas

**Data Model Hierarchy**
```
Projects (top-level organizational units)
  └── Goals (objectives within projects)
      └── Aims (tasks within goals)

Events (calendar items, optionally linked to projects)
```

### Data Storage

**Database Technology**
- PostgreSQL as the primary database (via Neon serverless)
- Drizzle ORM for type-safe database queries and migrations
- Database schema defined in `/shared/schema.ts` using Drizzle's schema builder

**Schema Design**
- All tables use varchar UUID primary keys with gen_random_uuid() defaults
- `projects` table: id, name, description, startDate, targetEndDate, color (varchar, nullable) - all NOT NULL except color
- `goals` table: id, projectId (FK), name, description, startDate, targetEndDate (all NOT NULL)
- `aims` table: id, goalId (FK), name, description, dueDate (nullable), completed (all others NOT NULL)
- `events` table: id, title, date, startTime, endTime, notes, projectId (nullable FK), goalId (nullable FK), recurrencePattern (nullable), recurrenceInterval (nullable), recurrenceDaysOfWeek (nullable), recurrenceEndDate (nullable)
- Cascade deletion: Deleting projects removes associated goals; deleting goals removes associated aims
- Foreign key constraints enforce referential integrity

**Storage Implementation**
- `IStorage` interface defines contract for data operations
- `DbStorage` class implements PostgreSQL persistence using Drizzle ORM
- Data persists permanently across server restarts
- Enhanced update sanitization prevents NOT NULL constraint violations
- Partial updates filter undefined and null values appropriately

**Type Safety**
- Drizzle-Zod integration generates Zod schemas from database schema
- Shared types between frontend and backend via `/shared` directory
- Insert schemas omit auto-generated fields (like UUIDs)

### Authentication and Authorization

**Current State**
- No authentication or authorization system implemented
- No user management or session handling
- Single-tenant application assumption

**Session Infrastructure (Prepared)**
- `connect-pg-simple` package installed for PostgreSQL session store
- Infrastructure ready for session-based authentication implementation

### Design System

**Typography**
- Inter font family via Google Fonts CDN
- Hierarchical type scale: 2xl → xl → lg → base → sm → xs
- Font weights: semibold (headings), medium (subheadings), normal (body)

**Spacing System**
- Tailwind spacing units: 2, 3, 4, 6, 8 for consistent layout
- Tight spacing (p-2) for compact components
- Standard spacing (p-4) between related elements
- Section spacing (p-6, py-8) for major content blocks

**Color System**
- CSS custom properties for theme values (HSL format)
- Semantic color naming: primary, secondary, muted, accent, destructive
- Light mode defined with dark mode infrastructure prepared
- Custom elevation system using shadow and opacity variables

**Interaction Patterns**
- `.hover-elevate` and `.active-elevate-2` utility classes for depth feedback
- Progress indicators showing completion percentage for goals/aims
- Badge components for deadlines and overdue status
- Countdown text displays ("5 days left", "2 days overdue")
- Project color coding: Events, goals, and aims display in their associated project's custom color
- Global search with keyboard shortcut (Cmd/Ctrl+K) for quick navigation

### Key Features

**Recurring Events (November 2025)**
- Events can repeat on daily, weekly, monthly, or yearly patterns
- Configurable recurrence interval (e.g., every 2 weeks)
- Weekly patterns support specific day selection (e.g., Mondays and Wednesdays)
- Recurrence end date configuration
- Instances generated on-the-fly using date range queries with 1000-iteration safety guard
- Recurring events display a repeat icon in the calendar view

**Project Color Coding (November 2025)**
- Projects can have custom hex colors assigned via color picker
- Event badges display in their associated project's color
- Goal badges use project color with white text for contrast
- Aim badges use project color for border and text (outline variant)
- Colors persist across all calendar views for consistent visual organization

**Global Search (November 2025)**
- Comprehensive search across all entities: projects, goals, aims, and events
- Accessible from header with keyboard shortcut (Cmd/Ctrl+K)
- Case-insensitive fuzzy matching on name/title and description/notes fields
- Search results grouped by entity type with appropriate badges
- Click-to-navigate functionality for quick access to any entity
- Real-time filtering as user types

## External Dependencies

### Third-Party UI Libraries
- **Radix UI** - Headless accessible component primitives (dialogs, dropdowns, tooltips, etc.)
- **Lucide React** - Icon library for consistent iconography
- **date-fns** - Date manipulation and formatting utilities
- **Embla Carousel** - Carousel/slider implementation

### Development Tools
- **TypeScript** - Type checking and enhanced developer experience
- **ESBuild** - Production build bundling for server code
- **Drizzle Kit** - Database migration management CLI
- **TSX** - TypeScript execution for development server

### Database & Hosting
- **Neon** - Serverless PostgreSQL database (@neondatabase/serverless package)
- Configured via `DATABASE_URL` environment variable
- Connection pooling handled by Neon's serverless driver

### Replit-Specific Integrations
- `@replit/vite-plugin-runtime-error-modal` - Development error overlay
- `@replit/vite-plugin-cartographer` - Code navigation tool
- `@replit/vite-plugin-dev-banner` - Development environment banner
- Conditional loading in non-production environments only

### Form Handling
- **React Hook Form** - Form state management
- **@hookform/resolvers** - Zod schema integration with forms
- **Zod** - Runtime type validation and schema definition

### Query & Data Management
- **TanStack Query** - Async state management, caching, and background refetching
- Configured with infinite staleTime and disabled auto-refetch
- Optimistic updates not currently implemented