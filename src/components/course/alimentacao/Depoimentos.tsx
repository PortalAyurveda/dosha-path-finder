import type { CourseTestimonial } from "@/data/courses/courseTypes";
import { APOIO, Cartao, FOLHA_VERDE, NAVY, SANS, SERIF, Secao, TERRA, Titulo } from "./ui";

export default function Depoimentos({ itens }: { itens: CourseTestimonial[] }) {
  return (
    <Secao fundo="creme">
      <Titulo className="!mb-8">O que nossos alunos dizem</Titulo>
      <div className="grid gap-5 min-[900px]:grid-cols-3">
        {itens.map((t) => (
          <Cartao key={t.name} className="flex flex-col gap-2.5">
            <span aria-hidden className="h-[22px] text-[44px] font-semibold leading-[0.7]" style={{ fontFamily: SERIF, color: FOLHA_VERDE }}>“</span>
            <h3 className="text-[17px] font-bold leading-[1.35]" style={{ fontFamily: SANS, color: NAVY }}>{t.highlight}</h3>
            <p className="flex-1 text-[15px]" style={{ color: APOIO }}>{t.quote}</p>
            <span className="mt-2 text-[14px] font-bold" style={{ color: TERRA }}>{t.name}</span>
          </Cartao>
        ))}
      </div>
    </Secao>
  );
}
