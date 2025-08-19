# 🚀 Admin Panel - Next.js Application

A modern, enterprise-grade admin panel built with **Next.js 15**, **NextAuth.js**, and **shadcn/ui**. This application provides a robust foundation for building scalable admin interfaces with advanced user management and authentication systems.

## ✨ Features

- 🔐 **Authentication** - NextAuth.js with JWT strategy and role-based access control
- 👥 **User Management** - Full CRUD operations with advanced filtering and pagination
- 🎨 **Modern UI** - shadcn/ui components with dark/light theme support
- 📱 **Responsive Design** - Mobile-first approach with Tailwind CSS
- 🗄️ **Database** - MySQL with Prisma ORM for type-safe database operations
- 🔒 **Security** - Password hashing with bcrypt, middleware protection
- 📊 **Advanced Tables** - Google Sheets-like filtering, sorting, and pagination
- 🎯 **TypeScript** - Full type safety throughout the application

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- MySQL database
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/admin-panel-nextjs.git
   cd admin-panel-nextjs
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` with your configuration:
   ```env
   DATABASE_URL="mysql://username:password@host:3306/database_name"
   NEXTAUTH_SECRET="your-32-character-secret-key-here"
   NEXTAUTH_URL="http://localhost:3000"
   ```

4. **Set up the database**
   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔐 Default Login

- **Username**: `admin`
- **Password**: `Admin123`

⚠️ **Important**: Change these credentials in production!

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication routes
│   │   └── login/         # Login page
│   ├── (dashboard)/       # Protected dashboard routes
│   │   └── users/         # User management
│   ├── api/               # API routes
│   │   ├── auth/          # NextAuth.js endpoints
│   │   └── users/         # User CRUD operations
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/             # Reusable components
│   ├── layout/            # Layout components
│   ├── table/             # Table components
│   └── ui/                # shadcn/ui components
├── hooks/                  # Custom React hooks
├── lib/                    # Utility libraries
└── types/                  # TypeScript type definitions
```

## 🛠️ Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | MySQL connection string | Yes |
| `NEXTAUTH_SECRET` | Secret key for NextAuth.js | Yes |
| `NEXTAUTH_URL` | Base URL of your application | Yes |

### Database Schema

The application uses Prisma with the following main models:

- **User**: Authentication and user management
- **Session**: NextAuth.js session management
- **Account**: NextAuth.js account linking

## 🎨 UI Components

This project uses **shadcn/ui** components built on top of Tailwind CSS:

- **Theme Support**: Dark/light mode with system preference detection
- **Responsive Design**: Mobile-first approach
- **Accessibility**: WCAG compliant components
- **Customization**: Easy to customize and extend

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure session management
- **Role-Based Access**: ADMIN and USER roles
- **Middleware Protection**: Route-level security
- **Input Validation**: Server and client-side validation
- **Soft Delete**: Data recovery capabilities

## 📊 Advanced Table System

The user management system includes:

- **Global Search**: Search across all columns
- **Column Filters**: Type-specific filtering (text, date, select)
- **Sorting**: Multi-column sorting with visual indicators
- **Pagination**: Configurable page sizes
- **Filter Chips**: Visual representation of active filters
- **Responsive Design**: Works on all device sizes

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy automatically on push

### Docker

```bash
docker build -t admin-panel .
docker run -p 3000:3000 admin-panel
```

### Manual Deployment

```bash
npm run build
npm run start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Use shadcn/ui components for consistency
- Write meaningful commit messages
- Test your changes thoroughly
- Update documentation as needed

## 📚 Documentation

Comprehensive documentation is available in the root `Documentation/` folder of this repository:

- **Architecture Overview** - System design and principles
- **User Management System** - Complete user management guide
- **Table Filtering System** - Advanced table features
- **Authentication Setup** - NextAuth.js configuration
- **Development Guide** - Best practices and workflows
- **Deployment Guide** - How to deploy this application

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Verify your `DATABASE_URL` in `.env.local`
   - Ensure MySQL server is running
   - Check firewall settings

2. **NextAuth.js Errors**
   - Generate a new `NEXTAUTH_SECRET`
   - Verify `NEXTAUTH_URL` matches your setup

3. **Build Errors**
   - Clear `.next` folder: `rm -rf .next`
   - Reinstall dependencies: `rm -rf node_modules && npm install`

### Getting Help

- Check the [Documentation](Documentation/) folder
- Review [Next.js documentation](https://nextjs.org/docs)
- Check [shadcn/ui documentation](https://ui.shadcn.com)
- Open an issue on GitHub

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [shadcn/ui](https://ui.shadcn.com/) - UI components
- [NextAuth.js](https://next-auth.js.org/) - Authentication
- [Prisma](https://www.prisma.io/) - Database ORM
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework

## 📞 Support

If you need help or have questions:

1. Check the documentation first
2. Search existing issues
3. Open a new issue with detailed information
4. Include your environment details and error messages

---

**🎉 Happy coding! This admin panel is ready to power your next big project!** 🚀