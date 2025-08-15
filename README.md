# BUFFY AI - Business Validation Chatbot

## 🚀 Project Overview

**BUFFY** is a ruthless startup validator powered by AI - your business idea stress-tester that validates concepts before any toxic investor does. Built by **EFFECT3 Agency** for entrepreneurs who want honest, no-nonsense feedback on their business ideas.

**Live Demo**: [https://effect3.agency/buffy-ai](https://effect3.agency/buffy-ai)

## 🎯 Features

- **AI-Powered Business Validation**: Get brutally honest feedback on your startup ideas
- **Warren Buffett-Inspired Persona**: BUFFY channels the investment wisdom of legendary investors
- **Real-time Chat Interface**: Interactive conversation with intelligent follow-up questions
- **User Authentication**: Secure login/signup with Supabase
- **Chat History**: Save and revisit your validation sessions
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Export Functionality**: Download your validation sessions

## 🛠 Tech Stack

This project is built with modern web technologies:

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS + shadcn/ui components
- **Backend**: n8n workflow automation
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Deployment**: Hostinger (Apache)
- **State Management**: React Query (TanStack Query)

## 🏗 Architecture

- **Frontend**: React SPA with React Router
- **Backend**: n8n workflows handling AI processing
- **Database**: Supabase for user management and chat history
- **AI Integration**: Connected via n8n webhooks
- **Hosting**: Deployed as subdirectory on effect3.agency

## 🚀 Development Setup

### Prerequisites

- Node.js 18+ and npm
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/Effect3-Agency/buffy-ai-web.git

# Navigate to project directory
cd buffy-ai-web

# Install dependencies
npm install

# Start development server
npm run dev
```

### Environment Variables

**⚠️ IMPORTANT: Never commit actual environment files to Git!**

1. **Copy the template file:**
   ```bash
   # For local development
   cp .env.example .env.local

   # For production deployment
   cp .env.example .env.production
   ```

2. **Update the values in your environment file:**
   ```env
   VITE_SUPABASE_URL=your_actual_supabase_url
   VITE_SUPABASE_ANON_KEY=your_actual_supabase_anon_key
   VITE_N8N_WEBHOOK_URL=your_actual_n8n_webhook_url
   VITE_BASE_URL=/  # For development
   # VITE_BASE_URL=/buffy-ai/  # For production
   ```

3. **Environment files are ignored by Git** for security reasons

## 📦 Production Deployment

### Build for Production

```bash
# Create production build
npm run build

# Preview production build locally
npm run preview
```

### Deployment to Hostinger

The app is configured for subdirectory deployment at `/buffy-ai/`:

1. Build the project: `npm run build`
2. Upload `dist/` contents to `/public_html/buffy-ai/`
3. Ensure `.htaccess` files are properly configured for React Router

## 🔧 Configuration

### Subdirectory Deployment

The app is configured to run in a subdirectory with:
- Base path: `/buffy-ai/`
- React Router basename: `/buffy-ai`
- Asset paths: Relative to base path

### Environment Configuration

- **Development**: Uses local environment variables
- **Production**: Uses `.env.production` with production URLs

## 🎨 UI Components

Built with shadcn/ui components including:
- Custom chat interface
- Responsive sidebar
- Authentication forms
- Toast notifications
- Loading states
- Export functionality

## 🔐 Authentication

- Supabase Auth integration
- Email/password authentication
- Protected routes
- Session management
- User profile management

## 📱 Responsive Design

- Mobile-first approach
- Collapsible sidebar
- Touch-friendly interface
- Optimized for all screen sizes

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a Pull Request

## 📄 License

This project is proprietary software owned by EFFECT3 Agency.

## 🏢 About EFFECT3

EFFECT3 Agency specializes in AI-powered business solutions and digital transformation. Visit us at [effect3.agency](https://effect3.agency)

## 📞 Support

For support or questions, contact EFFECT3 Agency through our website or GitHub issues.
