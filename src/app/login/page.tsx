'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/ToastProvider';
import { api } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [nextPath, setNextPath] = useState('/');

  const isValid = useMemo(() => email.includes('@') && password.length >= 6, [email, password]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setNextPath(params.get('next') || '/');
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValid) return;

    setLoading(true);
    try {
      const response = await api.login(email, password);
      setSession(response.data.token, response.data.user);
      showToast('Sesión iniciada correctamente', 'success');
      router.push(nextPath);
      router.refresh();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'No se pudo iniciar sesión', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card glass-card reveal">
        <span className="eyebrow">Acceso seguro</span>
        <h1>Inicia sesión</h1>
        <p>Entra al marketplace con una cuenta autorizada.</p>

        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@mail.com"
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
            {loading ? 'Validando...' : 'Ingresar'}
          </button>
        </form>

        <p className="auth-switch">
          ¿No tienes cuenta? <Link href="/register">Crear cuenta</Link>
        </p>
      </div>
    </section>
  );
}
