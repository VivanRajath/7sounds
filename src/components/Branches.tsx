import { branchesFor, telLink, WORLD_LABEL, type World } from "@/lib/config";
import s from "./shared.module.css";

/* Address, hours, call and directions for every branch that offers this section. */
export default function Branches({ world }: { world: World }) {
  return (
    <ul className={s.branches}>
      {branchesFor(world).map((b) => (
        <li key={b.name}>
          <h3>
            {b.name} <small>{b.area}</small>
          </h3>
          <p className={s.branchHas}>{b.has.length > 1 ? b.has.map((w) => WORLD_LABEL[w]).join(", ") : `${WORLD_LABEL[b.has[0]]} only`}</p>
          <address>{b.address}</address>
          <dl>
            {b.hours.map(([d, t]) => (
              <div key={d}>
                <dt>{d}</dt>
                <dd>{t}</dd>
              </div>
            ))}
          </dl>
          <p className={s.branchActs}>
            <a href={telLink(b.phone)}>{b.phone}</a>
            <a href={b.map} target="_blank" rel="noopener noreferrer">
              Directions
            </a>
          </p>
        </li>
      ))}
    </ul>
  );
}
