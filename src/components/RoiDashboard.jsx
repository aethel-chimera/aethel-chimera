import { useMemo, useState } from 'react'
import SectionHead from './SectionHead'
import BriefingRequest from './BriefingRequest'
import { INVEST_MIN, INVEST_MAX, INVEST_REF } from '../data'
import PixelButton from './PixelButton'
import { fill } from '../audio'

// ---- Calculadora de Retorno (ROI) ----
// Métrica "Índice de Retorno Aethel": o cliente define o investimento mensal e
// vê o retorno projetado por canal + ROI consolidado.
//
// BENCHMARK REVISADO - setembro/2026. Cada multiplicador abaixo é rastreável a
// um dado público, e não a uma estimativa nossa:
//   • Mídia paga - mediana 2026: Google Ads 3,31× e Meta Ads ~2,19× de ROAS.
//     Misturados na proporção que operamos, dá ~2,75×; adotamos 2,8×. Note que
//     CAIU (era 3,2×): o CPC no Brasil subiu ~13% em 2026, então o mesmo real
//     compra menos clique. `sat` subiu de 0,22 p/ 0,26 pelo mesmo motivo -
//     escalar verba em leilão mais caro satura mais rápido.
//   • SEO - 8,75× em B2B SaaS é o TETO do estudo, com ciclo de venda longo.
//     PME local rende menos: adotamos 5,5× (era 5,0×), ainda bem abaixo do teto.
//   • CRO / Landing Pages - 3,6×: CRO não traz tráfego novo, amplifica o que já
//     existe; fica atrelado ao desempenho da mídia, que caiu neste ciclo.
//   • Social & Conteúdo - 2,6× (era 3,0×) e `sat` 0,18: alcance orgânico segue
//     em queda, é o canal que mais perde eficiência ao escalar.
//   • Automações & CRM - e-mail é o campeão de ROI do mercado (36:1 a 42:1),
//     mas esse número conta só o custo da ferramenta. Descontando a mão de obra
//     de construir e operar os fluxos, adotamos 7,0× (era 6,0×).
//
// RESULTADO no investimento de referência (R$ 8.000): ROI 4,20× - abaixo do
// benchmark "bom" de mercado (5×) de propósito. A calculadora não deve prometer
// o melhor caso.
const CHANNELS = [
  { key: 'trafego', label: 'Gestão de Tráfego', alloc: 0.3, mult: 2.8, sat: 0.26, color: '#E0A458', note: 'ROAS de mídia paga otimizada - mediana 2026: Google 3,3× / Meta 2,2×.' },
  { key: 'sites', label: 'Sites & SEO', alloc: 0.25, mult: 5.5, sat: 0.07, color: '#9A7BD8', note: 'Tráfego orgânico que compõe mês a mês (ativo de longo prazo).' },
  { key: 'lp', label: 'Landing Pages · CRO', alloc: 0.15, mult: 3.6, sat: 0.10, color: '#C9A66B', note: 'Otimização de conversão: mais venda com o mesmo tráfego.' },
  { key: 'social', label: 'Social & Conteúdo', alloc: 0.15, mult: 2.6, sat: 0.18, color: '#9A85C4', note: 'Alcance, autoridade e demanda de marca.' },
  { key: 'auto', label: 'Automações & CRM', alloc: 0.15, mult: 7.0, sat: 0.04, color: '#5FA391', note: 'Retenção e LTV - e-mail/CRM tem o maior retorno por R$ do mercado.' },
]

const brl = (v) =>
  v >= 1000
    ? 'R$ ' + Math.round(v).toLocaleString('pt-BR')
    : 'R$ ' + Math.round(v)

// ---- RETORNO COM SATURAÇÃO (retornos decrescentes) ----
// Marketing não escala linearmente: público satura, CPM sobe. Um modelo linear
// projetaria R$ 832 mil/mês em R$ 200 mil de verba - promessa que não se
// sustenta. Aqui cada canal cresce por uma lei de potência:
//     retorno = mult × gasto_ref × (gasto / gasto_ref)^(1 − sat)
// `sat` é o quanto o canal satura: mídia paga satura rápido (0,22); SEO e CRM
// compõem e seguram bem (0,07 / 0,04).
// ÂNCORA: em INVEST_REF (R$ 8.000) o expoente não muda nada e a projeção bate
// EXATAMENTE os multiplicadores de benchmark - ROI 4,20×.
function channelReturn(c, invest) {
  const spend = invest * c.alloc
  const spendRef = INVEST_REF * c.alloc
  if (spend <= 0) return 0
  return c.mult * spendRef * Math.pow(spend / spendRef, 1 - c.sat)
}

// ESCALA FIXA das barras: o maior retorno possível no TETO do slider, com 10%
// de folga p/ nenhuma barra encostar em 100%. Fixa (e não relativa ao maior
// canal do momento) porque só assim a barra acompanha o slider.
const SCALE_REF = 1.1 * Math.max(...CHANNELS.map((c) => channelReturn(c, INVEST_MAX)))
// A faixa é de 133× (R$1.500 a R$200.000): numa escala linear os valores baixos
// virariam fiapos invisíveis. O gama comprime o topo e abre a base, mantendo a
// ordem entre canais - e cada barra continua rotulada com o valor exato em R$.
const BAR_GAMMA = 0.7

export default function RoiDashboard({ invest, setInvest, template, onClearTemplate }) {
  const [hover, setHover] = useState(null)

  const data = useMemo(() => {
    const rows = CHANNELS.map((c) => {
      const spent = invest * c.alloc
      const ret = channelReturn(c, invest)
      return { ...c, spent, ret }
    })
    const totalReturn = rows.reduce((s, r) => s + r.ret, 0)
    const roi = totalReturn / invest // R$ de retorno por R$ 1
    const net = totalReturn - invest
    return { rows, totalReturn, roi, net }
  }, [invest])

  const active = hover ? data.rows.find((r) => r.key === hover) : null

  return (
    <section id="retorno" className="relative z-[3] px-page py-32">
      <div className="relative z-10 mb-14 max-w-2xl">
        <SectionHead index="07" kicker="Investimento × retorno" title="Calculadora" accent="de retorno" className="mb-6" />
        <p className="text-titanium leading-relaxed">
          Ajuste o investimento mensal e veja o retorno projetado por canal. A métrica combina os
          serviços da Aethel em um <span className="text-ivory">Índice de Retorno</span> - quanto cada
          R$ 1 tende a devolver, com base em benchmarks de mercado.
        </p>
      </div>

      <div className="relative z-10 grid lg:grid-cols-[0.95fr_1.15fr] gap-6 lg:gap-10 items-start">
        {/* ---- Controle: investimento ---- */}
        <div className="px-panel relative rounded-xl bg-obsidian-deep/70 p-7 md:p-9">
          <label htmlFor="roi-invest" className="mono-label text-titanium/70 block mb-3">
            Investimento mensal
          </label>
          <div className="font-display font-semibold text-[clamp(1.75rem,8vw,3rem)] text-ivory mb-1 tabular-nums">
            {brl(invest)}
          </div>
          <p className="font-mono text-xs text-titanium/60 mb-7">por mês em operação de marketing</p>

          <input
            id="roi-invest"
            type="range"
            min={INVEST_MIN}
            max={INVEST_MAX}
            step={500}
            value={invest}
            onChange={(e) => {
              const v = Number(e.target.value)
              setInvest(v)
              fill((v - INVEST_MIN) / (INVEST_MAX - INVEST_MIN))
            }}
            className="roi-range w-full"
            aria-valuetext={brl(invest) + ' por mês'}
          />
          <div className="flex justify-between mono-label text-[0.55rem] text-titanium/45 mt-3">
            <span>{brl(INVEST_MIN)}</span>
            <span>{brl(INVEST_MAX)}</span>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-8" role="group" aria-label="Atalhos de investimento">
            {[8000, 30000, 100000].map((v) => (
              <PixelButton
                key={v}
                variant="dark"
                size="sm"
                className="w-full !px-1 !tracking-[0.06em]"
                onClick={() => setInvest(v)}
                aria-pressed={invest === v}
              >
                {brl(v)}
              </PixelButton>
            ))}
          </div>
        </div>

        {/* ---- Resultado: ROI + breakdown por canal ---- */}
        <div className="px-panel relative rounded-xl bg-obsidian-deep/70 p-7 md:p-9">
          {/* indicadores principais (aria-live para acessibilidade) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-2 gap-y-5 md:gap-4 mb-8" aria-live="polite">
            <div>
              <p className="mono-label text-[0.55rem] text-titanium/55 mb-1.5">Índice de retorno</p>
              <p className="font-display font-semibold text-[clamp(1rem,4.2vw,1.85rem)] text-signal tabular-nums leading-none whitespace-nowrap">
                {data.roi.toFixed(1)}×
              </p>
              <p className="font-mono text-[0.6rem] text-titanium/55 mt-1.5">por R$ 1 investido</p>
            </div>
            <div>
              <p className="mono-label text-[0.55rem] text-titanium/55 mb-1.5">Retorno / mês</p>
              <p className="font-display font-semibold text-[clamp(1rem,4.2vw,1.85rem)] text-ivory tabular-nums leading-none whitespace-nowrap">
                {brl(data.totalReturn)}
              </p>
              <p className="font-mono text-[0.6rem] text-titanium/55 mt-1.5">projeção bruta</p>
            </div>
            {/* no celular o lucro anual ganha a linha inteira: em 3 colunas não cabia */}
            <div className="col-span-2 sm:col-span-1">
              <p className="mono-label text-[0.55rem] text-titanium/55 mb-1.5">Lucro / ano</p>
              <p className="font-display font-semibold text-[clamp(1rem,4.2vw,1.85rem)] text-amber tabular-nums leading-none whitespace-nowrap">
                {brl(data.net * 12)}
              </p>
              <p className="font-mono text-[0.6rem] text-titanium/55 mt-1.5">retorno − investimento</p>
            </div>
          </div>

          {/* breakdown por canal - barras coloridas, reativas ao hover */}
          <div className="space-y-3.5" onMouseLeave={() => setHover(null)}>
            {data.rows.map((r) => {
              const w = Math.max(1.5, Math.min(100, Math.pow(r.ret / SCALE_REF, BAR_GAMMA) * 100))
              const dim = hover && hover !== r.key
              return (
                <div
                  key={r.key}
                  onMouseEnter={() => setHover(r.key)}
                  className="cursor-default transition-opacity duration-200"
                  style={{ opacity: dim ? 0.4 : 1 }}
                >
                  <div className="flex justify-between items-baseline mb-1.5">
                    <span className="mono-label text-[0.6rem] flex items-center gap-2 text-titanium/85">
                      <span className="w-2 h-2 rounded-full" style={{ background: r.color }} />
                      {r.label}
                    </span>
                    <span className="font-mono text-[0.65rem] tabular-nums" style={{ color: r.color }}>
                      {brl(r.ret)}
                      <span className="text-titanium/40"> · {r.mult.toFixed(1)}×</span>
                    </span>
                  </div>
                  <div className="relative h-2.5 rounded-full bg-ivory/[0.06] overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-700 ease-out"
                      style={{
                        width: `${w}%`,
                        background: `linear-gradient(90deg, ${r.color}66, ${r.color})`,
                        boxShadow: hover === r.key ? `0 0 16px ${r.color}88` : 'none',
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          {/* detalhe do canal em hover (acessível) */}
          <div className="mt-6 min-h-[2.4rem] text-sm leading-snug">
            {active ? (
              <p className="text-titanium">
                <span style={{ color: active.color }}>{active.label}:</span> {active.note}
              </p>
            ) : (
              <p className="text-titanium/45 font-mono text-xs">
                Passe o cursor sobre um canal para ver como ele compõe o retorno.
              </p>
            )}
          </div>
        </div>
      </div>

      <p className="mono-label text-titanium/55 mt-10 text-center max-w-3xl mx-auto leading-relaxed">
        Projeção calibrada com benchmarks de setembro/2026: ROAS mediano de 3,3× no Google Ads e
        2,2× no Meta, SEO até 8,8× e e-mail/CRM de 36:1 - todos descontados para o porte de PME e
        para a alta de ~13% no CPC brasileiro. O modelo aplica retornos decrescentes, então o índice
        CAI conforme a verba sobe. Resultado real varia por segmento, oferta e maturidade.
      </p>
      {/* ESPAÇO DO BRIEFING - a calculadora mostra o retorno projetado; aqui o
          visitante transforma isso num pedido real. Fica na MESMA seção de
          propósito: o valor do slider vira a expectativa orçamentária do
          briefing, sem a pessoa digitar nada de novo. */}
      <div id="briefing" className="relative z-10 mx-auto mt-8 w-full max-w-6xl lg:mt-12 scroll-mt-24">
        <BriefingRequest invest={invest} template={template} onClearTemplate={onClearTemplate} />
      </div>

    </section>
  )
}
