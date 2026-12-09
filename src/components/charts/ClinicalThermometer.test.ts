import { describe, expect, it } from "vitest";
import { DOSHA_LEVELS, getLevel, getLevelIndex } from "./ClinicalThermometer";

describe("Níveis compartilhados com o Meu Dosha", () => {
  it.each([
    ["Vata", 16, "Pouco", 1], ["Vata", 17, "Normal", 2],
    ["Vata", 25, "Acúmulo", 3], ["Vata", 36, "Adoecido", 4], ["Vata", 50, "Fixado", 5],
    ["Pitta", 19, "Pouco", 1], ["Pitta", 20, "Normal", 2],
    ["Pitta", 31, "Acúmulo", 3], ["Pitta", 41, "Adoecido", 4], ["Pitta", 50, "Fixado", 5],
    ["Kapha", 14, "Pouco", 1], ["Kapha", 15, "Normal", 2],
    ["Kapha", 36, "Acúmulo", 3], ["Kapha", 51, "Adoecido", 4], ["Kapha", 60, "Fixado", 5],
  ])("%s com %i pontos mantém %s no nível %i", (dosha, score, label, index) => {
    const levels = DOSHA_LEVELS[dosha];
    expect(getLevel(score, levels)).toBe(label);
    expect(getLevelIndex(score, levels)).toBe(index);
  });
});