# 🚀 NestJS + Prisma + Supabase Boilerplate

A minimal and production-ready backend boilerplate built with:

- **NestJS**
- **Prisma ORM**
- **PostgreSQL** (Supabase compatible)
- **Supabase**
- **TypeScript**

This boilerplate helps developers start a backend project quickly without repeating common setup steps.

---

# 📦 Tech Stack

- NestJS
- Prisma
- PostgreSQL
- Supabase
- TypeScript

---

# 🏗 Project Structure

```
src/
 ├── modules/              # Feature modules
 │    └── example/         # Example module (safe to delete)
 ├── core/                 # Shared infrastructure module
 │    ├── supabase/        # Supabase service
 │    ├── auth/guards/     # Auth guard
 ├── prisma/               # Prisma service & module
 ├── common/               # Shared utilities / filters
 ├── config/               # App configuration
 └── main.ts
```

---

# 🧠 Core Module

The `core` module centralizes shared infrastructure logic such as:

- Supabase client initialization
- Authentication guard
- Shared services

This keeps feature modules clean and focused on business logic.

---

## 🔹 Supabase Service

The Supabase service is responsible for:

- Initializing the Supabase client
- Managing authentication validation
- Providing reusable Supabase operations

This prevents multiple Supabase instances from being created across the application.

Example usage:

```ts
constructor(private readonly supabaseService: SupabaseService) {}

async getUser(token: string) {
  return this.supabaseService.verifyToken(token);
}
```

---

## 🔹 Auth Guard

A reusable NestJS guard that:

- Validates incoming JWT tokens
- Verifies tokens issued by Supabase
- Attaches authenticated user data to the request

Example usage:

```ts
@UseGuards(AuthGuard)
@Get()
findAll() {
  return this.service.findAll();
}
```

---

# ⚙️ Getting Started

## 1️⃣ Clone the Repository

```bash
git clone <your-repo-url>
cd <project-name>
```

---

## 2️⃣ Install Dependencies

```bash
npm install
```

---

## 3️⃣ Setup Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Update `.env`:

```env
DATABASE_URL="your_database_url"
SUPABASE_URL="your_supabase_url"
SUPABASE_ANON_KEY="your_supabase_anon_key"
PORT=3000
```

---

## 4️⃣ Run Prisma Migration

Create database tables:

```bash
npx prisma migrate dev --name init
```

If database already exists:

```bash
npx prisma generate
```

---

## 5️⃣ Start the Server

Development mode:

```bash
npm run start:dev
```

Production build:

```bash
npm run build
npm run start:prod
```

Server runs at:

```
http://localhost:3000
```

---

# 🧪 Example Module

This boilerplate includes an `example` module to demonstrate:

- Controller structure
- Service layer pattern
- Prisma integration
- Basic CRUD example

You can safely delete:

```
src/modules/example
```

when starting your own project.

---

# 🗄 Prisma Commands

Generate Prisma Client:

```bash
npx prisma generate
```

Create a migration:

```bash
npx prisma migrate dev --name migration_name
```

Reset database:

```bash
npx prisma migrate reset
```

Open Prisma Studio:

```bash
npx prisma studio
```

---

# 🧩 Creating a New Feature Module

Generate module:

```bash
nest generate module modules/<feature-name>
nest generate service modules/<feature-name>
nest generate controller modules/<feature-name>
```

Then:

1. Add Prisma model in `prisma/schema.prisma`
2. Run migration
3. Implement business logic

---

# 🔐 Environment Variables

Required:

```env
DATABASE_URL=
SUPABASE_URL=
SUPABASE_ANON_KEY=
PORT=
```

Optional:

```env
JWT_SECRET=
```

---
# 📌 Notes

- `.env` is ignored by git.
- Update `.env.example` when adding new environment variables.
- This boilerplate separates infrastructure (`core`) from business modules.
- Remove the example module before starting a real project.

---

## 🔄 Create Your Own Repository (Optional)

If you cloned this project and want to push to your own repository:

1. Remove original remote:

```bash
git remote remove origin
```

2. Create a new repository on GitHub

3. Add your repository as remote:

```bash
git remote add origin <your-new-repo-url>
```

4. Push:

```bash
git push -u origin main
```

---
# 🧠 Recommended Workflow

After cloning:

1. Configure `.env`
2. Run Prisma migration
3. Remove example module
4. Create feature modules
5. Start building your API

---

# 📄 License

MIT License

Copyright (c) 2026 <Your Name>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files, to deal in the Software
without restriction, including without limitation the rights to use, copy,
modify, merge, publish, distribute, sublicense, and/or sell copies of the Software.