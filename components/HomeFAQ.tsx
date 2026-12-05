"use client";

import { useState } from "react";
import Link from "next/link";
import { FAQ } from "@/data/spices";
import styles from "./HomeFAQ.module.css";

const QUESTIONS = FAQ.map(({ q, a }) => ({ question: q, answer: a }));

export default function HomeFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  return (
    <section id="faq" className={styles.section} aria-labelledby="faq-heading">
      <div className={`site-container ${styles.container}`}>
        <header className={styles.header} data-section-reveal>
          <h2 id="faq-heading" className="section-title">Frequently asked <em>questions.</em></h2>
          <p className="section-lead">A little clarity before your next order.</p>
          <p className={styles.contact}>Still have a question? <Link href="/contact">Talk to our team <span aria-hidden="true">↗</span></Link></p>
        </header>
        <div className={styles.accordion}>
          {QUESTIONS.map(({ question, answer }, index) => (
            <div key={question} className={styles.item} data-open={openIndex === index}>
              <h3 className={styles.questionHeading}><button type="button" id={`faq-question-${index}`} className={styles.question} aria-expanded={openIndex === index} aria-controls={`faq-answer-${index}`} onClick={() => setOpenIndex(current => current === index ? null : index)}>
                <span>{question}</span>
                <span className={styles.icon} aria-hidden="true" />
              </button></h3>
              <div id={`faq-answer-${index}`} className={styles.answerPanel} role="region" aria-labelledby={`faq-question-${index}`} aria-hidden={openIndex !== index} inert={openIndex !== index}><div className={styles.answerClip}><div className={styles.answer}><p>{answer}</p></div></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
