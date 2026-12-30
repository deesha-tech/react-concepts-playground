import { useState, type FormEvent } from 'react';

export type FieldErrors = Partial<Record<'name' | 'email' | 'phone' | 'pincode' | 'address', string>>;
export type Validate = (data: Record<string, string>) => Promise<FieldErrors | null>;

const FIELDS = [
  { name: 'name', label: 'Full name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'phone', label: 'Mobile', type: 'tel', autoComplete: 'tel-national' },
  { name: 'pincode', label: 'PIN code', type: 'text', autoComplete: 'postal-code' },
  { name: 'address', label: 'Address', type: 'text', autoComplete: 'street-address' },
] as const;

/** The delivery form. Both builds render the same form; only where the validation comes from differs. */
export function CheckoutForm({ validate, onFirstFocus }: { validate: Validate; onFirstFocus?: () => void }) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const result = await validate(data);
    setBusy(false);
    setErrors(result ?? {});
    setDone(result === null);
  };

  if (done) return <p className="form-done tag-ok">Address saved. On to payment.</p>;
  return (
    <form className="form" onSubmit={(e) => void submit(e)} onFocus={onFirstFocus} noValidate>
      {FIELDS.map((f) => (
        <label key={f.name} className="field">
          <span>{f.label}</span>
          <input name={f.name} type={f.type} autoComplete={f.autoComplete} aria-invalid={errors[f.name] ? true : undefined} aria-describedby={errors[f.name] ? `${f.name}-err` : undefined} />
          {errors[f.name] && <small id={`${f.name}-err`} className="field-err">{errors[f.name]}</small>}
        </label>
      ))}
      <button className="btn btn-primary btn-submit" disabled={busy}>{busy ? 'Checking…' : 'Continue to payment'}</button>
    </form>
  );
}

/** Turns a zod-style issue list into one message per field. */
export function toFieldErrors(issues: { path: PropertyKey[]; message: string }[]): FieldErrors {
  const out: FieldErrors = {};
  for (const i of issues) {
    const key = String(i.path[0]) as keyof FieldErrors;
    out[key] ??= i.message;
  }
  return out;
}
