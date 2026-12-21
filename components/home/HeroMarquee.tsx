import { Fragment } from "react";
import styles from "./HeroMarquee.module.css";

// A slim band right under the home hero, before "New arrivals".
const ITEMS = [
  "In demand everywhere",
  "Loved by homes, chefs & travellers",
  "Monarch Flavor Everywhere",
  "100% pure & aromatic",
  "FSSAI registered",
  "Pan-India & global reach",
  "The Regal Taste of Bharat",
];

function Star() {
  return (
    <svg className={styles.star} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C12.9 7.4 16.6 11.1 24 12C16.6 12.9 12.9 16.6 12 24C11.1 16.6 7.4 12.9 0 12C7.4 11.1 11.1 7.4 12 0Z" />
    </svg>
  );
}

export default function HeroMarquee() {
  return (
    <section className={styles.band} aria-label="Why Monarch Flavor">
      {/* Two identical groups; the track slides by one group width and loops. */}
      <div className={styles.track}>
        {[0, 1].map(copy => (
          <ul key={copy} className={styles.group} aria-hidden={copy > 0 || undefined}>
            {ITEMS.map(item => (
              <Fragment key={item}>
                <li className={styles.item}>{item}</li>
                <li aria-hidden="true"><Star /></li>
              </Fragment>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
