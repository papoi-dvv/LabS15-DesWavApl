'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useMemo, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/ToastProvider';
import { api } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const isValid = useMemo(
    () => name.trim().length >= 2 && email.includes('@') && password.length >= 6,
    [email, name, password],
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValid) return;

    setLoading(true);
    try {
      const response = await api.register(name.trim(), email, password);
      setSession(response.data.token, response.data.user);
      showToast('Cuenta creada correctamente', 'success');
      router.push('/');
      router.refresh();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'No se pudo crear la cuenta', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card glass-card reveal">
        <span className="eyebrow">Nueva cuenta</span>
        <h1>Regístrate</h1>
        <p>Las cuentas nuevas se crean con rol CUSTOMER.</p>

        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Nombre
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Tu nombre"
              required
            />
            {name && name.trim().length < 2 && <small>Usa al menos 2 caracteres.</small>}
          </label>

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="cliente@mail.com"
              required
            />
            {email && !email.includes('@') && <small>Ingresa un email válido.</small>}
          </label>

          <label>
            Contraseña
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Mínimo 6 caracteres"
              minLength={6}
              required
            />
            {password && password.length < 6 && <small>La contraseña debe tener al menos 6 caracteres.</small>}
          </label>

          <button className="primary-button" type="submit" disabled={!isValid || loading}>
            {loading ? 'Creando...' : 'Crear cuenta'}
          </button>
        </form>

        <p className="auth-switch">
          ¿Ya tienes cuenta? <Link href="/login">Iniciar sesión</Link>
        </p>
      </div>
    </section>
  );
}
