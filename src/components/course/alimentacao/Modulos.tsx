import type { CourseModulesData } from "@/data/courses/courseTypes";
import { Cartao, Foto, NAVY, Rotulo, SERIF, Secao, TERRA, TEXTO, Titulo } from "./ui";

export default function Modulos({ data, receitas }: { data: CourseModulesData; receitas: { src: string; nome: string }[] }) {
  return (
    <Secao creme>
      <Titulo className="text-center mb-10">{data.title}</Titulo>
      <div className="grid md:grid-cols-3 gap-5">
        {data.modules.map((m) => (
          <Cartao key={m.number} className="p-6">
            <div className="h-11 w-11 rounded-full flex items-center justify-center mb-4 text-lg font-semibold" style={{ background: "#FBE6E0", color: TERRA, fontFamily: SERIF }}>{m.number}</div>
            <h3 className="text-lg font-semibold mb-2" style={{ fontFamily: SERIF, color: NAVY }}>{m.title}</h3>
            <p className="text-sm" style={{ color: TEXTO }}>{m.description}</p>
          </Cartao>
        ))}
      </div>
      <Rotulo className="text-center mt-12 mb-5">Material com receitas pronto para impressão</Rotulo>
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {receitas.map((r) => (
          <figure key={r.src}>
            <Foto src={r.src} alt={r.nome} className="aspect-square" />
            <figcaption className="mt-2 text-xs text-center" style={{ color: NAVY }}>{r.nome}</figcaption>
          </figure>
        ))}
      </div>
    </Secao>
  );
}
