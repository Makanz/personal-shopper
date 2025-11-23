# Personal Shopper

A Next.js application with a Node.js backend built using TypeScript and React.

## Features

- Next.js 16 with App Router
- TypeScript for type safety
- Tailwind CSS for styling
- REST API endpoints
- Client-side data fetching
- Form handling

## Getting Started

### Installation

```bash
npm install
```

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

### Build

```bash
npm run build
```

### Production

```bash
npm start
```

## Project Structure

```
personal-shopper/
├── src/
│   └── app/
│       ├── api/
│       │   └── users/
│       │       └── route.ts        # User API endpoints
│       ├── globals.css             # Global styles
│       ├── layout.tsx              # Root layout
│       └── page.tsx                # Home page
├── next.config.ts                  # Next.js configuration
├── tsconfig.json                   # TypeScript configuration
├── tailwind.config.ts              # Tailwind CSS configuration
└── package.json                    # Dependencies and scripts
```

## API Endpoints

### GET /api/users
Get all users

### POST /api/users
Create a new user

**Request body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com"
}
```

## Tech Stack

- **Framework**: Next.js 16
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Runtime**: Node.js
