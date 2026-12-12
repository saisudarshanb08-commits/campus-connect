import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  Check,
  Cpu,
  Leaf,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

const SPOTLIGHTS = [
  { title: 'ELECTRONICS', category: 'electronic', icon: Cpu, tone: 'mint' },
  { title: 'ID & CARDS', category: 'id card', icon: ShieldCheck, tone: 'amber' },
  { title: 'BOOKS & GEAR', category: 'book', icon: BookOpen, tone: 'rose' },
];

const riseIn = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export function LandingPage({ reports, matches, onOpenAuth }) {
  const [activeSpotlight, setActiveSpotlight] = useState(0);
  const reduceMotion = useReducedMotion();
  const spotlight = SPOTLIGHTS[activeSpotlight];

  const featuredItem = useMemo(
    () =>
      reports.find(
        (report) =>
          report.type === 'Found' &&
          report.status !== 'Recovered' &&
          report.category?.toLowerCase().includes(spotlight.category)
      ),
    [reports, spotlight.category]
  );
  const featuredMatch = useMemo(
    () =>
      matches.find((match) => match.foundReport.id === featuredItem?.id) ||
      matches[0],
    [featuredItem, matches]
  );
  const categoryReports = useMemo(
    () => reports.filter((report) => report.category?.toLowerCase().includes(spotlight.category)),
    [reports, spotlight.category]
  );
  const recoveredCount = useMemo(
    () => reports.filter((report) => report.status === 'Recovered').length,
    [reports]
  );
  const FeaturedIcon = spotlight.icon;

  const browse = () => document.getElementById('live-feed')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="landing-page dark-app">
      <header className="landing-nav">
        <a href="#home" className="landing-brand" aria-label="Campus Connect home">
          <span className="landing-brand-mark"><Leaf size={18} /></span>
          <span>CAMPUS <b>CONNECT</b></span>
        </a>
        <nav className="landing-links" aria-label="Main navigation">
          <a href="#home">HOME</a>
          <a href="#live-feed">BROWSE</a>
          <button type="button" onClick={onOpenAuth}>REPORT</button>
          <a href="#matchmaking">MATCHES</a>
        </nav>
        <motion.button
          type="button"
          className="landing-nav-cta"
          onClick={onOpenAuth}
          whileHover={reduceMotion ? undefined : { scale: 1.02 }}
          whileTap={reduceMotion ? undefined : { scale: 0.98 }}
        >
          Sign In / Launch App <ArrowRight size={15} />
        </motion.button>
      </header>

      <main>
        <section id="home" className="spotlight-hero">
          <svg className="spotlight-contours" viewBox="0 0 1440 900" fill="none" aria-hidden="true">
            <path d="M-50 150C170 20 307 92 430 185S717 337 895 189s280-190 598-43" />
            <path d="M-70 210C155 75 304 147 433 243s285 152 459 4 282-190 608-31" />
            <path d="M-82 280C135 137 294 208 429 306s289 151 462 1 286-187 616-19" />
            <path d="M-92 354C112 207 279 274 419 377s294 147 465-6 290-183 626-6" />
            <path d="M-104 430C91 278 263 344 408 449s297 142 465-13 294-178 635 8" />
            <path d="M-110 514C68 356 246 419 394 529s301 135 467-23 299-170 646 22" />
            <path d="M-115 603C46 438 226 499 378 611s303 127 466-34 304-160 655 39" />
            <path d="M-115 696C20 522 202 581 356 697s304 119 465-46 308-148 662 59" />
            <path d="M-110 791C-4 607 176 666 330 783s305 111 464-57 311-134 666 79" />
          </svg>

          <motion.div
            className="spotlight-watermark"
            initial={reduceMotion ? false : { opacity: 0, y: 38 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.2, 0.75, 0.25, 1] }}
            aria-hidden="true"
          >
            <span>CAMPUS</span>
            <span className="watermark-accent">FOUND</span>
          </motion.div>

          <div className="spotlight-inner">
            <motion.div
              className="spotlight-copy"
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
            >
              <p className="eyebrow"><span className="live-dot" /> CAMPUS RECOVERY NETWORK / LIVE</p>
              <h1>Lost here.<br /><span>Found together.</span></h1>
              <p className="spotlight-description">
                A smarter way to reconnect students with the things they leave behind.
                Live reports, thoughtful proof, and matches that move campus forward.
              </p>
              <div className="spotlight-tags">
                <span><Check size={13} /> 5-factor matching</span>
                <span><ShieldCheck size={13} /> Private claim proof</span>
              </div>
            </motion.div>

            <div className="spotlight-stage">
              <motion.article
                className={`spotlight-item-card tone-${spotlight.tone}`}
                animate={reduceMotion ? undefined : {
                  y: [-6, 6, -6],
                  rotate: [-6, -4, -6],
                }}
                transition={reduceMotion ? undefined : {
                  duration: 8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <div className="spotlight-card-topline">
                  <span><span className="live-dot" /> RECOVERY SIGNAL</span>
                  <span>{featuredItem?.id || 'CC / LIVE'}</span>
                </div>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${activeSpotlight}-${featuredItem?.id || 'empty'}`}
                    className="spotlight-card-content"
                    initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.28 }}
                  >
                    {featuredItem?.imageUrl ? (
                      <img src={featuredItem.imageUrl} alt="" className="spotlight-item-image" />
                    ) : (
                      <div className="spotlight-item-art">
                        <div className="spotlight-art-orbit" />
                        <FeaturedIcon size={52} strokeWidth={1.2} />
                        <span className="art-index">0{activeSpotlight + 1}</span>
                      </div>
                    )}
                    <div className="spotlight-card-label">
                      <span className="found-label">FOUND ITEM / {spotlight.title}</span>
                      <h2>{featuredItem?.itemName || 'Campus, in sync.'}</h2>
                      <p>
                        <MapPin size={13} />
                        {featuredItem?.location || 'Waiting for a new campus report'}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
                <div className="spotlight-match">
                  <div className="match-ring">
                    <span>{featuredMatch ? `${featuredMatch.score}%` : '--'}</span>
                  </div>
                  <div>
                    <span className="match-label">{featuredMatch ? 'LIVE MATCH' : 'MATCH SIGNAL'}</span>
                    <strong>{featuredMatch ? 'Confidence score' : 'Scanning campus reports'}</strong>
                  </div>
                  <Sparkles size={17} />
                </div>
              </motion.article>
              <div className="floating-caption caption-one">01 — FOUND REPORT</div>
              <div className="floating-caption caption-two">MATCH ENGINE / ONLINE</div>
            </div>
          </div>

          <div className="spotlight-footer">
            <div className="spotlight-selector" aria-label="Spotlight categories">
              {SPOTLIGHTS.map((item, index) => (
                <motion.button
                  type="button"
                  key={item.title}
                  className={`spotlight-selector-item ${activeSpotlight === index ? 'is-active' : ''}`}
                  onClick={() => setActiveSpotlight(index)}
                  whileHover={reduceMotion ? undefined : { y: -3 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                >
                  {activeSpotlight === index && (
                    <motion.span
                      className="selector-active-mark"
                      layoutId="spotlight-category-marker"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="selector-number">0{index + 1}</span>
                  <span>{item.title}</span>
                </motion.button>
              ))}
            </div>

            <div className="spotlight-actions">
              <motion.button
                type="button"
                className="spotlight-action-primary"
                onClick={onOpenAuth}
                whileHover={reduceMotion ? undefined : { scale: 1.02 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              >
                REPORT ITEM <ArrowRight size={15} />
              </motion.button>
              <motion.button
                type="button"
                className="spotlight-action-secondary"
                onClick={browse}
                whileHover={reduceMotion ? undefined : { scale: 1.02 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              >
                BROWSE FEED <ArrowDownRight size={15} />
              </motion.button>
            </div>

            <motion.div
              className="spotlight-telemetry"
              key={spotlight.title}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <span className="telemetry-label">CAMPUS TELEMETRY / {spotlight.title}</span>
              <strong>{categoryReports.length.toString().padStart(2, '0')} <small>reports</small></strong>
              <span className="telemetry-location">
                {featuredItem?.location || `${recoveredCount} items reunited`}
              </span>
            </motion.div>
          </div>
        </section>

        <section id="matchmaking" className="landing-proof">
          <div className="landing-section-heading">
            <p className="eyebrow">A BETTER WAY TO GET IT BACK</p>
            <h2>Small signals.<br /><span>Meaningful reunions.</span></h2>
          </div>
          <motion.div
            className="landing-proof-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.18 }}
            variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          >
            {[
              { index: '01', title: 'Report', copy: 'Share the details that help your campus community recognize an item.' },
              { index: '02', title: 'Match', copy: 'Five useful signals rank the closest Lost and Found reports in real time.' },
              { index: '03', title: 'Reconnect', copy: 'Private proof keeps ownership checks personal and handovers intentional.' },
            ].map((step) => (
              <motion.article className="proof-card" key={step.index} variants={riseIn}>
                <span>{step.index} / PROCESS</span>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
              </motion.article>
            ))}
          </motion.div>
          <div className="landing-stats">
            <div><strong>{reports.length}</strong><span>LIVE REPORTS</span></div>
            <div><strong>{matches.length}</strong><span>SMART MATCHES</span></div>
            <div><strong>{recoveredCount}</strong><span>ITEMS REUNITED</span></div>
          </div>
        </section>

        <section id="live-feed" className="landing-feed">
          <div className="feed-heading">
            <div>
              <p className="eyebrow">THE CAMPUS FEED / 01—03</p>
              <h2>Fresh from the community.</h2>
            </div>
            <button type="button" onClick={onOpenAuth} className="feed-view-all">
              OPEN LIVE FEED <ArrowRight size={14} />
            </button>
          </div>
          {reports.length ? (
            <motion.div
              className="landing-feed-grid"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.12 }}
              variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
            >
              {reports.slice(0, 3).map((report) => (
                <motion.article className="feed-card" key={report.id} variants={riseIn}>
                  <div className="feed-card-meta">
                    <span>{report.type === 'Found' ? 'FOUND / SIGNAL' : 'LOST / SIGNAL'}</span>
                    <span>{report.id}</span>
                  </div>
                  <h3>{report.itemName}</h3>
                  <p>{report.description}</p>
                  <div className="feed-card-location"><MapPin size={13} /> {report.location}</div>
                </motion.article>
              ))}
            </motion.div>
          ) : (
            <div className="feed-empty">
              <Search size={18} />
              <span>Sign in to browse the live campus feed.</span>
            </div>
          )}
        </section>
      </main>
      <footer className="landing-footer">
        <a href="#home" className="landing-brand">
          <span className="landing-brand-mark"><Leaf size={16} /></span>
          <span>CAMPUS <b>CONNECT</b></span>
        </a>
        <span>LOST IS A MOMENT. FOUND IS A COMMUNITY.</span>
        <span>© CAMPUS CONNECT</span>
      </footer>
    </div>
  );
}
