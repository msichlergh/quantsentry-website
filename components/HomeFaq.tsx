import { HOME_FAQS } from "@/lib/home-faq";

/** "What is QuantSentry" in plain answers, styled like the pricing questions. */
export function HomeFaq() {
  return (
    <section className="theme-light pricing-faq" aria-labelledby="home-faq-title">
      <div className="wrap">
        <div className="kicker"><span className="dot" /><span>QuantSentry in brief</span></div>
        <h2 id="home-faq-title">Straight answers<br /><span className="c">to common questions.</span></h2>
        <div className="grid g2 pricing-faq-grid">
          {HOME_FAQS.map(([question, answer]) => (
            <div className="panel" key={question}>
              <div>
                <h3>{question}</h3>
                <p>{answer}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
