import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import BrandWordmark from './BrandWordmark';

const links = [
  { label: 'Browse', to: '/businesses' },
  { label: 'Categories', to: '/#categories', isAnchor: true },
  { label: 'About', to: '/#about', isAnchor: true },
  { label: 'Admin Login', to: '/admin/login' },
];

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/92 backdrop-blur">
      <div className="shell">
        <div className="flex min-h-[82px] items-center justify-between gap-4">
          <BrandWordmark className="text-[1.85rem]" />

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary navigation">
            {links.map((link) =>
              link.isAnchor ? (
                <a
                  key={link.label}
                  href={link.to}
                  className="text-sm font-semibold text-muted hover:text-ink"
                >
                  {link.label}
                </a>
              ) : (
                <NavLink
                  key={link.label}
                  to={link.to}
                  className={({ isActive }) =>
                    `text-sm font-semibold ${isActive ? 'text-ink' : 'text-muted hover:text-ink'}`
                  }
                >
                  {link.label}
                </NavLink>
              ),
            )}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link to="/admin/business/new" className="button-primary">
              Add a Business
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-paper text-charcoal shadow-card lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            <span className="relative h-4 w-5" aria-hidden="true">
              <span
                className={`absolute left-0 top-0 h-0.5 w-5 bg-current transition ${
                  menuOpen ? 'translate-y-[7px] rotate-45' : ''
                }`}
              />
              <span
                className={`absolute left-0 top-[7px] h-0.5 w-5 bg-current transition ${
                  menuOpen ? 'opacity-0' : ''
                }`}
              />
              <span
                className={`absolute left-0 top-[14px] h-0.5 w-5 bg-current transition ${
                  menuOpen ? '-translate-y-[7px] -rotate-45' : ''
                }`}
              />
            </span>
          </button>
        </div>

        {menuOpen && (
          <div
            id="mobile-menu"
            className="card-surface mb-4 flex flex-col gap-3 p-4 lg:hidden"
          >
            {links.map((link) =>
              link.isAnchor ? (
                <a
                  key={link.label}
                  href={link.to}
                  className="rounded-xl px-3 py-2 text-sm font-semibold text-muted hover:bg-sand/70 hover:text-ink"
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </a>
              ) : (
                <NavLink
                  key={link.label}
                  to={link.to}
                  className="rounded-xl px-3 py-2 text-sm font-semibold text-muted hover:bg-sand/70 hover:text-ink"
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </NavLink>
              ),
            )}
            <Link
              to="/admin/business/new"
              className="button-primary"
              onClick={() => setMenuOpen(false)}
            >
              Add a Business
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;
