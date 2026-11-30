import { ArrowRight } from 'lucide-react'
import SectionHead from './SectionHead'
import PixelButton from './PixelButton'
import { TEMPLATES } from '../data'

// Pack de templates: exemplos de ponto de partida. Escolher um (ou trazer a
// própria ideia) leva ao briefing, já com o template identificado.
export default function Templates({ onPick }) {
  return (
    <section id="templates" className="relative z-[3] px-page py-20 md:py-32">
      <div className="mb-12 max-w-2xl md:mb-16">
        <SectionHead index="06" kicker="Pack de modelos" title="Templates" accent="de exemplo" className="mb-6" />
        <p className="text-titanium leading-relaxed">
          Alguns modelos para você ver o que é possível. Escolha um como ponto de partida ou traga a sua ideia: a gente
          adapta ao seu negócio.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {TEMPLATES.map((t) => (
          <article key={t.id} className="at-panel relative flex h-full flex-col overflow-hidden rounded-xl">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-obsidian-deep">
              {t.preview ? (
                <img
                  src={t.preview}
                  alt={`Prévia do template ${t.name}`}
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-ivory/[0.06] to-transparent">
                  <span className="mono-label text-titanium/50">Prévia em breve</span>
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col p-5 md:p-6">
              <p className="mono-label !text-[0.6rem] text-titanium/70 md:!text-[0.68rem]">{t.segment}</p>
              <h3 className="mt-1 mb-3 font-display text-xl font-semibold text-ivory md:text-2xl">{t.name}</h3>
              <p className="mb-4 text-sm leading-relaxed text-titanium">{t.summary}</p>
              <div className="mb-6 flex flex-wrap gap-2">
                {t.tags.map((tg) => (
                  <span
                    key={tg}
                    className="mono-label !text-[0.55rem] rounded-lg border border-ivory/15 px-3 py-1.5 text-titanium"
                  >
                    {tg}
                  </span>
                ))}
              </div>
              <div className="mt-auto">
                <PixelButton variant="dark" size="sm" onClick={() => onPick(t.name)}>
                  Quero este modelo
                </PixelButton>
              </div>
            </div>
          </article>
        ))}

        {/* cartão da ideia própria */}
        <article className="relative flex h-full flex-col justify-between rounded-xl border border-dashed border-amber/40 bg-amber/5 p-6 md:p-8">
          <div>
            <p className="mono-label mb-3 text-amber">Sua ideia</p>
            <h3 className="mb-3 font-display text-xl font-semibold text-ivory md:text-2xl">Nenhum serve?</h3>
            <p className="text-sm leading-relaxed text-titanium">
              Conte o que você imagina. Os modelos são só o ponto de partida, o projeto sai sob medida.
            </p>
          </div>
          <div className="mt-8">
            <PixelButton size="sm" onClick={() => onPick(null)}>
              Contar minha ideia <ArrowRight className="ml-1 inline h-4 w-4" aria-hidden="true" />
            </PixelButton>
          </div>
        </article>
      </div>
    </section>
  )
}
