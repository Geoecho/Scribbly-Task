# Scribbly - Note-Taking Application

## Overview

Scribbly is a full-stack note-taking application with AI-powered features. Users create "scribbles" (quick thoughts/notes) that AI analyzes to suggest actionable tasks. Tasks are independent entities that can be organized, scheduled, and tracked. Features include dark mode, AI summaries, task suggestions, and a calendar view.

## Recent Changes (Nov 9, 2025)

### Latest Updates (Nov 9)
- **Fully Standalone Mode**: App now runs completely standalone without any external dependencies
  - In-memory storage (MemStorage) for data when no database is configured
  - Auto-detection: Uses PostgreSQL if DATABASE_URL is set, otherwise uses in-memory storage
  - Session management works with both database and memory stores
  - Perfect for local Windows servers, downloads, and offline use
- **AI Optional**: All AI features gracefully disabled when OpenAI API key is not configured
  - Core functionality (tasks, scribbles, calendar) works perfectly without AI
  - AI features show friendly messages when unavailable
- **Font Size Settings**: Visual button-based font size picker (small/medium/large) in Settings
- **FAB Improvements**: Fixed refresh issue when clicking FAB button
- **UI Polish**: Better glass card styling, improved calendar layout, refined spacing

### Earlier Updates (Nov 6)
- **Navigation Restructure**: Removed Scribbles and Tasks from navigation bar. Now showing: Home, Calendar, Profile (avatar), and AI Chat. Tasks and Scribbles are accessed from the Home page.
- **Profile Page**: New dedicated profile page integrating all settings (dark mode, notifications, auto-summaries, voice input, font size) with user avatar display.
- **AI Chat**: Full ChatGPT-style conversational AI interface using Replit's OpenAI AI Integrations (gpt-5 model). Features real-time streaming-like responses, message history, and chat management.
- **Home Page Updates**: Changed heading to "Let's get it done" with subtitle "All your tasks and scribbles await". Maintained collapsible sections for tasks and scribbles.
- **Framer Motion Animations**: Added consistent entrance animations across Home, Tasks, Scribbles, Profile, and AI Chat pages with staggered effects.

### Earlier Updates
- **Data Model Restructure**: Tasks are now independent from scribbles. Scribbles are quick thoughts that AI analyzes to suggest tasks.
- **Dark Mode**: Implemented fully functional dark mode with theme provider and localStorage persistence.
- **Settings**: All settings toggles now functional (dark mode, notifications, AI preferences).
- **UI Polish**: Hidden scrollbars globally for app-like experience, responsive calendar, modern theming.
- **AI Task Suggestions**: New feature where AI suggests actionable tasks based on scribble content.

## User Preferences

Preferred communication style: Simple, everyday language.
Key requests: 
- App-like experience (no scrollbars), fully functional settings, independent tasks
- Fully standalone - works on local Windows servers without external dependencies
- AI features optional, core functionality works without API keys
- Glass UI design with modern iOS-style aesthetics

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type safety and modern component patterns
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing instead of React Router
- Path aliases configured for clean imports (@/, @shared/, @assets/)

**UI Component System**
- Shadcn/ui component library with Radix UI primitives for accessible, unstyled components
- "New York" style variant selected for component aesthetics
- Tailwind CSS for utility-first styling with custom color variables
- CSS variables for theming support (light mode currently implemented)
- Custom fonts: Inter, Poppins, DM Sans, Fira Code, and Geist Mono

**State Management**
- TanStack Query (React Query) for server state management and caching
- Custom query client configuration with disabled auto-refetching to reduce unnecessary network requests
- Local React state for UI interactions

**Component Organization**
- Page components: Home, Scribbles, Tasks, Calendar, Profile, AIChat
- Reusable components: ScribbleCard, ScribbleDialog, TaskDialog, Onboarding, ThemeProvider
- Full shadcn/ui component library integration (40+ components)
- Dark mode support via ThemeProvider with localStorage persistence
- Framer Motion animations for page transitions and element entrance effects

### Backend Architecture

**Server Framework**
- Express.js for REST API endpoints
- TypeScript with ES modules for modern JavaScript features
- Custom middleware for request logging with response capture

**API Design**
- RESTful endpoints for scribbles, tasks, and suggested tasks
- CRUD operations: GET, POST, PATCH, DELETE
- AI endpoints: POST /api/scribbles/:id/summary, POST /api/ai/chat
- Validation using Zod schemas from shared directory

**Development Environment**
- Vite middleware integration in development mode for seamless HMR
- Static file serving in production
- Replit-specific plugins for development tooling (cartographer, dev banner, runtime error overlay)

### Data Storage

**Standalone Architecture**
- **Auto-detection**: Automatically selects storage backend based on environment
  - With `DATABASE_URL` → PostgreSQL (DBStorage)
  - Without `DATABASE_URL` → In-memory (MemStorage)
- **Zero-config**: App runs immediately without any setup or configuration
- **Data persistence**: 
  - MemStorage: Data stored in memory (resets on server restart)
  - DBStorage: Permanent storage in PostgreSQL database

**Database (Optional)**
- PostgreSQL as the optional database backend
- Neon serverless PostgreSQL for cloud hosting (when using Replit)
- WebSocket connection support for Neon's serverless architecture
- Connection via `DATABASE_URL` environment variable

**ORM & Schema Management**
- Drizzle ORM for type-safe database queries (when using DBStorage)
- Schema-first approach with TypeScript types generated from database schema
- Migration system using drizzle-kit
- Schema location: shared/schema.ts for frontend/backend sharing

**Data Models**
- **Users**: id, username, email, password, emailVerified, createdAt
- **Scribbles**: id, title, content, aiSummary, createdAt, updatedAt
- **Tasks**: id, title, description, completed, priority, dueDate, dueTime, location, repeat, createdAt, updatedAt
- **SuggestedTasks**: id, scribbleId (foreign key), taskSuggestion, accepted, createdAt
- **ChatSessions**: id, title, createdAt, updatedAt
- **ChatMessages**: id, sessionId (foreign key), role, content, taskCreated, createdAt
- Cascade deletion: suggested tasks deleted with parent scribble, chat messages deleted with parent session

**Storage Layer**
- Interface-based storage pattern (IStorage) for provider swapping
- **MemStorage**: In-memory implementation using JavaScript Maps
  - Instant setup, no configuration needed
  - Perfect for development, testing, and standalone deployments
  - Data resets on server restart
- **DBStorage**: PostgreSQL implementation using Drizzle ORM
  - Permanent data persistence
  - Requires DATABASE_URL configuration
  - Aggregated queries for scribbles with suggested tasks

### External Dependencies

**AI Integration (Optional)**
- OpenAI API for AI-powered features (optional)
- GPT-5 model for conversational AI chat
- GPT-4o-mini for summaries and task suggestions
- Configuration via environment variables (optional):
  - `AI_INTEGRATIONS_OPENAI_API_KEY` or `OPENAI_API_KEY`
  - `AI_INTEGRATIONS_OPENAI_BASE_URL` (optional)
- Graceful degradation: AI features disabled when key not configured
- API endpoints (return friendly errors when AI unavailable): 
  - POST /api/scribbles/:id/generate-summary (AI scribble summaries)
  - POST /api/scribbles/:id/suggest-tasks (AI task suggestions)
  - POST /api/ai/chat (conversational AI chat)
  - POST /api/ai/create-task (natural language task creation)

**Session Management**
- Auto-detection based on DATABASE_URL:
  - With database → PostgreSQL session store (connect-pg-simple)
  - Without database → In-memory session store (memorystore)
- Session configuration:
  - 7-day cookie expiration
  - HTTP-only, secure in production
  - SameSite: lax for CSRF protection

**UI Component Libraries**
- Radix UI primitives (25+ component packages)
- Lucide React for icons
- date-fns for date formatting and manipulation
- embla-carousel-react for carousel functionality
- cmdk for command palette interface
- vaul for drawer components

**Form Management**
- React Hook Form for form state management
- @hookform/resolvers for validation integration
- Zod for schema validation (shared between client and server)

**Styling Dependencies**
- Tailwind CSS with autoprefixer
- class-variance-authority for component variants
- clsx and tailwind-merge (via cn utility) for conditional classes

**Development Tools**
- tsx for running TypeScript directly in development
- esbuild for production server bundling
- Replit-specific Vite plugins for enhanced development experience
- TypeScript compiler for type checking (tsc)

### Build & Deployment

**Scripts**
- `dev`: Development mode with tsx and hot reloading
- `build`: Production build (Vite for client, esbuild for server)
- `start`: Production server execution
- `check`: TypeScript type checking
- `db:push`: Database schema migration

**Build Output**
- Client: dist/public (Vite bundled assets)
- Server: dist/index.js (esbuild bundled)
- Separate TypeScript compilation cache for incremental builds

### Standalone Deployment

**Running Without Dependencies**
The app is designed to run completely standalone:
1. No database required (uses in-memory storage automatically)
2. No API keys needed (AI features gracefully disabled)
3. No external services required
4. Works on local Windows, Mac, Linux servers

**Local Setup**
```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Or build and run in production
npm run build
npm start
```

**Optional Configuration**
Create a `.env` file to enable optional features:
```env
# Optional: Enable persistent database storage
DATABASE_URL=postgresql://user:pass@localhost:5432/scribbly

# Optional: Enable AI features
OPENAI_API_KEY=your-openai-api-key

# Optional: Custom session secret
SESSION_SECRET=your-random-secret-key
```

**Environment Detection**
The app automatically detects the environment and logs:
- `📦 Using in-memory storage (no database configured)` - Standalone mode
- `🗄️  Using PostgreSQL database storage` - Database mode