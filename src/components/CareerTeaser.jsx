import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, BriefcaseBusiness, Cog, Hammer, GraduationCap } from 'lucide-react'
import '../career.css'

const roles = [
  {
    label: 'Artisan',
    eyebrow: 'Craft with character',
    meta: 'Hands-on making',
    icon: Hammer,
  },
  {
    label: 'Machinist',
    eyebrow: 'Workshop craft',
    meta: 'Production & precision',
    icon: BriefcaseBusiness,
  },
  {
    label: 'Operator',
    eyebrow: 'Production support',
    meta: 'Machine operation',
    icon: Cog,
  },
  {
    label: 'Internship',
    eyebrow: 'Learn by making',
    meta: 'Students & fresh talent',
    icon: GraduationCap,
  },
]

export default function CareerTeaser() {
  const reduceMotion = useReducedMotion()
  const [photoCycles, setPhotoCycles] = useState({})
  return (
    <section id="career" className="career-teaser section-pad" data-defer-background="" aria-labelledby="career-teaser-title">
      <div className="career-teaser__ambient" aria-hidden="true" />

      <div className="page-shell career-teaser__shell">
        <motion.div
          className="career-teaser__copy"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: reduceMotion ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="career-teaser__meta">
            <span className="career-teaser__eyebrow">
              <span aria-hidden="true" />
              Careers at Brutti
            </span>
          </div>

          <h2 id="career-teaser-title">
            <motion.span
              style={{ display: 'inline-block', maxWidth: '100%' }}
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: reduceMotion ? 0 : 0.55, delay: reduceMotion ? 0 : 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              Build things that
            </motion.span>
            <br />
            <motion.em
              style={{ display: 'inline-block', maxWidth: '100%' }}
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: reduceMotion ? 0 : 0.65, delay: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              matter with us.
            </motion.em>
          </h2>
        </motion.div>

        <motion.div
          className="career-teaser__panel"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.12 }}
          transition={{ duration: reduceMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="career-teaser__panel-head">
            <div>
              <span>Open paths</span>
              <h3>Find where you fit.</h3>
            </div>
            <span className="career-teaser__panel-count">04</span>
          </div>

          <div className="career-teaser__roles" aria-label="Career opportunities">
            {roles.map(({ label, eyebrow, meta, icon: Icon }, index) => (
              <motion.a
                key={label}
                className={`career-role-preview${photoCycles[label] ? (photoCycles[label] % 2 ? ' career-photo-motion-a' : ' career-photo-motion-b') : ''}`}
                data-career-role={label.toLowerCase()}
                href="/career/"
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.18 }}
                onViewportEnter={() => {
                  if (!reduceMotion) setPhotoCycles(previous => ({ ...previous, [label]: (previous[label] || 0) + 1 }))
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.48,
                  delay: reduceMotion ? 0 : index * 0.065,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <span className="career-role-preview__icon"><Icon size={19} /></span>
                <span className="career-role-preview__copy">
                  <small>{eyebrow}</small>
                  <strong>{label}</strong>
                  <span>{meta}</span>
                </span>
                <span className="career-role-preview__arrow-wrap" aria-hidden="true">
                  <ArrowUpRight size={16} />
                </span>
              </motion.a>
            ))}
          </div>

          <a className="career-teaser__view-all" href="/career/">
            View all opportunities
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </motion.div>
      </div>
    </section>
  )
}
