# Ep 47 · No Token in the Browser

**Keep a login token in `localStorage` and any script on the page can read it with one line.** This example compares that with an httpOnly session cookie set by the server, which no script can read, plus a CSRF token on writes.

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/deesha-tech/react-concepts-playground/tree/main/examples/47-no-token-in-browser?file=src/CookieSession.tsx)

## What this demo can and can't show

Be clear about this before you play: the example runs **only in your browser**, with no backend.

- **Real:** `localStorage`, `document.cookie`, and what the "injected script" reads from them. Those reads run against the page's actual storage.
- **Simulated:** the server and the httpOnly cookie. Page JavaScript **cannot** create a real httpOnly cookie; only a server's `Set-Cookie` header can. So [`src/mockServer.ts`](src/mockServer.ts) has a small "cookie jar" that stands in for the part of the browser that stores httpOnly cookies and attaches them to requests. Cookies that are *not* httpOnly (the CSRF cookie) are also written to the real `document.cookie`, so you can see them there and in DevTools.

To see a real httpOnly cookie, try the Stretch challenge: a tiny server that sets one. DevTools → Application → Cookies will show it with the HttpOnly tick, and `document.cookie` won't.

## What you'll see

The **Trap** gets the token in the login response body and saves it in `localStorage`. **Run the injected script** reads it and posts it to `evil.example`. A stolen token works from anywhere until it expires.

The **Pattern** lets the server set two cookies: `sc_session` (`HttpOnly`, so scripts can't read it) and `sc_csrf` (readable on purpose). Reads send the session cookie automatically (`credentials: 'include'` in a real app). Writes echo the CSRF token in an `X-CSRF-Token` header. **Forged form from another site** gets the cookie attached but no token, so the server refuses it with 403.

**The honest limit:** httpOnly stops token *theft*, not XSS. While the page is open an injected script can still send requests as the user, and it can read the CSRF token. You still prevent XSS: React's escaping, no untrusted `dangerouslySetInnerHTML`, and a Content Security Policy.

## How to play

1. **Trap:** click **Sign in**, then **Run the injected script**.
2. **Pattern:** **Sign in**, compare the two panels, and run the script again.
3. Click **Save address**, then **Forged form from another site**.

## Your challenges

This example comes with three challenges (warm-up, core and stretch). Take them in the [learning portal](https://www.deeshatechacademy.com/learn?next=/learn/playground/react/47-no-token-in-browser&utm_source=github&utm_medium=challenges&utm_campaign=react-series&utm_content=47-no-token-in-browser): commit your solution to your own repository, get it reviewed, and climb the leaderboard.

## Where to look

| File | What's in it |
|---|---|
| [`src/TokenSession.tsx`](src/TokenSession.tsx) | The token in the response body, saved to localStorage, sent as a Bearer header |
| [`src/CookieSession.tsx`](src/CookieSession.tsx) | Cookie session: reads with the cookie, writes with the CSRF header, a forged request |
| [`src/mockServer.ts`](src/mockServer.ts) | The mock API, the simulated cookie jar, and the injected script |
| [`src/StoragePanels.tsx`](src/StoragePanels.tsx) | What JavaScript can read (real) next to what the browser stores (simulated) |

## The interview answer

"Not localStorage: any script on the page can read it, so one XSS bug leaks the token for good. Let the server set an httpOnly, Secure, SameSite cookie that JavaScript can't read, call the API with credentials: 'include', and add a CSRF token header on writes. httpOnly stops theft, not XSS, so still prevent XSS with escaping and a CSP."

---

📺 Watch the episode on our YouTube and Instagram · 🚀 Build a full production-ready React app, live: [React Application Development](https://www.deeshatechacademy.com/academy/courses/react-application-development?utm_source=github&utm_medium=readme&utm_campaign=react-series&utm_content=47-no-token-in-browser)
