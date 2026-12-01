import { useEffect } from "react";

/**
 * Enquanto `ativo`, marca a página como inexistente para buscadores:
 * robots noindex e nenhum canonical (o useCanonical global é barrado por um observer).
 * Ao sair (ou ao desativar), devolve o canonical e o robots que existiam.
 */
export function usePaginaInexistente(ativo: boolean) {
  useEffect(() => {
    if (!ativo || typeof document === "undefined") return;
    const head = document.head;
    const salvos: HTMLLinkElement[] = [];
    const removerCanonical = () =>
      head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]').forEach((el) => {
        if (!salvos.includes(el)) salvos.push(el);
        el.remove();
      });
    removerCanonical();
    const t = window.setTimeout(removerCanonical, 0);
    const obs = new MutationObserver(removerCanonical);
    obs.observe(head, { childList: true });

    const robotsAntigos = Array.from(head.querySelectorAll<HTMLMetaElement>('meta[name="robots"]')).map(
      (el) => [el, el.getAttribute("content")] as const,
    );
    robotsAntigos.forEach(([el]) => el.setAttribute("content", "noindex, follow"));
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, follow";
    meta.setAttribute("data-pagina-inexistente", "");
    head.appendChild(meta);

    return () => {
      window.clearTimeout(t);
      obs.disconnect();
      meta.remove();
      robotsAntigos.forEach(([el, c]) => {
        if (el.isConnected && c !== null) el.setAttribute("content", c);
      });
      if (!head.querySelector('link[rel="canonical"]') && salvos[0]) head.appendChild(salvos[0]);
    };
  }, [ativo]);
}

export function MarcaPaginaInexistente() {
  usePaginaInexistente(true);
  return null;
}
