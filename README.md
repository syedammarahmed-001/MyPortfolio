# Portfolio of Syed Ammar Ahmed

Next.js, React, TypeScript, Tailwind CSS, Motion (formerly Framer Motion) and three.js.

## Run it
    npm install
    npm run dev        # http://localhost:3000
    npm run build && npm start

## Edit it
- **All text, links and project status:** `lib/site.ts`
- **Email and GitHub:** fill in `email` and `github` at the top of `lib/site.ts`
- **Project status:** change `status` to `"Completed"` only for work that is live
- **Screenshots and videos:** put files in `public/media`, then list them in that project's `media`
  (`{ type: "image", src: "/media/cmms.png", alt: "Work order list" }`)
- **Resume:** replace `public/Syed-Ammar-Ahmed-Resume.pdf`, keeping the name. The PDF has your phone number; the website itself does not. The `/resume` page has its own bullet points in `components/resume.tsx`

- **3D story:** the words are `chapters` in `lib/site.ts`, the scenes are in `components/world.ts`

## Contact form
Copy `.env.example` to `.env.local` and add a Resend API key, your address and a verified sender.
Until then the form tells visitors that their message was not sent.

## Put it online
Push to GitHub, import the repository in Vercel, and add the same variables there.
Set `NEXT_PUBLIC_SITE_URL` to your live address.

## Structure
- `app/`: pages, SEO data and the contact endpoint
- `components/`: page sections, case study layout and interactive previews
- `preview/`: builds the same components as one static page (`npm run preview`)
