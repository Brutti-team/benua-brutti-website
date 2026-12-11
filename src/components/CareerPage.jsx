import { ArrowLeft, ArrowUpRight, BriefcaseBusiness, Cog, GraduationCap, Hammer, Mail, Wrench, Users, Sparkles } from 'lucide-react'
import '../career.css'

const asset = (file) => `${import.meta.env.BASE_URL}assets/${file}`

const roles = [
  {
    title: 'Internship Programme',
    tag: 'Students & fresh talent',
    icon: GraduationCap,
    description: 'Learn through real projects across our workshop, operations, creative work and digital initiatives.',
  },
  {
    title: 'Machinist',
    tag: 'Workshop',
    icon: Wrench,
    description: 'Support precise workshop production and machine-based fabrication as part of our hands-on build team.',
  },
  {
    title: 'Operator',
    tag: 'Production',
    icon: Cog,
    description: 'Operate workshop machinery and support day-to-day production with a focus on safety, consistency and quality.',
  },
  {
    title: 'Artisan',
    tag: 'Craft & making',
    icon: Hammer,
    description: 'Work with materials, tools and practical design to turn ideas into useful, well-made pieces.',
  },
  {
    title: 'General Application',
    tag: 'Other opportunities',
    icon: BriefcaseBusiness,
    description: 'Do not see your role listed? Send us your profile for future workshop, production, operations or creative opportunities.',
  },
]

const culture = [
  {
    title: 'Learn by making',
    description: 'You will learn through real work, real materials and real project challenges, not just observation.',
    icon: Sparkles,
  },
  {
    title: 'Build together',
    description: 'Workshop, operations, creative and digital work move as one team. Good ideas can come from anyone.',
    icon: Users,
  },
  {
    title: 'Respect the craft',
    description: 'We care about details, materials, useful design and creating work that can last.',
    icon: Hammer,
  },
]

const achievements = [
  { value: '57+', label: 'tonnes of pallet wood rescued' },
  { value: '600+', label: 'trees being saved' },
  { value: 'Sabah', label: 'built locally, made with purpose' },
]

function backHome() {
  window.location.href = '/'
}

export default function CareerPage() {
  const applyHref = 'mailto:hr@brutti.my?subject=Career%20Application%20-%20Brutti%E2%84%A2%20Sdn%20Bhd'

  return (
    <main className="career-page">
      <header className="career-page__nav">
        <button className="career-page__brand" onClick={backHome} aria-label="Back to Brutti™ Sdn Bhd home">
          <img
            className="career-page__brand-logo brutti-logo-img"
            src={asset('logo-brutti-white.png')}
            alt="Brutti™ Sdn Bhd"
            decoding="async"
          />
        </button>
        <button className="career-page__back" onClick={backHome}>
          <ArrowLeft size={17} /> Back to home
        </button>
      </header>

      <nav className="career-page__section-nav" aria-label="Career page sections">
        <a href="#why-us">Why with us</a>
        <a href="#culture">Culture</a>
        <a href="#achievement">Achievement</a>
        <a href="#internship">Internship</a>
        <a href="#openings">Open positions</a>
        <a href="#apply">Email</a>
      </nav>

      <section className="career-page__hero" aria-labelledby="career-hero-title">
        <div className="career-page__hero-inner">
          <div className="career-hero__layout">
            <div className="career-hero__copy">
              <p className="career-kicker">Join our team · Sabah</p>
              <h1 id="career-hero-title">Build your future<em>with Brutti.</em></h1>
              <p className="career-hero__description">
                Create meaningful work, develop your skills and grow with our team.
                We turn practical ideas into furniture, spaces and solutions right here in Sabah.
              </p>
              <div className="career-hero__actions">
                <a className="career-primary-button" href="#openings">
                  <span>Explore Opportunities</span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
                <a className="career-hero__secondary" href={applyHref}>
                  <Mail size={16} aria-hidden="true" />
                  <span>Send Your Application</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </div>
            <figure className="career-hero__visual">
              <img src={asset('career-roles/artisan-work.webp')} alt="Brutti artisan at work in the workshop" decoding="async" fetchPriority="high" />
              <figcaption><span>Made with purpose</span><strong>Real work. Real impact.</strong></figcaption>
            </figure>
          </div>
          <div className="career-hero__benefits" aria-label="Why join Brutti">
            {[
              { label: 'Hands-on Experience', detail: 'Learn through real projects', icon: Hammer },
              { label: 'Learn & Grow', detail: 'Develop practical skills', icon: Sparkles },
              { label: 'Team Culture', detail: 'Build together', icon: Users },
            ].map(({ label, detail, icon: Icon }) => (
              <div className="career-hero__benefit" key={label}>
                <span className="career-hero__benefit-icon"><Icon size={20} aria-hidden="true" /></span>
                <div><strong>{label}</strong><small>{detail}</small></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="why-us" className="career-page__why">
        <div className="career-page__why-heading">
          <p className="career-kicker">Why with us</p>
          <h2>Do work that<br /><em>becomes real.</em></h2>
        </div>
        <div className="career-page__why-copy">
          <p className="career-page__why-lead">
            Brutti is a hands-on environment where ideas move from sketches and conversations into real furniture, spaces, systems and solutions.
          </p>
          <div className="career-page__why-points">
            <span>01 · Learn through real projects</span>
            <span>02 · Work across different disciplines</span>
            <span>03 · Build useful things with visible impact</span>
          </div>
        </div>
      </section>

      <section id="culture" className="career-page__culture">
        <div className="career-page__section-title">
          <p className="career-kicker">Culture</p>
          <h2>How we<br /><em>work together.</em></h2>
        </div>
        <div className="career-page__culture-grid">
          {culture.map(({ title, description, icon: Icon }, index) => (
            <article className="career-culture-card" key={title}>
              <div className="career-culture-card__top">
                <span>0{index + 1}</span>
                <Icon size={20} />
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="achievement" className="career-page__achievement">
        <div className="career-page__achievement-head">
          <div>
            <p className="career-kicker">Achievement</p>
            <h2>Small steps.<br /><em>Real impact.</em></h2>
          </div>
          <p>
            Our work is rooted in extending the life of materials and turning what could become waste into something useful again.
          </p>
        </div>
        <div className="career-page__achievement-grid">
          {achievements.map((item, index) => (
            <article className="career-achievement-card" key={item.label}>
              <span>0{index + 1}</span>
              <strong>{item.value}</strong>
              <p>{item.label}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="internship" className="career-page__internship">
        <div className="career-page__internship-icon">
          <GraduationCap size={26} />
        </div>
        <div className="career-page__internship-copy">
          <p className="career-kicker">Internship programme</p>
          <h2>Start by<br /><em>building with us.</em></h2>
          <p>
            Our internship programme is for students who want practical exposure beyond a classroom setting. Depending on current projects, interns may support workshop operations, content and creative work, business operations or digital initiatives.
          </p>
          <div className="career-page__internship-tags">
            <span>Hands-on learning</span>
            <span>Real project exposure</span>
            <span>Multi-disciplinary team</span>
          </div>
          <a className="career-primary-button" href={applyHref}>
            <Mail size={17} />
            <span>Apply for internship</span>
            <ArrowUpRight size={15} />
          </a>
        </div>
      </section>

      <section id="openings" className="career-page__openings">
        <div className="career-page__section-head">
          <div>
            <p className="career-kicker">Current opportunities</p>
            <h2>Find where you<br /><em>could fit.</em></h2>
          </div>
          <p>
            Role availability can change as projects and production needs evolve.
            Send your CV or portfolio to our HR team for the latest details.
          </p>
        </div>

        <div className="career-page__grid">
          {roles.map(({ title, tag, icon: Icon, description }, index) => (
            <article className="career-opening-card" key={title}>
              <div className="career-opening-card__top">
                <span className="career-opening-card__number">0{index + 1}</span>
                <span className="career-opening-card__icon"><Icon size={21} /></span>
              </div>
              <small>{tag}</small>
              <h3>{title}</h3>
              <p>{description}</p>
              <a href={applyHref}>
                Apply / enquire <ArrowUpRight size={14} />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section id="apply" className="career-page__apply">
        <div>
          <p className="career-kicker">Interested?</p>
          <h2>Tell us what<br /><em>you can bring.</em></h2>
        </div>
        <div className="career-page__apply-copy">
          <p>
            Email your CV, portfolio or a short introduction to our HR team.
            Mention the role you are interested in so we can review your application more easily.
          </p>
          <a className="career-primary-button career-primary-button--light" href={applyHref}>
            <Mail size={17} />
            <span>hr@brutti.my</span>
            <ArrowUpRight size={15} />
          </a>
        </div>
      </section>

      <footer className="career-page__footer">
        <div className="career-page__footer-brand">
          <button onClick={backHome} aria-label="Back to Brutti™ Sdn Bhd home">
            <img
              className="career-page__footer-logo brutti-logo-img"
              src={asset('logo-brutti-white.png')}
              alt="Brutti™ Sdn Bhd"
              loading="lazy"
              decoding="async"
            />
          </button>
          <p>Furniture with a second life. · Crafted in Sabah.</p>
        </div>
        <div className="career-page__footer-meta">
          <span>© {new Date().getFullYear()} Brutti™ Sdn Bhd.</span>
          <button className="career-page__footer-home" onClick={backHome}>
            Back to home <span aria-hidden="true">↑</span>
          </button>
        </div>
      </footer>
    </main>
  )
}
