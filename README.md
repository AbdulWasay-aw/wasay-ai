# Wasay AI

A polished, responsive AI chat website with browser-local conversation history and a server-side Hugging Face chat endpoint.

## What's included

- Premium dark interface with optional light mode
- Responsive layout for desktop and mobile
- Multiple conversations saved in this browser
- Model selector (Qwen 2.5 7B and Llama 3.1 8B)
- Server-side API proxy so your Hugging Face token is not exposed to visitors
- Vercel deployment configuration

## Important about "free"

The website code and Vercel Hobby hosting can be used at no cost within the platform's limits. AI inference is a separate service: Hugging Face Inference Providers may require credits or payment depending on the account, model and provider. Do not assume unlimited free generations. Check current access and pricing before relying on it.

## 1. Get your Hugging Face token

1. Create or sign in to an account at https://huggingface.co/
2. Open https://huggingface.co/settings/tokens
3. Create a fine-grained token with permission to make calls to Inference Providers.
4. Keep the token private. Never paste it into `app.js`, `index.html`, or any public repository.

## 2. Run locally

Requires Node.js 20+ and npm.

This project uses Vercel's local development server to run the `/api/chat` function:

```bash
npm install -g vercel
vercel dev
```

When prompted, link or create a Vercel project. Then create a local `.env.local` file:

```env
HF_TOKEN=hf_your_real_token
```

Restart `vercel dev`, then open the local URL it prints (usually http://localhost:3000).

## 3. Deploy free on Vercel

1. Create a GitHub repository and upload the contents of this folder.
2. Sign in at https://vercel.com/ and import that repository.
3. Keep the default project settings; this is a static site with a Vercel Function.
4. In Vercel, open Project Settings → Environment Variables.
5. Add `HF_TOKEN` with your Hugging Face token for Production and Preview.
6. Redeploy the project.

Vercel Hobby is a free hosting tier with usage limits. Hugging Face inference availability and cost are separate from hosting.

## 4. Troubleshooting

- **Server setup incomplete:** `HF_TOKEN` is missing from Vercel environment variables.
- **401 / 403:** check token validity and Inference Providers permission.
- **402 / insufficient credits:** the provider account needs available inference credits.
- **404 / model not available:** check that the selected model currently has a supported Inference Provider. Change the model in `app.js` and the allow-list in `api/chat.js` together.
- **429:** provider rate limit or quota reached; wait and retry.

## Project structure

```text
wasay-ai/
├── api/
│   └── chat.js
├── app.js
├── index.html
├── styles.css
├── vercel.json
├── .env.example
├── .gitignore
└── README.md
```
