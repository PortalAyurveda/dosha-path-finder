import type { CourseModulesData } from "@/data/courses/courseTypes";
import { alimentacaoVisual as V } from "@/data/courses/alimentacao";
import { APOIO, BotaoCompra, Cartao, Ilustracao, NomeItem, RAIO, RV, RV_CLS, Rotulo, Secao, Sub, Titulo } from "./ui";

export default function Modulos({ data, receitas, onCta }: { data: CourseModulesData; receitas: { src: string; nome: string }[]; onCta: () => void }) {
  return (
    <Secao fundo="creme">
      <Titulo>{data.title}</Titulo>
      <Sub>{V.modulosSub}</Sub>
      <div className="grid gap-5 min-[900px]:grid-cols-3">
        {data.modules.map((m, i) => (
          <Cartao key={m.number} className="flex flex-col gap-3.5">
            <Ilustracao src={V.ilustracao(V.modulos[i])} className="mb-0.5" />
            <span className="text-[12px] font-bold uppercase tracking-[0.14em]" style={{ color: APOIO }}>Módulo {m.number}</span>
            <NomeItem>{m.title}</NomeItem>
            <p className="text-[15px]" style={{ color: APOIO }}>{m.description}</p>
          </Cartao>
        ))}
      </div>
      <div className="mt-11 text-center">
        <Rotulo>{V.rotulos.receitas}</Rotulo>
        <div className="mt-6 grid grid-cols-2 gap-4 min-[900px]:grid-cols-6">
          {receitas.map((r) => (
            <figure key={r.src} {...RV} className={`${RV_CLS} m-0`}>
              <img src={r.src} alt={r.nome} loading="lazy" decoding="async" width={300} height={300} className="block aspect-square w-full bg-[#EFE8DC] object-cover" style={{ borderRadius: RAIO }} />
              <figcaption className="mt-2.5 text-[14px] leading-[1.35]">{r.nome}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="mt-10 text-center"><BotaoCompra texto="QUERO ENTRAR AGORA" onClick={onCta} /></div>
    </Secao>
  );
}
