import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  Brain,
  CandlestickChart,
  ChevronDown,
  LineChart,
  Newspaper,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import headerImage from "../../assets/header.jpg";
import "./LandingPage.css";

const FEATURES = [
  {
    icon: CandlestickChart,
    title: "Interactive Candlestick Charts",
    description:
      "Inspect historical price action and OHLCV candles before placing simulated buy or sell orders.",
  },
  {
    icon: Wallet,
    title: "$10,000 Virtual Cash",
    description:
      "Start with paper funds and practice position sizing, averaging, and profit-taking with zero real-money risk.",
  },
  {
    icon: Brain,
    title: "AI Finance Quizzes",
    description:
      "Test your market intuition with AI-crafted multiple-choice quizzes and earn $100 virtual cash per right answer.",
  },
  {
    icon: Bot,
    title: "PaperLingo AI Tutor",
    description:
      "Ask questions anytime about order types, P/E ratios, technical indicators, or portfolio risk management.",
  },
  {
    icon: TrendingUp,
    title: "Market Movers",
    description:
      "Track top gainers, losers, and most actively traded tickers in one clean overview.",
  },
  {
    icon: Newspaper,
    title: "Curated Market News",
    description:
      "Stay informed with fresh financial headlines right inside your trading workspace.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Create Your Account",
    description: "Sign up in under a minute and verify your email to unlock your $10,000 virtual wallet.",
  },
  {
    step: "02",
    title: "Research & Analyze",
    description: "Search global stock tickers, review candlestick charts, and follow top market movers.",
  },
  {
    step: "03",
    title: "Execute Paper Trades",
    description: "Buy and sell shares at live-synced market closes while tracking every fill in your ledger.",
  },
  {
    step: "04",
    title: "Quiz & Level Up",
    description: "Complete rapid AI quizzes to sharpen your edge and grow your simulated trading balance.",
  },
];

const FAQS = [
  {
    question: "Is PaperLingo completely free?",
    answer:
      "Yes. PaperLingo is 100% free for educational paper trading—no credit card or brokerage deposit required.",
  },
  {
    question: "Do I need prior trading experience?",
    answer:
      "Not at all. PaperLingo combines hands-on simulated trading with an AI tutor and bite-sized quizzes built for beginners.",
  },
  {
    question: "Where does stock price data come from?",
    answer:
      "Market prices and charts are powered by Alpha Vantage and Yahoo Finance daily market feeds.",
  },
  {
    question: "How do I earn extra virtual balance?",
    answer:
      "Visit the Earn Points page in your dashboard and take AI-generated market quizzes. Every correct answer adds 1 point and $100 to your virtual cash.",
  },
];

const LandingPage = () => {
  const [openIndex, setOpenIndex] = useState(0);
  const navigate = useNavigate();
  const isAuthenticated = Boolean(localStorage.getItem("token"));

  return (
    <div className="lp-root">
      <div className="lp-nav-wrap">
        <nav className="lp-nav">
          <a href="#top" className="lp-brand">
            <span className="lp-brand-badge">
              <LineChart size={20} />

            </span>

            <span>PaperLingo</span>

          </a>

          <div className="lp-nav-links">
            <a href="#features">Features</a>

            <a href="#how-it-works">How It Works</a>

            <a href="#faq">FAQ</a>

          </div>

          <div className="lp-nav-actions">
            {isAuthenticated ? (
              <button
                onClick={() => navigate("/dashboard/home")}
                className="lp-btn-primary"
              >
                Open Dashboard <ArrowRight size={16} />

              </button>

            ) : (
              <>
                <button
                  onClick={() => navigate("/signin")}
                  className="lp-btn-ghost"
                >
                  Sign In
                </button>

                <button
                  onClick={() => navigate("/signup")}
                  className="lp-btn-primary"
                >
                  Get Started <ArrowRight size={16} />

                </button>

              </>

            )}
          </div>

        </nav>

      </div>

      <main id="top" className="lp-container">
        <section className="lp-hero">
          <div>
            <div className="lp-pill">
              <Sparkles size={14} />

              <span>AI-Powered Paper Trading &amp; Market Academy</span>

            </div>

            <h1 className="lp-hero-title">
              Learn Stock Trading with{" "}
              <span className="lp-gradient-text">Zero Risk.</span>

            </h1>

            <p className="lp-hero-desc">
              Master real-world investing strategies using virtual funds,
              interactive candlestick charts, instant AI market tutoring, and
              rewarding finance quizzes—all in one modern workspace.
            </p>

            <div className="lp-hero-cta">
              <button
                onClick={() =>
                  navigate(isAuthenticated ? "/dashboard/home" : "/signup")
                }
                className="lp-btn-primary"
              >
                {isAuthenticated ? "Go to Workspace" : "Start Trading Free"}
                <ArrowRight size={17} />

              </button>

              <button
                onClick={() => navigate("/signin")}
                className="lp-btn-ghost"
              >
                Sign In to Portfolio
              </button>

            </div>

            <div className="lp-hero-stats">
              <div>
                <div className="lp-stat-val">$10,000</div>

                <div className="lp-stat-label">Starting virtual balance</div>

              </div>

              <div>
                <div className="lp-stat-val">100% Free</div>

                <div className="lp-stat-label">Risk-free market sandbox</div>

              </div>

              <div>
                <div className="lp-stat-val">AI Tutor</div>

                <div className="lp-stat-label">Instant answers &amp; quizzes</div>

              </div>

            </div>

          </div>

          <div className="lp-preview-card">
            <div className="lp-preview-header">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <ShieldCheck size={18} color="#10b981" />
                <span style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                  Paper Trading Simulator
                </span>

              </div>

              <span
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  color: "#34d399",
                  background: "rgba(16, 185, 129, 0.14)",
                  padding: "4px 10px",
                  borderRadius: 999,
                }}
              >
                LIVE SANDBOX
              </span>

            </div>

            <img
              src={headerImage}
              alt="PaperLingo trading preview"
              className="lp-preview-img"
            />

            <div className="lp-ticker-strip">
              <div className="lp-ticker-mini">
                <strong>AAPL</strong>

                <span>+1.84%</span>

              </div>

              <div className="lp-ticker-mini">
                <strong>NVDA</strong>

                <span>+3.42%</span>

              </div>

              <div className="lp-ticker-mini">
                <strong>MSFT</strong>

                <span>+1.12%</span>

              </div>

            </div>

          </div>

        </section>

        <section id="features" className="lp-section">
          <div className="lp-section-head">
            <div className="lp-section-eyebrow">Everything You Need</div>

            <h2 className="lp-section-title">
              Built like a modern brokerage, designed for learning
            </h2>

            <p className="lp-section-sub">
              Practice every step of the investing workflow—from reading charts
              to tracking portfolio performance.
            </p>

          </div>

          <div className="lp-bento">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="lp-card">
                  <div className="lp-icon-box">
                    <Icon size={22} />

                  </div>

                  <h3>{feature.title}</h3>

                  <p>{feature.description}</p>

                </div>

              );
            })}
          </div>

        </section>

        <section id="how-it-works" className="lp-section">
          <div className="lp-section-head">
            <div className="lp-section-eyebrow">How It Works</div>

            <h2 className="lp-section-title">From sign up to your first trade</h2>

            <p className="lp-section-sub">
              Four simple steps to build lasting market confidence.
            </p>

          </div>

          <div className="lp-steps">
            {STEPS.map((item) => (
              <div key={item.step} className="lp-card">
                <div className="lp-step-num">{item.step}</div>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

              </div>

            ))}
          </div>

        </section>

        <section id="faq" className="lp-section">
          <div className="lp-section-head">
            <div className="lp-section-eyebrow">FAQ</div>

            <h2 className="lp-section-title">Frequently Asked Questions</h2>

          </div>

          <div className="lp-faq-list">
            {FAQS.map((item, index) => {
              const isOpen = openIndex === index;
              return (
                <div key={item.question} className="lp-faq-item">
                  <button
                    type="button"
                    className="lp-faq-btn"
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                  >
                    <span>{item.question}</span>

                    <ChevronDown
                      size={18}
                      style={{
                        transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "transform 0.2s ease",
                        flexShrink: 0,
                      }}
                    />

                  </button>

                  {isOpen && <p className="lp-faq-answer">{item.answer}</p>}

                </div>

              );
            })}
          </div>

        </section>

        <div className="lp-cta-banner">
          <h2 className="lp-section-title" style={{ marginBottom: "0.75rem" }}>
            Ready to place your first risk-free trade?
          </h2>

          <p
            className="lp-section-sub"
            style={{ margin: "0 auto 1.75rem", maxWidth: 520 }}
          >
            Join PaperLingo today, claim your $10,000 virtual cash balance, and
            start practicing with live market insights.
          </p>

          <button
            onClick={() =>
              navigate(isAuthenticated ? "/dashboard/home" : "/signup")
            }
            className="lp-btn-primary"
          >
            {isAuthenticated ? "Open Dashboard" : "Create Free Account"}
            <ArrowRight size={17} />

          </button>

        </div>

      </main>

      <footer className="lp-footer">
        PaperLingo &copy; {new Date().getFullYear()} &middot; Educational Paper
        Trading Platform
      </footer>

    </div>

  );
};

export default LandingPage;
