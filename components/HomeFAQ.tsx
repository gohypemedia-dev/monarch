"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { BRAND, FAQ } from "@/data/spices";
import styles from "./HomeFAQ.module.css";

const QUESTIONS = FAQ.map(({ q, a }) => ({ question: q, answer: a }));

const HELP_LINKS = [
  { name: "Shipping and returns", href: "/shipping-returns" },
  { name: "Customer support", href: "/customer-support" },
  { name: "Contact us", href: "/contact" },
];

export default function HomeFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
    <section id="faq" className={styles.section} aria-labelledby="faq-heading">
      <div className={`site-container ${styles.container}`}>
        <div className={styles.aside}>
          <header className={styles.header} data-section-reveal>
            <h2 id="faq-heading" className={`section-title ${styles.title}`}>Frequently asked <em>questions</em></h2>
            <p className="section-lead">A little clarity before your next order.</p>
          </header>

          <aside className={styles.help} aria-labelledby="faq-help-heading">
            <h3 id="faq-help-heading" className={styles.helpTitle}>Still have a question?</h3>
            <p className={styles.helpLead}>Find more answers on our support pages, or write to us.</p>
            <ul className={styles.helpLinks}>
              {HELP_LINKS.map(link => (
                <li key={link.href}>
                  <Link href={link.href}>
                    <span>{link.name}</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            <a className={styles.mail} href={`mailto:${BRAND.email}`}>
              <span className={styles.mailIcon} aria-hidden="true"><Mail size={16} /></span>
              <span className={styles.mailText}>
                <small>Write to us</small>
                <span>{BRAND.email}</span>
              </span>
            </a>
          </aside>
        </div>

        <div className={styles.accordion}>
          {QUESTIONS.map(({ question, answer }, index) => {
            const open = openIndex === index;
            return (
              <div key={question} className={styles.item} data-open={open}>
                <h3 className={styles.questionHeading}>
                  <button
                    type="button"
                    id={`faq-question-${index}`}
                    className={styles.question}
                    aria-expanded={open}
                    aria-controls={`faq-answer-${index}`}
                    onClick={() => setOpenIndex(current => (current === index ? null : index))}
                  >
                    <span className={styles.questionText}>{question}</span>
                    <span className={styles.icon} aria-hidden="true" />
                  </button>
                </h3>
                <div
                  id={`faq-answer-${index}`}
                  className={styles.answerPanel}
                  role="region"
                  aria-labelledby={`faq-question-${index}`}
                  inert={!open}
                >
                  <div className={styles.answerClip}>
                    <p className={styles.answer}>{answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
