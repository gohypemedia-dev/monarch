import { Fragment } from "react";
import styles from "./HeroMarquee.module.css";

// A slim band right under the home hero, before "New arrivals".
const ITEMS = [
  "In demand everywhere",
  "Loved by homes, chefs & travellers",
  "Monarch Flavor Everywhere",
  "100% pure & aromatic",
  "FSSAI Licence No. 13326009000402",
  "Pan-India & global reach",
  "The Regal Taste of Bharat",
];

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
                <li className={styles.sep} aria-hidden="true">|</li>
              </Fragment>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
