import { siDocker, siExpo, siGraphql, siNextdotjs, siNodedotjs, siReact, siTypescript, siVuedotjs } from 'simple-icons'

const groups = [
  { t: 'Web and mobile', i: [['React', siReact, '#0d9fc4'], ['Next.js', siNextdotjs], ['Native', siReact, '#5b4fd6'], ['Expo', siExpo], ['Vue', siVuedotjs]] },
  { t: 'Behind the scenes', i: [['TypeScript', siTypescript], ['Node.js', siNodedotjs], ['GraphQL', siGraphql], ['Docker', siDocker]] },
] as const
export const Tools = () => (
  <section className="card tools">
    <h2>What I build with</h2>
    <div>
      {groups.map((g) => (
        <div className="tool-group" key={g.t}><h3>{g.t}</h3>
          <ul>{g.i.map(([n, s, c]) => <li key={n}><span><svg viewBox="0 0 24 24" fill={c || `#${s.hex}`} aria-hidden="true"><path d={s.path} /></svg></span>{n}</li>)}</ul>
        </div>
      ))}
    </div>
  </section>
)
