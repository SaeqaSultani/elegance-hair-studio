const values = [
  ['01', 'Professional expertise', 'Thoughtful technique, guided by a genuine love of the craft.'],
  ['02', 'Personalized care', 'Every consultation begins with listening to you.'],
  ['03', 'A considered experience', 'A calm, welcoming space designed around your comfort.'],
  ['04', 'Effortless booking', 'A simple first step toward feeling your best.'],
]

export function ValuesSection() {
  return <section className="values section-tonal"><div className="values-title"><p className="eyebrow">The Elegance difference</p><h2>Care, in every<br /><em>detail.</em></h2></div><div className="value-grid">{values.map(([number, title, text]) => <article className="value-item" key={number}><span className="value-number">{number}</span><span className="value-spark">✧</span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
}
