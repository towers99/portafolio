import { useRef, useState, type FormEvent } from 'react';
import { personal } from '../../data/personal';
import { useLanguage } from '../../hooks/useLanguage';
import { sendMessage } from '../../lib/sendMessage';
import { Button } from '../ui/Button';

type Field = 'name' | 'email' | 'message';
type Status = 'idle' | 'opened' | 'sending' | 'sent' | 'failed';
const EMPTY: Record<Field, string> = { name: '', email: '', message: '' };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Con `personal.formKey`, envía el mensaje desde la página y solo dice que se envió cuando el
 * servicio lo confirma. Sin clave, lo abre en la aplicación de correo del visitante.
 */
export function ContactForm() {
  const { t } = useLanguage();
  const copy = t.contact.form;
  const [values, setValues] = useState(EMPTY);
  const [invalid, setInvalid] = useState<Field[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const trap = useRef<HTMLInputElement>(null);
  const direct = personal.formKey !== '';
  const available = direct || personal.email !== '';
  const errors: Record<Field, string> = { name: copy.nameError, email: copy.emailError, message: copy.messageError };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!available || status === 'sending') return;
    const wrong: Field[] = [];
    if (!values.name.trim()) wrong.push('name');
    if (!EMAIL.test(values.email.trim())) wrong.push('email');
    if (!values.message.trim()) wrong.push('message');
    setInvalid(wrong);
    if (wrong.length) {
      document.getElementById(`contact-${wrong[0]}`)?.focus();
      return;
    }
    const name = values.name.trim();
    const email = values.email.trim();
    const message = values.message.trim();
    const subject = `${copy.subject}: ${name}`;
    if (direct) {
      // Casilla invisible para personas: si está marcada, es un robot y no se envía nada.
      if (trap.current?.checked) return;
      setStatus('sending');
      const sent = await sendMessage(personal.formKey, { name, email, message, subject });
      setStatus(sent ? 'sent' : 'failed');
      if (sent) setValues(EMPTY);
      return;
    }
    const body = `${message}\n\n${name}\n${email}`;
    window.location.href = `mailto:${personal.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus('opened');
  };

  const idleHint = direct ? copy.sendHint : copy.hint;
  const hints: Record<Status, string> = {
    idle: idleHint,
    sending: idleHint,
    opened: copy.opened,
    sent: copy.sent,
    failed: copy.failed,
  };
  const hint = available ? hints[status] : copy.unavailable;

  const field = (name: Field, autoComplete?: string) => {
    const hasError = invalid.includes(name);
    const shared = {
      id: `contact-${name}`,
      name,
      value: values[name],
      autoComplete,
      readOnly: status === 'sending',
      'aria-invalid': hasError,
      'aria-describedby': hasError ? `contact-${name}-error` : undefined,
      className: `mt-2 block w-full rounded-lg border bg-page px-4 py-3 text-ink ${hasError ? 'border-danger' : 'border-line-strong hover:border-accent'}`,
      onChange: (event: { target: { value: string } }) => {
        setValues((current) => ({ ...current, [name]: event.target.value }));
        setInvalid((current) => current.filter((item) => item !== name));
        setStatus('idle');
      },
    };
    return (
      <div>
        <label htmlFor={shared.id} className="font-semibold">
          {copy[name]}
        </label>
        {name === 'message' ? <textarea rows={5} {...shared} /> : <input type={name === 'email' ? 'email' : 'text'} {...shared} />}
        {hasError && (
          <p id={`contact-${name}-error`} className="mt-1.5 text-sm text-danger">
            {errors[name]}
          </p>
        )}
      </div>
    );
  };

  return (
    <form noValidate onSubmit={submit} className="rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        {field('name', 'name')}
        {field('email', 'email')}
        <div className="sm:col-span-2">{field('message')}</div>
      </div>
      {direct && <input ref={trap} type="checkbox" name="botcheck" tabIndex={-1} aria-hidden className="hidden" />}
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button type="submit" variant="primary" disabled={!available || status === 'sending'} describedBy="contact-hint">
          {!direct ? copy.submit : status === 'sending' ? copy.sending : copy.send}
        </Button>
        <p id="contact-hint" role="status" className={`max-w-[44ch] text-sm ${status === 'failed' ? 'text-danger' : status === 'sent' ? 'font-semibold text-ink' : 'text-muted'}`}>
          {hint}
        </p>
      </div>
    </form>
  );
}
