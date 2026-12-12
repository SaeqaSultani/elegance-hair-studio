export function Brand({ light = false }: { light?: boolean }) {
  return <a className={`brand ${light ? 'brand-light' : ''}`} href="#home" aria-label="Elegance Hair Studio home"><span className="brand-mark">E</span><span className="brand-copy"><b>ELEGANCE</b><small>HAIR STUDIO</small></span></a>
}

export function Arrow() { return <span aria-hidden="true" className="arrow">↗</span> }

export function LoadingCards() { return <div className="loading-grid" aria-label="Loading"><span /><span /><span /></div> }
