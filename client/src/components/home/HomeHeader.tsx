import { useState } from 'react'
import { Arrow, Brand } from './HomeShared'
import { navLinks } from './types'

export function HomeHeader({ scrolled }: { scrolled: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
    <div className="header-inner"><Brand light />
      <nav className="desktop-nav" aria-label="Main navigation">{navLinks.map(({ label, href }) => <a key={label} href={href}>{label}</a>)}</nav>
      <div className="header-actions"><a className="login-link" href="#contact">Login</a><a className="button button-outline header-book" href="#booking">Book appointment <Arrow /></a>
        <button className={`menu-toggle ${menuOpen ? 'active' : ''}`} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
      </div>
    </div>
    <nav className={`mobile-nav ${menuOpen ? 'open' : ''}`} aria-label="Mobile navigation">{navLinks.map(({ label, href }) => <a key={label} href={href} onClick={closeMenu}>{label}<Arrow /></a>)}<a href="#booking" onClick={closeMenu}>Book appointment<Arrow /></a></nav>
  </header>
}
