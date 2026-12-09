import { describe, expect, it } from "vitest";
import { calcObjetivos } from "./LoggedHero";

describe("calcObjetivos", () => {
  it("acalma Vata e nutre Pitta e Kapha no caso 30, 17, 12", () => {
    expect(calcObjetivos(30, 17, 12)).toEqual([
      { verbo: "Acalmar", dosha: "Vata" },
      { verbo: "Nutrir", dosha: "Pitta" },
      { verbo: "Nutrir", dosha: "Kapha" },
    ]);
  });

  it("acalma também o segundo dosha ao atingir 80% do primeiro", () => {
    expect(calcObjetivos(40, 32, 20)).toEqual([
      { verbo: "Acalmar", dosha: "Vata" },
      { verbo: "Acalmar", dosha: "Pitta" },
      { verbo: "Nutrir", dosha: "Kapha" },
    ]);
  });

  it("não acalma o segundo dosha abaixo de 80%", () => {
    expect(calcObjetivos(40, 31, 20)).toEqual([
      { verbo: "Acalmar", dosha: "Vata" },
      { verbo: "Nutrir", dosha: "Kapha" },
    ]);
  });

  it("não nutre um dosha em Pouco que já está sendo acalmado", () => {
    expect(calcObjetivos(15, 13, 10)).toEqual([
      { verbo: "Acalmar", dosha: "Vata" },
      { verbo: "Acalmar", dosha: "Pitta" },
      { verbo: "Nutrir", dosha: "Kapha" },
    ]);
  });

  it("nutre o menor quando nenhum dosha está em Pouco", () => {
    expect(calcObjetivos(30, 20, 15)).toEqual([
      { verbo: "Acalmar", dosha: "Vata" },
      { verbo: "Nutrir", dosha: "Kapha" },
    ]);
  });

  it("respeita os limites clínicos de Pouco de cada dosha", () => {
    expect(calcObjetivos(16, 40, 14)).toEqual([
      { verbo: "Acalmar", dosha: "Pitta" },
      { verbo: "Nutrir", dosha: "Vata" },
      { verbo: "Nutrir", dosha: "Kapha" },
    ]);
    expect(calcObjetivos(40, 19, 15)).toEqual([
      { verbo: "Acalmar", dosha: "Vata" },
      { verbo: "Nutrir", dosha: "Pitta" },
    ]);
  });
});