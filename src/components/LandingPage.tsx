import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Scissors, Sparkles, Leaf, Star, ChevronDown, Instagram, Mail, Phone } from 'lucide-react'
import { services, artisans } from '../data/constants'
import type { Service } from '../types'

interface Props {
  onBookNow: () => void
}

const iconMap: Record<string, React.ReactNode> = {
  scissors: <Scissors className="w-4 h-4" />,
  sparkles: <Sparkles className="w-4 h-4" />,
  leaf: <Leaf className="w-4 h-4" />,
  star: <Star className="w-4 h-4" />,
}

function ServiceCard({ service, index, onBookNow }: { service: Service; index: number; onBookNow: () => void }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      onClick={onBookNow}
      className="group relative bg-white border border-border-soft p-8 cursor-pointer hover:border-gold transition-colors duration-500 hover:shadow-[0_8px_40px_rgba(0,0,0,0.06)]"
    >
      <div className="flex items-center gap-2 text-gold mb-6">
        {iconMap[service.icon]}
        <span className="text-[10px] tracking-[0.4em] uppercase font-sans font-medium text-muted">
          {service.category}
        </span>
      </div>
      <h3 className="font-serif text-2xl text-charcoal mb-1 group-hover:text-charcoal transition-colors">
        {service.name}
      </h3>
      <div className="flex items-baseline gap-3 mb-5">
        <span className="text-gold font-sans text-sm font-medium">${service.price}</span>
        <span className="text-muted text-xs font-sans">·</span>
        <span className="text-muted font-sans text-xs">{service.duration}</span>
      </div>
      <div className="w-8 h-px bg-gold-light mb-5 group-hover:w-16 transition-all duration-500" />
      <p className="text-muted font-sans text-sm leading-relaxed">{service.description}</p>
      <div className="mt-8 flex items-center gap-2 text-charcoal text-xs font-sans tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <span>Reserve</span>
        <span className="text-gold">→</span>
      </div>
    </motion.div>
  )
}

export default function LandingPage({ onBookNow }: Props) {
  const philosophyRef = useRef(null)
  const artisansRef = useRef(null)
  const philosophyInView = useInView(philosophyRef, { once: true, margin: '-100px' })
  const artisansInView = useInView(artisansRef, { once: true, margin: '-100px' })

  return (
    <div className="relative">
      {/* ── Nav ──────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-8 md:px-16 py-6">
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal/40 to-transparent pointer-events-none" />
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="relative font-serif text-white text-xl italic tracking-wide z-10"
        >
          Lumière
        </motion.p>
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          onClick={onBookNow}
          className="relative z-10 font-sans text-xs tracking-[0.3em] uppercase text-white border border-white/40 px-5 py-2.5 hover:bg-white hover:text-charcoal transition-colors duration-300"
        >
          Book Now
        </motion.button>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen bg-charcoal flex items-center justify-center overflow-hidden">
        {/* Dot grid texture */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'radial-gradient(circle at 1.5px 1.5px, #C9A96E 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
        {/* Gradient vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal/20 via-transparent to-charcoal/60" />

        <div className="relative z-10 text-center max-w-4xl mx-auto px-8">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-gold text-[10px] tracking-[0.6em] uppercase font-sans mb-8"
          >
            Est. 2018 &nbsp;·&nbsp; Prague
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif text-white text-6xl md:text-8xl lg:text-9xl font-normal leading-none mb-4"
          >
            The Art of
            <br />
            <em className="text-gold-light">Becoming.</em>
          </motion.h1>

          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
            style={{ originX: 0.5 }}
            className="w-20 h-px bg-gold mx-auto my-10"
          />

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.1 }}
            className="text-white/50 font-sans text-sm tracking-wider leading-relaxed max-w-sm mx-auto mb-14"
          >
            An exclusive sanctuary where craft meets artistry, and every visit becomes a singular memory.
          </motion.p>

          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.3 }}
            onClick={onBookNow}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center gap-4 bg-gold text-charcoal font-sans text-xs tracking-[0.35em] uppercase px-10 py-4 hover:bg-gold-light transition-colors duration-300"
          >
            Reserve Your Experience
          </motion.button>
        </div>

        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
        >
          <ChevronDown className="text-white/20 w-5 h-5" />
        </motion.div>
      </section>

      {/* ── Services ─────────────────────────────────────────────────── */}
      <section id="services" className="bg-cream py-32 px-8 md:px-16">
        <div className="max-w-6xl mx-auto">
          <div className="mb-20">
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-gold text-[10px] tracking-[0.5em] uppercase font-sans mb-4"
            >
              Our Atelier
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-serif text-4xl md:text-5xl text-charcoal"
            >
              Curated Experiences
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border-soft">
            {services.map((service, i) => (
              <ServiceCard key={service.id} service={service} index={i} onBookNow={onBookNow} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Philosophy ───────────────────────────────────────────────── */}
      <section
        ref={philosophyRef}
        className="bg-charcoal py-32 px-8 md:px-16 relative overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, #C9A96E 1px, transparent 0)',
            backgroundSize: '20px 20px',
          }}
        />
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={philosophyInView ? { scaleX: 1 } : {}}
            transition={{ duration: 1 }}
            style={{ originX: 0.5 }}
            className="w-12 h-px bg-gold mx-auto mb-16"
          />
          <motion.blockquote
            initial={{ opacity: 0, y: 30 }}
            animate={philosophyInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif text-white text-3xl md:text-4xl lg:text-5xl font-normal italic leading-tight mb-12"
          >
            "We do not style hair.
            <br />
            <span className="text-gold-light">We reveal the person within.</span>"
          </motion.blockquote>
          <motion.div
            initial={{ opacity: 0 }}
            animate={philosophyInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <div className="w-8 h-px bg-gold mx-auto mb-6" />
            <p className="text-white/40 font-sans text-xs tracking-[0.4em] uppercase">
              The Lumière Philosophy
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── Artisans ─────────────────────────────────────────────────── */}
      <section ref={artisansRef} className="bg-warm-gray py-32 px-8 md:px-16">
        <div className="max-w-6xl mx-auto">
          <div className="mb-20">
            <motion.p
              initial={{ opacity: 0 }}
              animate={artisansInView ? { opacity: 1 } : {}}
              className="text-gold text-[10px] tracking-[0.5em] uppercase font-sans mb-4"
            >
              The Team
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={artisansInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-serif text-4xl md:text-5xl text-charcoal"
            >
              Our Artisans
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {artisans.map((artisan, i) => (
              <motion.div
                key={artisan.id}
                initial={{ opacity: 0, y: 30 }}
                animate={artisansInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="group"
              >
                <div className="w-20 h-20 mb-6 overflow-hidden bg-charcoal group-hover:ring-2 group-hover:ring-gold transition-all duration-500">
                  <img
                    src={artisan.imageUrl}
                    alt={artisan.name}
                    className="w-full h-full object-cover object-top"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                      const fb = e.currentTarget.nextElementSibling as HTMLElement
                      if (fb) fb.style.display = 'flex'
                    }}
                  />
                  <div className="w-20 h-20 hidden items-center justify-center bg-charcoal group-hover:bg-gold transition-colors duration-500">
                    <span className="font-serif text-white text-xl italic">{artisan.initials}</span>
                  </div>
                </div>
                <h3 className="font-serif text-lg text-charcoal mb-1">{artisan.name}</h3>
                <p className="text-gold font-sans text-xs tracking-[0.25em] uppercase mb-4">
                  {artisan.specialty}
                </p>
                <p className="text-muted font-sans text-sm leading-relaxed">{artisan.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────── */}
      <section className="bg-charcoal py-32 px-8 md:px-16 text-center">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-gold text-[10px] tracking-[0.5em] uppercase font-sans mb-6"
        >
          Begin Your Journey
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-serif text-4xl md:text-5xl text-white mb-10"
        >
          Reserve Your Experience
        </motion.h2>
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          onClick={onBookNow}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="inline-flex items-center gap-4 border border-gold text-gold font-sans text-xs tracking-[0.35em] uppercase px-10 py-4 hover:bg-gold hover:text-charcoal transition-colors duration-300"
        >
          Book Now
        </motion.button>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────── */}
      <footer className="bg-[#111111] py-16 px-8 md:px-16">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <p className="font-serif text-white text-2xl italic tracking-wide mb-2">Lumière</p>
            <p className="text-white/30 font-sans text-xs tracking-wider">
              Prague · Est. 2018
            </p>
          </div>
          <div className="flex flex-col items-center md:items-end gap-3">
            <div className="flex items-center gap-6">
              <a href="mailto:concierge@lumiere.cz" className="text-white/40 hover:text-gold transition-colors">
                <Mail className="w-4 h-4" />
              </a>
              <a href="tel:+420000000000" className="text-white/40 hover:text-gold transition-colors">
                <Phone className="w-4 h-4" />
              </a>
              <a href="#" className="text-white/40 hover:text-gold transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
            </div>
            <p className="text-white/20 font-sans text-xs">
              © {new Date().getFullYear()} Lumière Salon. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
