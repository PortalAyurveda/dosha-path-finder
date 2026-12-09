import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { linkAjudaCredito } from "@/lib/creditoAjuda";

const state = vi.hoisted(() => ({ user: null as { id: string } | null, cart: false, immersive: false }));
vi.mock("@/contexts/UserContext", () => ({ useUser: () => ({ user: state.user, isAnonymous: false }) }));
vi.mock("@/contexts/CartContext", () => ({ useCart: () => ({ isOpen: state.cart }) }));
vi.mock("@/hooks/useSouTerapeuta", () => ({ useSouTerapeuta: () => ({ permitido: false }) }));
vi.mock("@/contexts/ImmersiveContext", () => ({ ImmersiveProvider: ({ children }: { children: React.ReactNode }) => children, useImmersive: () => ({ immersive: state.immersive }) }));
vi.mock("@/contexts/HeaderCtaContext", () => ({ HeaderCtaProvider: ({ children }: { children: React.ReactNode }) => children }));
vi.mock("./Header", () => ({ default: () => null }));
vi.mock("./Footer", () => ({ default: () => null }));
vi.mock("./ScrollToTop", () => ({ default: () => null }));
vi.mock("./akasha/FloatingAkasha", () => ({ default: () => <div data-testid="akasha" /> }));
vi.mock("./tutor/FloatingTutorCurso", () => ({ default: () => <div data-testid="tutor" /> }));
vi.mock("@/components/terapia/chat/ChatAvisos", () => ({ default: () => null }));
vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
import Layout from "./Layout";

function open(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><Layout><main>Portal</main></Layout></MemoryRouter>);
}
afterEach(() => {
  cleanup();
  Object.assign(state, { user: null, cart: false, immersive: false });
});

describe("Purchase assistance in Layout", () => {
  const purchases = ["/samkhya", "/samkhya/todos", "/samkhya/produto/oleo", "/samkhya/kits", "/samkhya/kits/detox", "/samkhya/categoria/oleos", "/samkhya/obrigado", "/samkhya/pedido/123", "/samkhya/compras", "/assinar", "/assinar?plano=premium", "/usar-credito?curso=dravya", "/detox", "/detox/mapa", "/detox/inscricao", "/detox/obrigado", "/detox/kit", "/cursos", "/cursos/dravya", "/curso/alimentacao", "/curso/formacao", "/curso/formacao/inscricao", "/curso/diagnostico", "/curso/rotinas", "/curso/dravya-guna", "/cobranca/123"];
  it.each(purchases)("shows WhatsApp without Akasha for a visitor at %s", async (path) => {
    open(path);
    const link = await screen.findByRole("link", { name: "Falar no WhatsApp" });
    expect(link.getAttribute("href")).toBe(linkAjudaCredito());
    expect(link.getAttribute("target")).toBe("_blank");
    expect(screen.queryByTestId("akasha")).toBeNull();
    expect(screen.queryByTestId("tutor")).toBeNull();
  });
  it("also replaces Akasha for a signed-in purchaser", async () => {
    state.user = { id: "person" };
    open("/usar-credito");
    expect(await screen.findByRole("link", { name: "Falar no WhatsApp" })).toBeTruthy();
    expect(screen.queryByTestId("akasha")).toBeNull();
  });
  it.each(["/", "/meu-dosha", "/meu-perfil", "/biblioteca", "/curso/formacao/live", "/cursos/dravya/certificado", "/cursos/dravya/imprimir/aula"])("preserves Akasha at %s", async (path) => {
    state.user = { id: "person" };
    open(path);
    expect(await screen.findByTestId("akasha")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Falar no WhatsApp" })).toBeNull();
  });
  it.each(["/cursos/dravya/estudar", "/cursos/dravya/estudar/aula"])("preserves the classroom tutor at %s", async (path) => {
    state.user = { id: "student" };
    open(path);
    expect(await screen.findByTestId("tutor")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Falar no WhatsApp" })).toBeNull();
  });
  it("shows assistance in the cart even outside a purchase route", async () => {
    state.cart = true;
    open("/");
    expect(await screen.findByRole("link", { name: "Falar no WhatsApp" })).toBeTruthy();
    expect(screen.queryByTestId("akasha")).toBeNull();
  });
  it("preserves the signed-out home without a widget", () => {
    open("/");
    expect(screen.queryByTestId("akasha")).toBeNull();
    expect(screen.queryByRole("link", { name: "Falar no WhatsApp" })).toBeNull();
  });
});