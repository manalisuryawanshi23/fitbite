# Replit.md

## Overview

FitBite is an AI-powered nutrition and meal planning application that generates personalized 7-day meal plans based on user preferences, fitness goals, and cultural cuisine choices. The application uses Google's Gemini 2.5 Flash model to create customized meal plans and provides features for progress tracking, PDF export, and meal plan sharing.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

**January 31, 2025:**
- Migrated from OpenAI to Google Gemini API due to quota limitations
- Updated AI meal plan generation to use Gemini 2.5 Flash model
- Enhanced error handling for Gemini API responses
- Updated frontend messaging to reflect Gemini integration

## System Architecture

FitBite follows a full-stack architecture with a clear separation between frontend, backend, and data layers:

### Frontend Architecture
- **React 18** with TypeScript for the user interface
- **Vite** as the build tool and development server
- **Wouter** for client-side routing (lightweight alternative to React Router)
- **TanStack Query** for server state management and caching
- **shadcn/ui** component library built on Radix UI primitives
- **Tailwind CSS** for styling with custom CSS variables for theming

### Backend Architecture
- **Express.js** server with TypeScript
- **RESTful API** design for all endpoints
- **Session-based authentication** using Replit Auth (OpenID Connect)
- **PostgreSQL** database with Drizzle ORM for type-safe database operations
- **Google Gemini integration** for AI-powered meal plan generation
- **PDF generation** using PDFKit for meal plan exports

### Database Design
- **PostgreSQL** as the primary database
- **Drizzle ORM** for schema definition and migrations
- **Neon Database** as the serverless PostgreSQL provider
- Session storage for authentication persistence

## Key Components

### Authentication System
- **Replit Auth integration** using OpenID Connect
- **Session management** with PostgreSQL session store
- **Middleware protection** for authenticated routes
- **User profile management** with fitness goals and preferences

### AI Meal Planning Engine
- **Google Gemini 2.5 Flash integration** for intelligent meal plan generation
- **Cultural cuisine support** (Indian, Mediterranean, Asian, American)
- **Dietary preference handling** (Vegetarian, Vegan, Keto, Diabetic-friendly)
- **Fitness goal alignment** (Weight loss, Weight gain, Maintenance)
- **7-day structured meal plans** with breakfast, lunch, dinner, and snacks

### Progress Tracking
- **Weight tracking** with historical data
- **Goal progress visualization** with percentage completion
- **Notes and milestone tracking**
- **Achievement system** for user motivation

### PDF Export System
- **PDFKit integration** for professional meal plan documents
- **Branded design** with FitBite styling
- **Complete meal plan export** including all days and nutritional information

## Data Flow

1. **User Authentication**: Users authenticate via Replit Auth, sessions stored in PostgreSQL
2. **Profile Setup**: Users complete their fitness profile (goals, preferences, measurements)
3. **Meal Plan Generation**: User preferences sent to Google Gemini API, structured response parsed and stored
4. **Meal Plan Storage**: Generated plans stored in database with associated meals for each day
5. **Progress Tracking**: Users log weight and notes, stored with timestamps for historical tracking
6. **PDF Export**: Meal plans converted to PDF format using server-side rendering

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL connection
- **drizzle-orm**: Type-safe database ORM
- **@google/genai**: Official Google Gemini API client
- **pdfkit**: PDF generation library
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session store

### UI Dependencies
- **@radix-ui/***: Accessible UI primitives
- **@tanstack/react-query**: Server state management
- **react-hook-form**: Form handling with validation
- **@hookform/resolvers**: Zod integration for form validation
- **lucide-react**: Icon library

### Development Dependencies
- **vite**: Fast build tool and dev server
- **typescript**: Type safety
- **tailwindcss**: Utility-first CSS framework
- **drizzle-kit**: Database migrations and schema management

## Deployment Strategy

### Development Environment
- **Vite dev server** for frontend with HMR
- **tsx** for running TypeScript server code
- **Replit integration** with cartographer plugin for development

### Production Build
- **Vite build** for optimized frontend bundle
- **esbuild** for server compilation to single bundle
- **Static file serving** from Express server
- **Environment variable configuration** for database and API keys

### Database Management
- **Drizzle migrations** for schema versioning
- **Neon Database** for serverless PostgreSQL hosting
- **Session table** required for Replit Auth compliance

### Key Architectural Decisions

1. **Drizzle over Prisma**: Chosen for better TypeScript integration and smaller bundle size
2. **Wouter over React Router**: Lightweight routing solution suitable for the application's simple navigation needs
3. **TanStack Query**: Provides excellent caching and synchronization for server state
4. **shadcn/ui**: Offers consistent, accessible components with easy customization
5. **Session-based auth**: Required by Replit Auth, provides good security for the use case
6. **Google Gemini 2.5 Flash**: Advanced model provides excellent results for meal plan generation with structured JSON output
7. **PDF generation on server**: Ensures consistent formatting and reduces client-side complexity

The architecture prioritizes type safety, developer experience, and scalability while maintaining simplicity and performance.