# BookNook — A Small Online Library

**Live Website:** https://booknook-client-jet.vercel.app/

**Client Repository:** https://github.com/mdmahdi-dev/booknook-client

**Server Repository:** https://github.com/mdmahdi-dev/booknook-server

BookNook is a small online library where readers can discover books, add new books, borrow available copies, and manage their borrowing activities. It provides a simple and responsive experience for exploring and managing a personal book collection.

## Features

- **Authentication:** Register and sign in using email/password or Google OAuth, powered by Better Auth.
- **Book Catalog:** Browse the library's collection with book covers, titles, authors, and categories.
- **New Arrivals:** Explore recently added books on the homepage.
- **Book Details:** View complete book information, including descriptions and contributor details.
- **Book Management:** Add, edit, and delete books added by the logged-in user.
- **Image Uploads:** Upload book cover images using ImgBB.
- **Borrowing System:** Borrow available books and manage borrowing records.
- **Book Returns:** Return borrowed books and automatically update available copies.
- **Availability Tracking:** Track available copies and prevent duplicate active borrowing.
- **Protected Routes:** Restrict private pages to authenticated users and preserve sessions across reloads.
- **Responsive Design:** Enjoy a consistent experience across desktop, tablet, and mobile devices.
- **Dark and Light Themes:** Switch between available appearance modes.

## Technology Stack

**Frontend**
- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui (Base UI / base-nova)
- Swiper
- Sonner

**Authentication**
- Better Auth
- MongoDB Adapter
- Google OAuth
- JWT

**Backend and Database**
- Express.js
- Node.js
- MongoDB

**Deployment**
- Vercel (Frontend)
- Render (Backend)

## Getting Started

### Prerequisites

- Node.js 20.19 or later
- npm
- MongoDB database
- Google OAuth credentials (optional)
- ImgBB API key (optional, for image uploads)

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/mdmahdi-dev/booknook-client.git
   ```

2. Navigate to the client directory:

   ```bash
   cd booknook-client
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create `.env.local` from `.env.example` and configure the required environment variables.

### Environment Variables

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection used by Better Auth |
| `DB_NAME` | MongoDB database name |
| `BETTER_AUTH_URL` | Application origin; must match the URL used to access the app |
| `BETTER_AUTH_SECRET` | Secret used by Better Auth |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `NEXT_PUBLIC_API_URL` | Express backend API base URL |
| `IMGBB_API_KEY` | API key for book cover image uploads |

Never commit `.env.local` or expose secret values.

### Run the Application

Start the sibling Express API from `../booknook-server` first.

Then start the frontend:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server with Turbopack |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
| `npm run lint` | Run ESLint |
| `npx next typegen && npx tsc --noEmit` | Generate Next.js types and run TypeScript checks |

## Google OAuth Configuration

BookNook uses Better Auth for Google authentication.

Configure a Google OAuth Web application in the Google Cloud Console.

**Local development redirect URI:**

```text
http://localhost:3000/api/auth/callback/google
```

**Production redirect URI:**

```text
https://booknook-client-jet.vercel.app/api/auth/callback/google
```

Add the corresponding application origins under Authorized JavaScript origins:

```text
http://localhost:3000
https://booknook-client-jet.vercel.app
```

Configure the Google Client ID and Client Secret in the environment variables. The redirect URI must match the `BETTER_AUTH_URL` origin.

## Project Structure

```text
booknook-client/
├── app/
│   ├── (auth)/
│   ├── (main)/
│   ├── api/
│   └── ...
├── components/
├── lib/
├── public/
├── .env.example
├── package.json
└── README.md
```

## Backend

The frontend communicates with the sibling Express API for book and borrowing operations.

**Backend Repository:** https://github.com/mdmahdi-dev/booknook-server

**Live Backend API:** https://booknook-server-eihr.onrender.com

## Useful Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Better Auth Documentation](https://www.better-auth.com/docs)
- [MongoDB Documentation](https://www.mongodb.com/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## Author

Developed as Programming Hero Assignment 8.
