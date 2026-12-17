import { useId, useState, type FormEvent } from 'react';

export type DemoRequest = {
  name: string;
  email: string;
  company: string;
  market: string;
  details: string;
};

const EMPTY: DemoRequest = { name: '', email: '', company: '', market: '', details: '' };
const DEFAULT_MARKETS = ['North America', 'Europe', 'Asia Pacific', 'Other'];
const okEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v.trim());

export interface SectionedDemoFormProps {
  /** Heading in the title row, beside the progress bar. */
  title?: string;
  /** Legend of the first group (name, email). */
  youLabel?: string;
  /** Legend of the second group (company, market). */
  companyLabel?: string;
  /** Summary of the optional details disclosure. */
  detailsLabel?: string;
  /** Choices of the market select. Keep exactly one catch-all, not two. */
  markets?: string[];
  /** First, disabled option of the market select. */
  marketPlaceholder?: string;
  /** Text of the submit button. */
  submitLabel?: string;
  /** Status line read out after a valid submit. */
  sentMessage?: string;
  /** Disables every control. */
  disabled?: boolean;
  /** Fires with the answers after a valid submit. */
  onSubmit?: (request: DemoRequest) => void;
  /** Fires with the count of required answers that are valid (0-3). */
  onProgress?: (done: number) => void;
  /** Extra classes for the root element. */
  className?: string;
}

const field =
  'w-full min-w-0 rounded-[7px] border border-border bg-bg px-[9px] py-[6px] font-sans text-[.8rem] text-text ' +
  'focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-1 ' +
  'aria-[invalid=true]:border-accent disabled:cursor-not-allowed disabled:opacity-50';

export default function SectionedDemoForm({
  title = 'Book a demo',
  youLabel = 'About you',
  companyLabel = 'Your company',
  detailsLabel = 'Add details',
  markets = DEFAULT_MARKETS,
  marketPlaceholder = 'Choose one',
  submitLabel = 'Request a demo',
  sentMessage = 'Thanks. We will reply within one working day.',
  disabled = false,
  onSubmit,
  onProgress,
  className = '',
}: SectionedDemoFormProps) {
  const id = useId();
  const [d, setD] = useState<DemoRequest>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof DemoRequest, string>>>({});
  const [sent, setSent] = useState(false);

  const nameOk = !!d.name.trim();
  const emailOk = okEmail(d.email);
  const marketOk = !!d.market;
  const done = [nameOk, emailOk, marketOk].filter(Boolean).length;
  const youDone = nameOk && emailOk;

  const set = (k: keyof DemoRequest) => (e: { target: { value: string } }) => {
    const next = { ...d, [k]: e.target.value };
    setD(next);
    setSent(false);
    if (errors[k]) setErrors({ ...errors, [k]: undefined });
    const n = [!!next.name.trim(), okEmail(next.email), !!next.market].filter(Boolean).length;
    if (n !== done) onProgress?.(n);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: typeof errors = {};
    if (!nameOk) er.name = 'Please enter your name.';
    if (!emailOk) er.email = 'Please enter an email like name@company.com.';
    if (!marketOk) er.market = 'Please choose your market.';
    setErrors(er);
    const first = Object.keys(er)[0];
    if (first) {
      setSent(false);
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }
    setSent(true);
    onSubmit?.({ ...d, name: d.name.trim(), email: d.email.trim(), company: d.company.trim(), details: d.details.trim() });
  };

  const aria = (k: keyof DemoRequest) => ({
    'aria-invalid': errors[k] ? true : undefined,
    'aria-describedby': errors[k] ? `${id}-${k}-e` : undefined,
  });
  const err = (k: keyof DemoRequest) =>
    errors[k] ? <p id={`${id}-${k}-e`} className="sdf-err m-0 text-[.68rem] text-text">{errors[k]}</p> : null;

  /* The group number becomes a tick once its required answers are valid. The
     tick is decoration; screen readers get "(done)" in the legend instead. */
  const badge = (n: number, ok: boolean) => (
    <span className="sdf-n" data-ok={ok ? '' : undefined} aria-hidden="true">
      <span>{n}</span>
      <svg viewBox="0 0 12 12" width="10" height="10"><path d="M2.5 6.2 5 8.6l4.5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </span>
  );
  const legend = 'sdf-legend mb-[6px] flex items-center gap-[7px] p-0 font-mono text-[.64rem] font-semibold uppercase tracking-[.06em] text-text';
  const label = 'sdf-label text-[.7rem] text-text-dim';

  return (
    <form
      noValidate onSubmit={submit} aria-labelledby={`${id}-t`}
      className={`grid gap-[10px] rounded-[12px] border border-border bg-raised p-[14px] ${className}`}
    >
      <div className="flex items-center gap-[12px]">
        <p id={`${id}-t`} className="m-0 flex-none text-[.92rem] font-semibold">{title}</p>
        <span className="h-[4px] flex-1 overflow-hidden rounded-[4px] bg-[color-mix(in_oklab,var(--accent)_14%,transparent)]" aria-hidden="true">
          <span className="sdf-bar block h-full rounded-[inherit] bg-accent" style={{ transform: `scaleX(${done / 3})` }} />
        </span>
        <span className="font-mono text-[.62rem] tabular-nums text-text-dim" aria-hidden="true">{done}/3</span>
      </div>

      <fieldset disabled={disabled} className="sdf-sec m-0 grid min-w-0 gap-[8px] border-0 p-0">
        <legend className={legend}>
          {badge(1, youDone)}{youLabel}{youDone && <span className="sr-only"> (done)</span>}
        </legend>
        <div className="grid gap-[3px]" data-ok={nameOk ? '' : undefined}>
          <label className={label} htmlFor={`${id}-name`}>Name</label>
          <input id={`${id}-name`} name="name" autoComplete="name" required value={d.name} onChange={set('name')} className={field} {...aria('name')} />
          {err('name')}
        </div>
        <div className="grid gap-[3px]" data-ok={emailOk ? '' : undefined}>
          <label className={label} htmlFor={`${id}-email`}>Work email</label>
          <input id={`${id}-email`} name="email" type="email" inputMode="email" spellCheck={false} autoComplete="email" required value={d.email} onChange={set('email')} className={field} {...aria('email')} />
          {err('email')}
        </div>
      </fieldset>

      <fieldset disabled={disabled} className="sdf-sec m-0 grid min-w-0 gap-[8px] border-0 p-0">
        <legend className={legend}>
          {badge(2, marketOk)}{companyLabel}{marketOk && <span className="sr-only"> (done)</span>}
        </legend>
        <div className="grid gap-[3px]" data-ok={d.company.trim() ? '' : undefined}>
          <label className={label} htmlFor={`${id}-company`}>Company (optional)</label>
          <input id={`${id}-company`} name="company" autoComplete="organization" value={d.company} onChange={set('company')} className={field} />
        </div>
        <div className="grid gap-[3px]" data-ok={marketOk ? '' : undefined}>
          <label className={label} htmlFor={`${id}-market`}>Market</label>
          <select id={`${id}-market`} name="market" required value={d.market} onChange={set('market')} className={`${field} cursor-pointer`} {...aria('market')}>
            <option value="" disabled>{marketPlaceholder}</option>
            {markets.map((m) => <option key={m}>{m}</option>)}
          </select>
          {err('market')}
        </div>
      </fieldset>

      <details className="sdf-more group">
        <summary
          id={`${id}-more`}
          className="flex cursor-pointer list-none items-center gap-[6px] rounded-[5px] text-[.74rem] font-medium focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden"
        >
          <span aria-hidden="true" className="sdf-plus inline-grid size-[14px] place-items-center font-mono text-accent">+</span>
          {detailsLabel} <span className="font-normal text-text-dim">(optional)</span>
        </summary>
        <div className="sdf-more-body pt-[6px]">
          <textarea
            name="details" rows={2} aria-labelledby={`${id}-more`} disabled={disabled}
            value={d.details} onChange={set('details')} className={`${field} resize-y`}
          />
        </div>
      </details>

      <div className="flex flex-wrap items-center gap-[10px]">
        <button
          type="submit" disabled={disabled}
          className="cursor-pointer rounded-[7px] border-0 bg-accent px-[14px] py-[7px] font-sans text-[.78rem] font-medium text-accent-fg enabled:hover:opacity-90 enabled:active:scale-[.98] focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >{submitLabel}</button>
        <p role="status" aria-live="polite" className="m-0 text-[.7rem] text-text-dim empty:hidden">{sent ? sentMessage : ''}</p>
      </div>
    </form>
  );
}
