### Artfolio

A full-stack social media platform for artists.

You can check out [the live demo here](https://artfolio-project.vercel.app/).

<br />

![main image](https://davidmaksic.vercel.app/artfolio/artfolio.png)

<br />

This is a full-stack monorepo application, with client done in **Vue** using **TypeScript**, and server set up with **Node.js** and **Express**.

**Better Auth** is used for authentication, with **Redis** caching the sessions. Emails are sent by Mailjet. Site is styled with Tailwind, and can be used on a variety of devices thanks to the responsive design.

**PostgreSQL** is used as this project's database, with **Drizzle** as its ORM. Zod ensures data validation, while **tRPC** is implemented for end-to-end type safety. **Playwright** covers E2E testing, with **Vitest** used for unit tests. Docker sets up local postgres and redis containers.

Application data is stored in Neon database. Upstash Redis is used for production Redis caching. Client is deployed on Vercel, while the server is hosted by Render.

<br />

## Main Feed

When entering the app, first thing user will see is the main feed. Header features page navigation and an option to sign in. Feed consists of up to 20 posts before user is prompted to load more with a button (to avoid infinite scroll). On the right side, user can see latest comments.

![main feed](https://davidmaksic.vercel.app/artfolio/artfolio-1.png)

<br />

## Post Detail

When user clicks on the post preview, they will see the post with more details, including engagement options like follow, like and bookmark. They can post comments and navigate to explore page through listed category/tags.

![post](https://davidmaksic.vercel.app/artfolio/artfolio-2.webp)

<br />

On mobile devices, user must scroll to see all mentioned post options.

![mobile post](https://davidmaksic.vercel.app/artfolio/artfolio-mobile-2-pt-2.png)

<br />

## Explore Page

On this page, user can see other people's posts, with search and multiple filter options. Explore is also limited in how many posts it shows before loading more through a button, to avoid infinite scroll.

![explore page](https://davidmaksic.vercel.app/artfolio/artfolio-3.webp)

<br />

Filters are abstracted into a drawer on mobile devices.

<br />

![mobile drawer](https://davidmaksic.vercel.app/artfolio/artfolio-mobile-3-pt-2.png)

<br />

## Authentication

Users can sign in through one-time-password (OTP) email, or by using Google/Discord OAuth.

![sign in page](https://davidmaksic.vercel.app/artfolio/artfolio-4.webp)

<br />

They will be greeted with short profile setup, which requires of them to fill their username and display name during the first step.

![profile setup pt1](https://davidmaksic.vercel.app/artfolio/artfolio-5.png)

<br />

On the second step (which is optional), user can fill some additional data about themselves. After this step, new user will be redirected to the main feed, where they will see posts of artists they can choose to follow.

![profile setup pt2](https://davidmaksic.vercel.app/artfolio/artfolio-6.png)

## Profile Page

This page showcases all posts of an artist on the right, with their profile information on the left.

![profile page](https://davidmaksic.vercel.app/artfolio/artfolio-7.webp)

<br />

Users can edit their profile information, update profile image, or delete their account.

![profile edit](https://davidmaksic.vercel.app/artfolio/artfolio-8.png)

<br />

When posting new art, users can select multiple images (up to 10), add description, choose a category, and add tags.

![new post](https://davidmaksic.vercel.app/artfolio/artfolio-9.png)

<br />

## Credits

Special thanks to <u>**[Jonas Schmedtmann](https://www.udemy.com/user/jonasschmedtmann/)**</u>; his work was an inspiration for most of my projects. If you are new at learning web development, check him out!

<br />
