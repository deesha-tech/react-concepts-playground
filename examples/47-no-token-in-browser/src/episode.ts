import type { Episode } from './shell/types';

export const EPISODE: Episode = {
  n: 47,
  slug: '47-no-token-in-browser',
  title: 'No Token in the Browser',
  layout: 'drawer',
  pattern: 'httpOnly session cookie + CSRF token',
  type: 'React Interview',
  summary: 'Keep a login token in localStorage and any script on the page can read it with one line: an XSS bug, a compromised package or a browser extension. Compare it with an httpOnly session cookie set by the server, which scripts can\'t read, plus a CSRF token on writes. The demo runs in your browser, so the server and the httpOnly cookie are simulated; the localStorage and document.cookie reads are real.',
  concepts: ['httpOnly cookies', 'XSS', 'CSRF tokens', 'SameSite', 'credentials: include'],
  steps: [
    'Keep "Trap" selected, click "Sign in", then "Run the injected script". It reads the token from localStorage and sends it away.',
    'Switch to "Pattern" and sign in. The session is an httpOnly cookie: the left panel (what JavaScript sees) never shows it. Run the script again.',
    'Click "Save address" (it sends the CSRF token and works), then "Forged form from another site" (the cookie goes along, but there\'s no token, so the server refuses with 403).',
  ],
  challenges: [
    { level: 'Warm-up', text: 'After signing in with the Pattern, open DevTools and run document.cookie in the console. Which cookie do you see, and why is that one safe to expose?' },
    { level: 'Core', text: 'Change the CSRF cookie in mockServer.ts to SameSite=Strict and explain what that adds, and what it would break for a user arriving from a link in an email.' },
    { level: 'Stretch', text: 'Build the real thing: a tiny Express or Hono server that sets an httpOnly session cookie and checks an X-CSRF-Token header, and point this demo\'s fetch calls at it with credentials: "include". Confirm in DevTools that document.cookie can\'t see the session.' },
  ],
  tour: [
    { target: '.btn-signin', title: 'Sign in', text: 'The classic setup: the login response carries a token, and the app saves it in localStorage.', action: 'click', after: 900 },
    { target: '.panel-js', title: 'Right there', text: 'This panel shows what any JavaScript on the page can read. It reads the real localStorage.' },
    { target: '.btn-attack', title: 'One injected script', text: 'An XSS bug or a bad npm package runs with the same access as your code.', action: 'click', after: 800 },
    { target: '.attack-result', title: 'Stolen', text: 'The token now works from the attacker\'s machine until it expires.' },
    { target: '.seg button:nth-of-type(2)', title: 'Now the pattern', text: 'The server keeps the session in an httpOnly cookie.', action: 'click', after: 400 },
    { target: '.btn-signin', title: 'Sign in again', text: 'This time the response sets cookies and carries no token.', action: 'click', after: 900 },
    { target: '.panel-jar', title: 'Stored, but hidden', text: 'The browser stores the session cookie and sends it with requests. Scripts can\'t read it: compare with the left panel.' },
    { target: '.btn-forged', title: 'And CSRF?', text: 'A form on another site can make the browser send the cookie, but it can\'t read or send the CSRF token.', action: 'click', after: 800 },
    { target: '.honest', title: 'What\'s real here', text: 'The server and the httpOnly cookie are simulated. The localStorage and document.cookie reads are real.' },
    { target: '.pg-drawer-pill', title: 'Your turn', text: 'Three challenges wait behind this button: your own repository, a trainer review, points and a leaderboard.' },
    { target: '.pg-iv-teaser', title: 'Ready for the interview', text: 'How to explain where a session should live, and its limits.' },
  ],
  challenge: 'Build a tiny server that sets an httpOnly session cookie and checks an X-CSRF-Token header, and point the demo at it.',
  interview: {
    question: 'Where should a React app keep the user\'s session token, and why not localStorage?',
    answer: [
      "Anything in localStorage or sessionStorage can be read by any JavaScript running on the page. If there's ever an XSS bug, a compromised npm package or a malicious browser extension, one line reads the token and sends it to the attacker, who can then call the API as that user from their own machine until the token expires.",
      "So I prefer the server to keep the session in an httpOnly cookie: Set-Cookie with HttpOnly, Secure and SameSite=Lax. The browser stores it and attaches it to requests to that site, but document.cookie can't see it, so there's nothing for a script to steal. The React app doesn't handle the token at all; it calls fetch with credentials: 'include'.",
      "Cookies bring back CSRF: another site can make the browser send a request with the cookie attached. SameSite=Lax already blocks most cross-site POSTs, and on top of that I send a CSRF token on writes: the server issues a token, the page reads it from a readable cookie or the page itself, and echoes it in an X-CSRF-Token header. Another site can't read it, so its forged request fails.",
      "I'd be honest about the limits. httpOnly stops token theft, not XSS. While the page is open, an injected script can still send requests as the user, and it can read the CSRF token. So you still prevent XSS: React escapes output by default, avoid dangerouslySetInnerHTML with untrusted HTML, and add a Content Security Policy.",
    ],
    short: "Not localStorage: any script on the page can read it, so one XSS bug leaks the token for good. Let the server set an httpOnly, Secure, SameSite cookie that JavaScript can't read, call the API with credentials: 'include', and add a CSRF token header on writes. httpOnly stops theft, not XSS, so still prevent XSS with escaping and a CSP.",
    followUps: [
      { q: 'What about keeping the token in memory only?', a: "Better than localStorage, because a script has to be running at the right moment to grab it, and it's gone on refresh. That's why some apps keep a short-lived access token in memory and a refresh token in an httpOnly cookie. It still isn't out of reach of an injected script the way an httpOnly cookie is." },
      { q: 'Does SameSite make CSRF tokens unnecessary?', a: "SameSite=Lax blocks cookies on most cross-site POSTs, so it's a strong default. But older browsers, same-site subdomains you don't fully control, and GET endpoints that change state all leave gaps, so a CSRF token on writes is still the standard defence in depth." },
      { q: 'What if the API is on a different domain from the React app?', a: "Then the cookie needs SameSite=None; Secure, the server needs CORS with Access-Control-Allow-Credentials and an exact allowed origin, and fetch needs credentials: 'include'. Many teams avoid that by serving the API from the same site, for example through a backend-for-frontend or a proxy." },
    ],
  },
  videoUrl: '',
};
