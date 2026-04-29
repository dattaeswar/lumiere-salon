import { Scissors, Sparkles, Leaf, Star } from 'lucide-react'
import { motion } from 'framer-motion'
import { services } from '../../data/constants'
import type { Service } from '../../types'

const iconMap: Record<string, React.ReactNode> = {
  scissors: <Scissors className="w-5 h-5" />,
  sparkles: <Sparkles className="w-5 h-5" />,
  leaf: <Leaf className="w-5 h-5" />,
  star: <Star className="w-5 h-5" />,
}

interface Props {
  selectedService: Service | null
  onSelect: (service: Service) => void
  onNext: () => void
}

export default function ServiceSelection({ selectedService, onSelect, onNext }: Props) {
  return (
    <div className="p-8">
      <div className="mb-8">
        <p className="text-gold text-[10px] tracking-[0.5em] uppercase font-sans mb-2">
          Step 1 of 5
        </p>
        <h2 className="font-serif text-3xl text-charcoal">Choose Your Service</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
        {services.map((service, i) => {
          const isSelected = selectedService?.id === service.id
          return (
            <motion.button
              key={service.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.4 }}
              onClick={() => onSelect(service)}
              className={`text-left p-6 border transition-all duration-300 ${
                isSelected
                  ? 'border-charcoal bg-charcoal text-white'
                  : 'border-border-soft bg-white hover:border-charcoal/40'
              }`}
            >
              <div
                className={`mb-4 ${isSelected ? 'text-gold' : 'text-muted'}`}
              >
                {iconMap[service.icon]}
              </div>
              <p
                className={`font-serif text-xl mb-1 ${
                  isSelected ? 'text-white' : 'text-charcoal'
                }`}
              >
                {service.name}
              </p>
              <div className="flex items-center gap-2 mb-3">
                <span
                  className={`text-sm font-sans font-medium ${
                    isSelected ? 'text-gold-light' : 'text-gold'
                  }`}
                >
                  ${service.price}
                </span>
                <span className={`text-xs ${isSelected ? 'text-white/40' : 'text-muted'}`}>·</span>
                <span
                  className={`text-xs font-sans ${isSelected ? 'text-white/60' : 'text-muted'}`}
                >
                  {service.duration}
                </span>
              </div>
              <p
                className={`text-xs font-sans leading-relaxed ${
                  isSelected ? 'text-white/60' : 'text-muted'
                }`}
              >
                {service.description}
              </p>
            </motion.button>
          )
        })}
      </div>

      <div className="flex justify-end">
        <button
          onClick={onNext}
          disabled={!selectedService}
          className="font-sans text-xs tracking-[0.3em] uppercase px-8 py-3.5 bg-charcoal text-white hover:bg-gold hover:text-charcoal transition-colors duration-300 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-charcoal disabled:hover:text-white"
        >
          Continue
        </button>
      </div>
    </div>
  )
}
