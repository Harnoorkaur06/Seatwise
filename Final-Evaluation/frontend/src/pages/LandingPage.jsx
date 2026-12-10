import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { initLanding } from "../lib/landingInit.js";

export default function LandingPage() {
  useEffect(() => {
    const link = document.createElement("link");
    link.id = "landing-stylesheet";
    link.rel = "stylesheet";
    link.href = "/css/landing.css";
    document.head.appendChild(link);

    // Initialize landing page animations & interactive grids
    const timer = setTimeout(() => {
      initLanding();
    }, 0);

    return () => {
      clearTimeout(timer);
      const existing = document.getElementById("landing-stylesheet");
      if (existing) existing.remove();
      document.body.classList.remove("intro-active", "no-scroll");
    };
  }, []);

  return (
    <div className="landing-wrapper">
      {/* SEATWISE INTRO */}
      <div id="seatwise-intro" className="seatwise-intro">
        <div className="intro-ambient intro-ambient-one" />
        <div className="intro-ambient intro-ambient-two" />

        <div className="intro-content">
          <div className="intro-logo-wrap">
            <div className="intro-logo">
              <span className="logo-seat glitch" data-text="SEAT">
                SEAT
              </span>
              <span className="logo-wise glitch" data-text="WISE">
                WISE
              </span>
            </div>
            <div className="intro-line">
              <span />
            </div>
          </div>

          <p className="intro-tagline">SMART EXAM SEATING</p>

          <div className="intro-grid" aria-hidden="true">
            {Array.from({ length: 20 }).map((_, i) => (
              <div key={i} className="intro-seat" />
            ))}
          </div>
        </div>

        <div className="intro-loading-text">
          <span>INITIALIZING SEATING SYSTEM</span>
          <span className="intro-dots">...</span>
        </div>
      </div>

      <div className="scroll-progress" id="scroll-progress">
        <span className="scroll-glow-head" />
      </div>
      <div className="cursor-glow" id="cursor-glow" />
      <canvas className="cinematic-bg-canvas" id="cinematic-bg-canvas" aria-hidden="true" />
      <div className="cinematic-vignette" aria-hidden="true" />
      <div className="cinematic-light-sweep" aria-hidden="true" />
      <div className="noise" aria-hidden="true" />

      <header className="site-header" id="site-header">
        <nav className="navbar container" aria-label="Primary navigation">
          <Link className="brand" to="/" aria-label="SEATWISE home">
            <span className="brand-mark">S</span>
            <span className="brand-copy">
              <strong>SEAT</strong>WISE<small>SMART EXAM SEATING</small>
            </span>
          </Link>

          <button className="mobile-menu-button" id="mobile-menu-button" aria-label="Open navigation" aria-expanded="false">
            <span />
            <span />
            <span />
          </button>

          <div className="nav-links" id="nav-links">
            <a href="#problem">Problem</a>
            <a href="#workflow">How it works</a>
            <a href="#seating">Live grid</a>
            <a href="#features">Features</a>
            <a href="#technology">Technology</a>
            <Link className="nav-login" to="/portal">
              Open App <span>↗</span>
            </Link>
          </div>
        </nav>
      </header>

      <main id="top">
        <section className="hero section-dark" aria-labelledby="hero-title">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-orb orb-a" aria-hidden="true" />
          <div className="hero-orb orb-b" aria-hidden="true" />
          <div className="hero-orb orb-c" aria-hidden="true" />
          <div className="hero-streak streak-a" aria-hidden="true" />
          <div className="hero-streak streak-b" aria-hidden="true" />
          <div className="hero-particles" id="hero-particles" aria-hidden="true" />

          <div className="container hero-layout">
            <div className="hero-copy">
              <div className="eyebrow">
                <span className="pulse-dot" /> Intelligent examination seating
              </div>
              <h1 id="hero-title">
                Turn exam seating into a <span className="gradient-text">controlled system.</span>
              </h1>
              <p className="hero-subtitle">
                SEATWISE helps administrators organize students, configure rooms, generate smarter seating plans, detect
                conflicts and produce a clear plan ready for use.
              </p>

              <div className="hero-actions">
                <Link className="btn btn-primary magnetic" to="/portal">
                  <span>Open SEATWISE</span>
                  <span className="btn-arrow">→</span>
                </Link>
                <a className="btn btn-ghost magnetic" href="#workflow">
                  <span>See how it works</span>
                  <span className="btn-arrow">↓</span>
                </a>
              </div>

              <div className="hero-trust">
                <span>
                  <i>✓</i> Multi-room planning
                </span>
                <span>
                  <i>✓</i> Conflict detection
                </span>
                <span>
                  <i>✓</i> Printable plans
                </span>
              </div>
            </div>

            <div className="hero-product tilt-card" data-tilt>
              <div className="product-window">
                <div className="window-bar">
                  <div className="window-dots">
                    <i />
                    <i />
                    <i />
                  </div>
                  <span>SEATWISE / Seating Overview</span>
                  <b>LIVE</b>
                </div>
                <div className="product-body">
                  <div className="mini-sidebar">
                    <span className="mini-logo">S</span>
                    <span className="mini-active" />
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                  <div className="mini-main">
                    <div className="mini-heading">
                      <div>
                        <small>EXAMINATION SEATING</small>
                        <strong>Mid Semester Examination</strong>
                      </div>
                      <span className="mini-status">Plan ready</span>
                    </div>
                    <div className="mini-stats">
                      <div>
                        <small>STUDENTS</small>
                        <strong>500</strong>
                      </div>
                      <div>
                        <small>CAPACITY</small>
                        <strong>500</strong>
                      </div>
                      <div>
                        <small>CONFLICTS</small>
                        <strong className="good-number" id="hero-conflicts">
                          03
                        </strong>
                      </div>
                    </div>
                    <div className="mini-grid" id="hero-grid" aria-label="Animated seating preview" />
                    <div className="mini-footer">
                      <span>
                        <i className="legend-dot subject-one" /> CS301
                      </span>
                      <span>
                        <i className="legend-dot subject-two" /> MA201
                      </span>
                      <span>
                        <i className="legend-dot subject-three" /> PH201
                      </span>
                      <span>
                        <i className="legend-dot subject-four" /> EC201
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="floating-card card-one">
                <span className="float-icon">✓</span>
                <div>
                  <strong>Conflict scan</strong>
                  <small>Completed</small>
                </div>
              </div>
              <div className="floating-card card-two">
                <span className="float-icon purple">↗</span>
                <div>
                  <strong>500 seats</strong>
                  <small>Across 10 rooms</small>
                </div>
              </div>
            </div>
          </div>

          <div className="hero-bottom container" aria-hidden="true">
            <span>SCROLL TO EXPLORE</span>
            <i />
          </div>
        </section>

        <section className="stats-section section-dark">
          <div className="container stats-grid">
            <article className="stat-card reveal">
              <span className="stat-icon">01</span>
              <strong data-counter="500" data-suffix="+">
                0
              </strong>
              <p>students supported by the current test capacity</p>
            </article>
            <article className="stat-card dark reveal">
              <span className="stat-icon">02</span>
              <strong data-counter="10" data-suffix="">
                0
              </strong>
              <p>configured examination rooms in the current setup</p>
            </article>
            <article className="stat-card reveal">
              <span className="stat-icon">03</span>
              <strong data-counter="4" data-suffix="">
                0
              </strong>
              <p>subjects used in the current multi-subject test dataset</p>
            </article>
          </div>
        </section>

        <section className="section problem-section" id="problem">
          <div className="container two-column">
            <div className="section-heading reveal reveal-left">
              <span className="section-kicker">THE PROBLEM</span>
              <h2>
                Exam seating looks simple.
                <br />
                <span>Until the constraints arrive.</span>
              </h2>
              <p>
                Large student lists, multiple subjects, limited rooms and adjacent-seat conflicts turn a manual seating
                chart into a repetitive, error-prone task.
              </p>
            </div>
            <div className="problem-stack">
              <article className="problem-card reveal">
                <span>01</span>
                <div>
                  <h3>Manual assignment</h3>
                  <p>Placing hundreds of students seat-by-seat becomes slow and difficult to verify.</p>
                </div>
                <b>→</b>
              </article>
              <article className="problem-card reveal">
                <span>02</span>
                <div>
                  <h3>Subject conflicts</h3>
                  <p>Students from the same subject can accidentally end up next to each other.</p>
                </div>
                <b>→</b>
              </article>
              <article className="problem-card reveal">
                <span>03</span>
                <div>
                  <h3>Last-minute changes</h3>
                  <p>Room edits or student changes can invalidate an earlier seating arrangement.</p>
                </div>
                <b>→</b>
              </article>
            </div>
          </div>
        </section>

        <section className="section workflow-section" id="workflow">
          <div className="container">
            <div className="section-heading centered reveal">
              <span className="section-kicker">THE WORKFLOW</span>
              <h2>
                From student data to a <span>usable plan.</span>
              </h2>
              <p>Scroll through the process. Each stage represents a real part of the SEATWISE workflow.</p>
            </div>
            <div className="story-layout">
              <div className="story-sticky">
                <div className="story-visual" id="story-visual">
                  <div className="story-ring ring-one" />
                  <div className="story-ring ring-two" />
                  <div className="story-center">
                    <span id="story-number">01</span>
                    <strong id="story-title">Upload Students</strong>
                    <small id="story-description">Bring your student records into the system.</small>
                  </div>
                  <div className="story-chip chip-a">ROLL NO.</div>
                  <div className="story-chip chip-b">SUBJECT</div>
                  <div className="story-chip chip-c">ROOM</div>
                </div>
              </div>
              <div className="story-steps" id="story-steps">
                <article
                  className="story-step active"
                  data-step="0"
                  data-title="Upload Students"
                  data-description="Bring student records into the system using the student management interface or validated JSON data."
                >
                  <span>01</span>
                  <div>
                    <small>INPUT</small>
                    <h3>Upload students</h3>
                    <p>Start with clean records containing roll number, name and subject.</p>
                  </div>
                </article>
                <article
                  className="story-step"
                  data-step="1"
                  data-title="Configure Rooms"
                  data-description="Define examination rooms using rows and columns. Capacity is calculated automatically from the grid dimensions."
                >
                  <span>02</span>
                  <div>
                    <small>CONFIGURE</small>
                    <h3>Configure rooms</h3>
                    <p>Build the physical seating capacity your examination actually has.</p>
                  </div>
                </article>
                <article
                  className="story-step"
                  data-step="2"
                  data-title="Generate Seating"
                  data-description="SEATWISE interleaves subject groups and checks neighbouring seats while creating the arrangement."
                >
                  <span>03</span>
                  <div>
                    <small>GENERATE</small>
                    <h3>Generate seating</h3>
                    <p>Create an arrangement across the configured rooms.</p>
                  </div>
                </article>
                <article
                  className="story-step"
                  data-step="3"
                  data-title="Detect Conflicts"
                  data-description="The plan is scanned for same-subject students directly beside one another horizontally or vertically."
                >
                  <span>04</span>
                  <div>
                    <small>VERIFY</small>
                    <h3>Detect conflicts</h3>
                    <p>See conflicts clearly instead of discovering them on exam day.</p>
                  </div>
                </article>
                <article
                  className="story-step"
                  data-step="4"
                  data-title="Export & Print"
                  data-description="Review the seating plan room-by-room and use the printable seating-plan output for operational use."
                >
                  <span>05</span>
                  <div>
                    <small>DELIVER</small>
                    <h3>Export &amp; print</h3>
                    <p>Turn the verified arrangement into a plan people can actually use.</p>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>

        <section className="section seating-section section-dark" id="seating">
          <div className="seating-bg-grid" aria-hidden="true" />
          <div className="container">
            <div className="section-heading centered light reveal">
              <span className="section-kicker">SIGNATURE VISUAL</span>
              <h2>
                See the seating logic <span>in motion.</span>
              </h2>
              <p>A simplified visualization inspired by the actual subject-coded seating grid used by SEATWISE.</p>
            </div>
            <div className="interactive-board reveal">
              <div className="board-header">
                <div>
                  <span>ROOM LH-101</span>
                  <strong>50-seat visualization</strong>
                </div>
                <div className="board-live">
                  <i /> SIMULATION
                </div>
              </div>
              <div className="board-content">
                <div className="front-label">FRONT</div>
                <div className="seat-grid-large" id="interactive-grid" aria-label="Interactive seating grid" />
                <div className="back-label">BACK</div>
              </div>
              <div className="board-footer">
                <div className="seat-legend">
                  <span>
                    <i className="legend-dot subject-one" /> CS301
                  </span>
                  <span>
                    <i className="legend-dot subject-two" /> MA201
                  </span>
                  <span>
                    <i className="legend-dot subject-three" /> PH201
                  </span>
                  <span>
                    <i className="legend-dot subject-four" /> EC201
                  </span>
                  <span>
                    <i className="legend-dot conflict" /> Conflict
                  </span>
                </div>
                <button className="mini-action" id="simulate-grid">
                  Run simulation <span>↗</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE CONFLICT DEMO */}
        <section className="sw-wow-section" id="seatwise-demo">
          <div className="sw-demo-container">
            <div className="sw-demo-info">
              <div className="sw-status">
                <span className="sw-status-dot" />
                <span id="swSystemStatus">SYSTEM READY</span>
              </div>

              <h2 id="swDemoTitle" className="sw-demo-title">
                Intelligent Conflict
                <br />
                Resolution
              </h2>

              <p id="swDemoMessage">
                SEATWISE continuously checks seating constraints and resolves conflicts automatically.
              </p>

              <div className="sw-demo-stats">
                <div className="sw-stat">
                  <strong id="swStudents">24</strong>
                  <span>STUDENTS</span>
                </div>
                <div className="sw-stat">
                  <strong id="swRooms">02</strong>
                  <span>ROOMS</span>
                </div>
                <div className="sw-stat">
                  <strong id="swConflicts">00</strong>
                  <span>CONFLICTS</span>
                </div>
              </div>

              <button className="sw-generate-btn" id="swGenerateBtn">
                <span>Generate Seating Plan</span>
                <span className="sw-arrow">→</span>
              </button>
            </div>

            <div className="sw-grid-wrapper">
              <div className="sw-grid-header">
                <div>
                  <span className="sw-live-dot" />
                  <span>LIVE SEATING GRID</span>
                </div>
                <span id="swGridStatus">OPTIMAL</span>
              </div>

              <div className="sw-seating-grid" id="swSeatingGrid" />

              <div className="sw-grid-footer">
                <span>
                  <i className="sw-legend available" /> Available
                </span>
                <span>
                  <i className="sw-legend occupied" /> Occupied
                </span>
                <span>
                  <i className="sw-legend conflict" /> Conflict
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="section feature-section" id="features">
          <div className="container">
            <div className="section-heading reveal">
              <span className="section-kicker">FEATURES</span>
              <h2>
                Built around the work an administrator <span>actually does.</span>
              </h2>
            </div>
            <div className="feature-grid">
              <article className="feature-card large reveal tilt-card" data-tilt>
                <div className="feature-number">01</div>
                <div className="feature-icon">▦</div>
                <h3>Room-aware seating</h3>
                <p>Configure multiple rooms, rows and columns while keeping capacity visible and predictable.</p>
                <div className="feature-visual room-visual">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </article>
              <article className="feature-card reveal tilt-card" data-tilt>
                <div className="feature-number">02</div>
                <div className="feature-icon">◎</div>
                <h3>Conflict detection</h3>
                <p>Identify same-subject adjacency and surface conflicts for review.</p>
                <div className="pulse-visual">
                  <i />
                  <i />
                  <i />
                </div>
              </article>
              <article className="feature-card reveal tilt-card" data-tilt>
                <div className="feature-number">03</div>
                <div className="feature-icon">⇄</div>
                <h3>Manual overrides</h3>
                <p>Move or swap students when an administrator needs to intervene manually.</p>
                <div className="swap-visual">
                  <span>A12</span>
                  <b>→</b>
                  <span>C07</span>
                </div>
              </article>
              <article className="feature-card reveal tilt-card" data-tilt>
                <div className="feature-number">04</div>
                <div className="feature-icon">⌁</div>
                <h3>Persistent workspace</h3>
                <p>Backed by MongoDB Atlas with synchronized client state across sessions.</p>
                <div className="storage-visual">
                  <span>STUDENTS</span>
                  <span>ROOMS</span>
                  <span>PLAN</span>
                </div>
              </article>
              <article className="feature-card wide reveal tilt-card" data-tilt>
                <div>
                  <div className="feature-number">05</div>
                  <div className="feature-icon">▤</div>
                  <h3>Clear operational output</h3>
                  <p>
                    Inspect the seating plan room-by-room, search for students and use the printable output for
                    execution.
                  </p>
                </div>
                <div className="print-visual">
                  <div className="paper">
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                    <b>PRINT READY</b>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="section conflict-section section-tint" id="conflicts-demo">
          <div className="container two-column conflict-layout">
            <div className="conflict-copy reveal reveal-left">
              <span className="section-kicker">CONFLICT RESOLVER</span>
              <h2>
                Detect it.
                <br />
                <span>Understand it. Resolve it.</span>
              </h2>
              <p>
                The product&apos;s most important story can be visualized directly: a student placement, a conflict, an
                alternate seat and a verified resolution.
              </p>
              <div className="resolver-list">
                <div className="resolver-row active" data-step="1">
                  <span>01</span>
                  <div>
                    <strong>Placement</strong>
                    <small>Student assigned to A4</small>
                  </div>
                  <i>✓</i>
                </div>
                <div className="resolver-row" data-step="2">
                  <span>02</span>
                  <div>
                    <strong>Conflict</strong>
                    <small>Same subject detected nearby</small>
                  </div>
                  <i>!</i>
                </div>
                <div className="resolver-row" data-step="3">
                  <span>03</span>
                  <div>
                    <strong>Resolution</strong>
                    <small>Alternate legal seat selected</small>
                  </div>
                  <i>✓</i>
                </div>
              </div>
            </div>
            <div className="conflict-stage reveal reveal-right">
              <div className="conflict-map" data-conflict-step="1">
                <div className="map-line line-one" />
                <div className="map-line line-two" />
                <div className="map-seat seat-a">
                  <small>A4</small>
                  <strong>CS301</strong>
                </div>
                <div className="map-seat seat-b danger">
                  <small>A5</small>
                  <strong>CS301</strong>
                </div>
                <div className="map-seat seat-c resolved">
                  <small>C7</small>
                  <strong>CS301</strong>
                </div>
                <div className="conflict-badge">
                  <span>!</span> CONFLICT
                </div>
                <div className="resolved-badge">✓ RESOLVED</div>
              </div>
            </div>
          </div>
        </section>

        <section className="section technology-section" id="technology">
          <div className="container">
            <div className="section-heading centered reveal">
              <span className="section-kicker">TECHNOLOGY</span>
              <h2>
                Modern React UI.
                <br />
                <span>Full-stack MongoDB scale.</span>
              </h2>
              <p>
                Powered by React 19 + Vite on the frontend and Node.js, Express, and MongoDB Atlas on the backend.
              </p>
            </div>
            <div className="tech-path reveal">
              <div className="tech-node active">
                <small>FRONTEND</small>
                <strong>React + Vite</strong>
                <span>Component-driven SPA</span>
              </div>
              <div className="tech-connector">
                <i />
                <i />
                <i />
              </div>
              <div className="tech-node">
                <small>API</small>
                <strong>Express + JWT</strong>
                <span>Stateless REST endpoints</span>
              </div>
              <div className="tech-connector">
                <i />
                <i />
                <i />
              </div>
              <div className="tech-node future">
                <small>DATABASE</small>
                <strong>MongoDB Atlas</strong>
                <span>Mongoose relational schemas</span>
              </div>
            </div>
            <div className="tech-note reveal">
              <span>Architecture principle</span>
              <strong>Keep the user workflow seamless while scaling across full-stack infrastructure.</strong>
              <p>Zero-conflict 4-way adjacency verification running end-to-end across client and server.</p>
            </div>
          </div>
        </section>

        <section className="cta-section section-dark">
          <div className="cta-glow glow-one" aria-hidden="true" />
          <div className="cta-glow glow-two" aria-hidden="true" />
          <div className="cta-grid" aria-hidden="true" />
          <div className="container cta-inner reveal">
            <span className="section-kicker">READY TO WORK?</span>
            <h2>
              Make exam seating feel <span>engineered.</span>
            </h2>
            <p>Open the SEATWISE application and manage examinations, rooms, students, and seating plans.</p>
            <Link className="btn btn-primary btn-large magnetic" to="/portal">
              <span>Launch SEATWISE</span>
              <span className="btn-arrow">→</span>
            </Link>
            <div className="cta-mini-grid" id="cta-grid" aria-hidden="true" />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-main">
          <div className="footer-brand">
            <Link className="brand" to="/">
              <span className="brand-mark">S</span>
              <span className="brand-copy">
                <strong>SEAT</strong>WISE<small>SMART EXAM SEATING</small>
              </span>
            </Link>
            <p>Plan smarter. Detect conflicts. Execute with confidence.</p>
          </div>
          <div className="footer-links">
            <div>
              <strong>Explore</strong>
              <a href="#problem">Problem</a>
              <a href="#workflow">Workflow</a>
              <a href="#features">Features</a>
            </div>
            <div>
              <strong>Product</strong>
              <a href="#seating">Seating grid</a>
              <a href="#conflicts-demo">Conflict resolver</a>
              <Link to="/portal">Open app</Link>
            </div>
            <div>
              <strong>Navigation</strong>
              <a href="#technology">Technology</a>
              <a href="#top">Back to top ↑</a>
            </div>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>
            © <span id="footer-year">{new Date().getFullYear()}</span> SEATWISE
          </span>
          <span>Designed for examination operations</span>
        </div>
      </footer>

      <button className="back-to-top" id="back-to-top" aria-label="Back to top">
        ↑
      </button>
    </div>
  );
}
