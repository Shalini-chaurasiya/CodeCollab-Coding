# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## Run the application

Copy `backend/.env.example` to `backend/.env` and configure `MONGO_URI` and
`JWT_SECRET`. In one terminal from the repository root, run `npm run dev` for
the frontend. In another terminal, run `cd backend` and `npm run dev` for the
backend. The backend `PORT` defaults to `5000`, and `FRONTEND_URL` defaults to
`http://localhost:5173`.

In development, Vite proxies `/api` requests to `http://localhost:5000`, so the
signup, login, and password-reset forms use the backend routes without browser
CORS configuration. To use a different backend origin, set `VITE_API_URL` in
the frontend environment and set `FRONTEND_URL` in the backend environment to
the frontend origin. Configure SMTP in the backend `.env` with `SMTP_HOST`,
`SMTP_PORT`, `SMTP_USER`, and `SMTP_PASS` to deliver password-reset emails.
`SMTP_FROM` is optional and defaults to `SMTP_USER`. `SMTP_SECURE` is optional
and defaults to secure SMTP on port 465. Reset links expire after 15 minutes.

For social sign-in, configure the provider client IDs and secrets in
`backend/.env`. Register these callback URLs with Google, GitHub, and LinkedIn:
`http://localhost:5000/api/auth/oauth/google/callback`,
`http://localhost:5000/api/auth/oauth/github/callback`, and
`http://localhost:5000/api/auth/oauth/linkedin/callback`. Google credentials
are required for Google; GitHub and LinkedIn each need their own OAuth app
credentials. For deployment, set `BACKEND_URL` and `FRONTEND_URL` to the public
origins and register the corresponding production callback URLs.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
