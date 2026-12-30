import { useState, type FormEvent } from 'react';
import { personal } from '../../data/personal';
import { useLanguage } from '../../hooks/useLanguage';
import { Button } from '../ui/Button';

type Field = 'name' | 'email' | 'message';
const EMPTY: Record<Field, string> = { name: '', email: '', message: '' };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * No hay backend: el formulario prepara el mensaje y lo abre en la aplicación
 * de correo del visitante. Nunca afirma que el mensaje se envió.
 */
export function ContactForm() {
  const { t } = useLanguage();
  const copy = t.contact.form;
  const [values, setValues] = useState(EMPTY);
  const [invalid, setInvalid] = useState<Field[]>([]);
  const [opened, setOpened] = useState(false);
  const available = personal.email !== '';
  const errors: Record<Field, string> = { name: copy.nameError, email: copy.emailError, message: copy.messageError };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!available) return;
    const wrong: Field[] = [];
    if (!values.name.trim()) wrong.push('name');
    if (!EMAIL.test(values.email.trim())) wrong.push('email');
    if (!values.message.trim()) wrong.push('message');
    setInvalid(wrong);
    if (wrong.length) {
      document.getElementById(`contact-${wrong[0]}`)?.focus();
      return;
    }
    const subject = encodeURIComponent(`${copy.subject}: ${values.name.trim()}`);
    const body = encodeURIComponent(`${values.message.trim()}\n\n${values.name.trim()}\n${values.email.trim()}`);
    window.location.href = `mailto:${personal.email}?subject=${subject}&body=${body}`;
    setOpened(true);
  };

  const field = (name: Field, autoComplete?: string) => {
    const hasError = invalid.includes(name);
    const shared = {
      id: `contact-${name}`,
      name,
      value: values[name],
      autoComplete,
      'aria-invalid': hasError,
      'aria-describedby': hasError ? `contact-${name}-error` : undefined,
      className: `mt-2 block w-full rounded-lg border bg-page px-4 py-3 text-ink ${hasError ? 'border-danger' : 'border-line-strong hover:border-accent'}`,
      onChange: (event: { target: { value: string } }) => {
        setValues((current) => ({ ...current, [name]: event.target.value }));
        setInvalid((current) => current.filter((item) => item !== name));
        setOpened(false);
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
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button type="submit" variant="primary" disabled={!available} describedBy="contact-hint">
          {copy.submit}
        </Button>
        <p id="contact-hint" role="status" className="max-w-[44ch] text-sm text-muted">
          {!available ? copy.unavailable : opened ? copy.opened : copy.hint}
        </p>
      </div>
    </form>
  );
}
