'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from './AuthProvider';

export default function Navbar() {
  const pathname = usePathname();
  const { user, isAdmin, logout } = useAuth();
  const linkClass = (href: string) => `nav-link ${pathname === href ? 'nav-link-active' : ''}`;

  return (
    <header className="glass-navbar">
      <div className="nav-inner">
        <Link href="/" className="brand" aria-label="NVIDIA Marketplace">
          <span className="brand-mark">N</span>
          <span>NVIDIA Marketplace</span>
        </Link>

        <nav className="nav-actions" aria-label="Navegación principal">
          {user ? (
            <>
              <Link href="/" className={linkClass('/')}>Productos</Link>
              {isAdmin && <Link href="/admin" className={linkClass('/admin')}>Admin</Link>}
              <span className="role-chip">{user.role}</span>
              <button className="ghost-button" type="button" onClick={logout}>Salir</button>
            </>
          ) : (
            <>
              <Link href="/login" className={linkClass('/login')}>Login</Link>
              <Link href="/register" className="primary-button compact">Registro</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
