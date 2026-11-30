import SectionHead from './SectionHead'

// Seção das animações 3D. Por enquanto só reserva o lugar na página: o palco
// (`data-stage-3d`) fica vazio até definirmos o que entra aqui.
export default function Section3D() {
  return (
    <section id="animacoes-3d" className="relative z-[3] px-page py-20 md:py-32">
      <SectionHead index="03" kicker="Em construção" title="Animações" accent="3D" className="mb-12 md:mb-16" />

      <div
        data-stage-3d
        className="at-panel relative flex min-h-[50vh] items-center justify-center overflow-hidden rounded-xl"
      >
        <span className="mono-label text-titanium/50">Em breve</span>
      </div>
    </section>
  )
}
