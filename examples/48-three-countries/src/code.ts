// The key lines shown under the demo. Lines starting with "!" are highlighted.
export const TRAP_CODE = `
!const [store, setStore] = useState('in');        // lost on refresh, can't be linked to

<span>{SYMBOLS[store]}{price.toFixed(2)}</span>   // "₹1499.00", "€14.99"
!<span>{date.toLocaleDateString()}</span>          // the VISITOR's browser decides
`;

export const PATTERN_CODE = `
!{ path: ':store', loader: storeLoader, Component: StorePage }   // /in, /uk, /de

const STORES = {
!  in: { locale: 'en-IN', currency: 'INR' },
  uk: { locale: 'en-GB', currency: 'GBP' },
  de: { locale: 'de-DE', currency: 'EUR' },
};

!new Intl.NumberFormat(store.locale, { style: 'currency', currency: store.currency })
  .format(price);        // ₹1,499.00 · £14.99 · 14,99 €
!new Intl.DateTimeFormat(store.locale, { weekday: 'short', day: 'numeric', month: 'short' })
  .format(delivery);     // Mon, 4 Jan · Mon 4 Jan · Mo., 4. Jan.
`;
