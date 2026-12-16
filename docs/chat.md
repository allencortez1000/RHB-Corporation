# The chat

Every page except the walkthrough has an "Ask us" button in its bottom right corner. It opens a chat where a visitor can ask about the house models, the projects, and how to buy, in English, Tagalog or Taglish. The answers come from Claude (Anthropic's AI), which is given everything the website says and told to answer from that alone.

The chat was added on 16 December 2026 at the owner's request.

## What it knows, and what it will not say

`npm run build` writes what the chat knows into `netlify/functions/chat/knowledge.mjs`, from the site itself:

- the facts in `src/data/` (the company's contacts, the projects with their status and DHSUD numbers, and the house models with their sizes and rooms);
- the words of every page, as built (room sizes from the scroll stories included). The 404 and thank-you pages are left out.

So when the site changes, build again and the chat knows it. Nothing else goes in: not the architect's plans, the client's photos or the notes kept off the repository.

Its instructions (`RULES` in `netlify/functions/chat/chat.mjs`) keep to the owner's decisions of 11 December 2026:

- no prices, payment terms, reservation fees, lot sizes, lot types or availability; it gives the approved words ("Contact Us for Pricing and Payment Terms"), the phone number and the visit form instead;
- no promises, and no personal details asked for in the chat;
- nothing that is not on the website: it says it does not know, and gives the office's number.

## How it works

1. `src/components/Chat.jsx` sends the conversation to `/api/chat`. The answer streams back as plain text, and its page paths, web addresses and phone number become links. The conversation is kept for the visit (sessionStorage), so it follows the visitor from page to page. The round arrow beside the close button starts a new chat: it wipes the conversation, and drops an answer still on its way.
2. `/api/chat` is a Netlify Function (`netlify/functions/chat/chat.mjs`). It checks the request, then asks Claude with the rules and the knowledge, cached so that repeated questions cost less.
3. If Claude declines a question, the API answers with a fallback model (`fallbacks: "default"`).

Limits, so one visitor cannot run up the bill: 20 turns a conversation, 1,500 characters a question, 20 questions an address in 10 minutes, and requests only from the website's own pages.

## Setting it up on Netlify

The key never goes in the repository: this repository is public. `.env` is in `.gitignore`.

1. In the Netlify dashboard, open the site, then **Site configuration > Environment variables**.
2. Add `private_api` with the Claude API key (from platform.claude.com, **API Keys**).
3. Optionally add `model`. Without it the chat uses `claude-opus-5-5`.
4. Deploy again (**Deploys > Trigger deploy**), so the function picks the variables up.

Netlify installs `@anthropic-ai/sdk` from `package.json` and bundles the function (`[functions]` in `netlify.toml`).

The value is read leniently: quotes around it, spaces, or the name pasted in front (`private_api=sk-ant-…`) are dropped. When a question fails, the chat's answer ends with a code, and the function's log (**Logs > Functions > chat** in Netlify) has the full error:

| What the chat says | Why | What to do |
|---|---|---|
| "the chat is not available right now" | `/api/chat` gave no answer: the variable is missing (503), or the function is not deployed (404) | Add `private_api` with the **Functions** scope, then deploy again |
| "may problema sa chat ngayon (error 401)" | The key is wrong or was revoked. (Another cause, found on 16 December 2026 when the chat worked locally but gave 401 on Netlify: Netlify's AI Gateway can set `ANTHROPIC_BASE_URL` in every function, and the SDK would send the key there. The function now names `https://api.anthropic.com` itself, so that cannot happen.) | Paste the key again, exactly as platform.claude.com shows it, and deploy again |
| "(error 404)" | The `model` value is not a model name | Delete `model`, or set it to `claude-opus-5-5`, and deploy again |
| "(error 400)" | The account has no credit, or the request was refused | Check **Billing** on platform.claude.com, then the log |
| "(error 429)" or "(error 529)" | Too many requests on the account, or Claude is busy | Wait, then try again |
| "(error network)" | Netlify could not reach the Claude API | Try again; if it lasts, check the log |

The cost is billed by Anthropic for each question, on the account the key belongs to. Watch it under **Usage** on platform.claude.com, and set a monthly spend limit there.

## Trying it on the working computer

1. Put the key in `.env` at the project's root, and save it:

   ```
   private_api=sk-ant-...
   model=claude-opus-5-5
   ```

2. Run `npm run build`, then `npm run preview`. `vite.config.js` serves `/api/chat` with the same function and reads `.env`. Restart the preview after changing `.env`.

Without a key, the chat answers that it is not available, and gives the phone number and the visit form.
