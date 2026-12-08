import type { CourseTestimonial } from "@/data/courses/courseTypes";
import { Cartao, LARANJA, NAVY, SERIF, Secao, TERRA, TEXTO, Titulo } from "./ui";

export default function Depoimentos({ itens }: { itens: CourseTestimonial[] }) {
  return (
    <Secao creme>
      <Titulo className="text-center mb-10">O que nossos alunos dizem</Titulo>
      <div className="grid md:grid-cols-3 gap-5">
        {itens.map((t) => (
          <Cartao key={t.name} className="p-6 flex flex-col">
            <span aria-hidden className="text-5xl leading-none mb-2" style={{ fontFamily: SERIF, color: LARANJA }}>“</span>
            <h3 className="uppercase font-semibold mb-3" style={{ fontFamily: SERIF, color: NAVY, fontSize: 15 }}>{t.highlight}</h3>
            <p className="text-sm flex-1" style={{ color: TEXTO }}>{t.quote}</p>
            <p className="mt-4 text-sm font-semibold" style={{ color: TERRA }}>{t.name}</p>
          </Cartao>
        ))}
      </div>
    </Secao>
  );
}
