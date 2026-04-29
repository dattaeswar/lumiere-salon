import { motion } from 'framer-motion'
import { artisans } from '../../data/constants'
import type { Artisan } from '../../types'

interface Props {
  selectedArtisan: Artisan | null
  onSelect: (artisan: Artisan) => void
  onNext: () => void
  onBack: () => void
}

export default function ArtisanSelection({ selectedArtisan, onSelect, onNext, onBack }: Props) {
  return (
    <div className="p-8">
      <div className="mb-8">
        <p className="text-gold text-[10px] tracking-[0.5em] uppercase font-sans mb-2">
          Step 2 of 5
        </p>
        <h2 className="font-serif text-3xl text-charcoal">Choose Your Artisan</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
        {artisans.map((artisan, i) => {
          const isSelected = selectedArtisan?.id === artisan.id
          return (
            <motion.button
              key={artisan.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.4 }}
              onClick={() => onSelect(artisan)}
              className={`text-left p-5 border transition-all duration-300 flex items-start gap-4 ${
                isSelected
                  ? 'border-charcoal bg-charcoal'
                  : 'border-border-soft bg-white hover:border-charcoal/40'
              }`}
            >
              {/* Photo */}
              <div className="w-16 h-16 flex-shrink-0 overflow-hidden">
                <img
                  src={artisan.imageUrl}
                  alt={artisan.name}
                  className="w-full h-full object-cover object-top"
                  onError={(e) => {
                    const target = e.currentTarget
                    target.style.display = 'none'
                    const fallback = target.nextElementSibling as HTMLElement
                    if (fallback) fallback.style.display = 'flex'
                  }}
                />
                {/* Fallback initials */}
                <div
                  className={`w-16 h-16 hidden items-center justify-center ${
                    isSelected ? 'bg-gold' : 'bg-charcoal'
                  }`}
                >
                  <span className="font-serif text-white text-lg italic">{artisan.initials}</span>
                </div>
              </div>

              <div>
                <p className={`font-serif text-lg mb-0.5 ${isSelected ? 'text-white' : 'text-charcoal'}`}>
                  {artisan.name}
                </p>
                <p className={`text-[10px] tracking-[0.3em] uppercase font-sans mb-3 ${isSelected ? 'text-gold-light' : 'text-gold'}`}>
                  {artisan.specialty}
                </p>
                <p className={`text-xs font-sans leading-relaxed ${isSelected ? 'text-white/60' : 'text-muted'}`}>
                  {artisan.bio}
                </p>
              </div>
            </motion.button>
          )
        })}
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="font-sans text-xs tracking-[0.3em] uppercase text-muted hover:text-charcoal transition-colors"
        >
          ← Back
        </button>
        <button
          onClick={onNext}
          disabled={!selectedArtisan}
          className="font-sans text-xs tracking-[0.3em] uppercase px-8 py-3.5 bg-charcoal text-white hover:bg-gold hover:text-charcoal transition-colors duration-300 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-charcoal disabled:hover:text-white"
        >
          Continue
        </button>
      </div>
    </div>
  )
}
