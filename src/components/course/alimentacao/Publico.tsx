import type { CourseAudienceData } from "@/data/courses/courseTypes";
import { Cartao, NAVY, SERIF, Secao, TEXTO, Titulo } from "./ui";

export default function Publico({ data, fotos }: { data: CourseAudienceData; fotos: string[] }) {
  return (
    <Secao>
      <Titulo className="text-center mb-10">{data.title}</Titulo>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {data.audiences.map((a, i) => (
          <Cartao key={a.title}>
            {fotos[i] && <img src={fotos[i]} alt="" loading="lazy" className="w-full h-[130px] object-cover" />}
            <div className="p-4">
              <h3 className="font-semibold mb-2" style={{ fontFamily: SERIF, color: NAVY, fontSize: 17 }}>{a.title}</h3>
              <p className="text-sm" style={{ color: TEXTO }}>{a.description}</p>
            </div>
          </Cartao>
        ))}
      </div>
    </Secao>
  );
}
