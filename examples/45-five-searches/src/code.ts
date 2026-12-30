// The key lines shown under the demo. Lines starting with "!" are highlighted.
export const TRAP_CODE = `
function TrapSearch() {
  const [query, setQuery] = useState('');        // lost on refresh, can't be shared
  useEffect(() => {
!    searchProducts({ q: query })                 // k, ku, kur, kurt, kurta: 5 requests
!      .then((r) => setResult(r));                // the LAST to arrive wins, maybe "k"
  }, [query]);                                   // no cleanup, no cancel
}
`;

export const PATTERN_CODE = `
const [params, setParams] = useSearchParams();   // q, cat and page live in the URL
const q = params.get('q') ?? '';
!const settled = useDebouncedValue(text, 350);    // wait until typing pauses

useEffect(() => {
!  setParams({ q: settled }, { replace: true });  // Back skips the half-typed words
}, [settled]);

useEffect(() => {
!  const controller = new AbortController();
  searchProducts({ q, category, page }, controller.signal).then(setResult);
!  return () => controller.abort();               // a newer search cancels this one
}, [q, category, page]);
`;
