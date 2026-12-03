import { ProductStory } from "./product-story";
import { Savings } from "./savings";
import { Waitlist } from "./waitlist";

const epa = "https://www.epa.gov/land-research/estimating-cost-food-waste-american-consumers";

function Mark() {
  return <span className="brand-mark" aria-hidden="true" />;
}

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="shell nav">
          <a className="brand" href="#top"><Mark />Preserva</a>
          <nav aria-label="Main navigation">
            <a className="nav-detail" href="#device">The device</a>
            <a className="nav-detail" href="#savings">Savings</a>
            <a className="button button-outline" href="#waitlist">Join the waitlist</a>
          </nav>
        </div>
      </header>
      <main id="main">
        <ProductStory />
        <section className="section impact" id="impact" aria-labelledby="impact-title">
          <div className="shell">
            <div className="section-intro">
              <p className="eyebrow">The cost of food waste</p>
              <h2 id="impact-title">There’s a cost to<br className="wide-break" /> forgetting food</h2>
            </div>
            <div className="impact-grid">
              <div>
                <dl className="stats">
                  <div>
                    <dt>30–40<span>%</span></dt>
                    <dd>of the U.S. food supply is estimated to go to waste. <a href="https://www.usda.gov/sites/default/files/documents/interagency-strategy-on-reducing-food-waste.pdf#page=1">USDA</a></dd>
                  </div>
                  <div>
                    <dt>$2,913</dt>
                    <dd>in food waste costs per year for a U.S. household of four, including food bought away from home. <a href={epa}>EPA, 2025</a></dd>
                  </div>
                </dl>
                <p className="survey-note"><strong>4 in 9</strong> people in our early survey named forgetting food as their biggest storage challenge.</p>
              </div>
              <div className="impact-photo" role="img" aria-label="Fresh berries in a glass food storage container" />
            </div>
          </div>
        </section>
        <section className="section savings-section" id="savings" aria-labelledby="savings-title">
          <div className="shell savings-grid">
            <div className="section-intro">
              <p className="eyebrow">What you could save</p>
              <h2 id="savings-title">Small changes.<br />Real groceries.</h2>
              <p>Cut food waste by 10% and a household of four could save about $291 a year. Try your own numbers.</p>
            </div>
            <Savings />
          </div>
        </section>
        <section className="section waitlist-section" id="waitlist" aria-labelledby="waitlist-title">
          <div className="shell waitlist-grid">
            <div className="section-intro">
              <p className="eyebrow">Preserva early access</p>
              <h2 id="waitlist-title">Be first to try Preserva</h2>
              <p>Join the waitlist for prototype and pilot updates. Have a question for the team? Leave it with your email.</p>
            </div>
            <Waitlist />
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="shell footer-inner">
          <a className="brand" href="#top"><Mark />Preserva</a>
          <p>Built by Madhava Bhadriraju and Ishaan Musti</p>
          <a className="text-link" href="#top">Back to top</a>
        </div>
      </footer>
    </>
  );
}
