import type { CourseAudienceData } from "@/data/courses/courseTypes";
import { alimentacaoVisual as V } from "@/data/courses/alimentacao";
import { APOIO, Cartao, Ilustracao, NomeItem, Secao, Titulo } from "./ui";

export default function Publico({ data }: { data: CourseAudienceData }) {
  return (
    <Secao fundo="branco">
      <Titulo className="!mb-12">{data.title}</Titulo>
      <div className="grid gap-6 min-[600px]:grid-cols-2 min-[900px]:grid-cols-4">
        {data.audiences.map((a, i) => (
          <Cartao key={a.title} emBranco className="text-center">
            <Ilustracao src={V.ilustracao(V.publico[i])} tamanho="publico" className="mx-auto mb-3.5" />
            <NomeItem>{a.title}</NomeItem>
            <p className="mt-2 text-[15px]" style={{ color: APOIO }}>{a.description}</p>
          </Cartao>
        ))}
      </div>
    </Secao>
  );
}
