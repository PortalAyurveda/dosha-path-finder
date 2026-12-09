import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { linkAjudaCredito } from "@/lib/creditoAjuda";

export default function FloatingWhatsApp({ carrinhoAberto = false }: { carrinhoAberto?: boolean }) {
  const [bottom, setBottom] = useState<number>();
  const [dialog, setDialog] = useState<HTMLElement | null>(null);

  useEffect(() => {
    let frame = 0;
    const position = () => {
      const margin = window.innerWidth >= 640 ? 24 : 16;
      const size = window.innerWidth >= 640 ? 40 : 46;
      const left = window.innerWidth - margin - size;
      let offset = margin;
      if (document.body.classList.contains("com-barra-credito")) {
        offset += parseFloat(getComputedStyle(document.body).getPropertyValue("--barra-credito-altura")) || 0;
      }
      const controls = Array.from(document.querySelectorAll<HTMLElement>("button, [role='button'], input[type='submit'], a"))
        .filter((el) => /pagar|comprar|continuar|finalizar|assinar|crédito|adicionar|inscrev/i.test(el.textContent || el.getAttribute("value") || ""))
        .map((el) => (carrinhoAberto && el.closest("[role='dialog']") ? el.closest(".border-t") || el : el).getBoundingClientRect())
        .filter((r) => r.width > 0 && r.height > 0 && r.right > left - 12 && r.left < left + size + 12 && r.top < window.innerHeight && r.bottom > 0);
      // Move above each overlapping purchase control, including fixed checkout bars.
      for (let i = 0; i <= controls.length; i++) {
        const top = window.innerHeight - offset - size;
        const collision = controls.find((r) => r.bottom > top - 12 && r.top < top + size + 12);
        if (!collision) break;
        offset = window.innerHeight - collision.top + 12;
      }
      setBottom(offset);
      setDialog(carrinhoAberto ? document.querySelector<HTMLElement>("[role='dialog']") : null);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(position);
    };
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "disabled"] });
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    window.addEventListener("scroll", schedule, true);
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
    };
  }, [carrinhoAberto]);

  const icon = (
    <Button asChild size="icon" className="whatsapp-compra akasha-flutuante fixed bottom-4 right-4 z-[60] h-[46px] w-[46px] rounded-full p-0 shadow-lg sm:bottom-6 sm:right-6 sm:h-10 sm:w-10" style={bottom === undefined ? undefined : { bottom }}>
      <a href={linkAjudaCredito()} target="_blank" rel="noopener noreferrer" aria-label="Falar no WhatsApp">
        <svg viewBox="0 0 32 32" className="!h-7 !w-7" fill="currentColor" aria-hidden="true">
          <path d="M16 3a13 13 0 0 0-11.3 19.4L3 29l6.8-1.8A13 13 0 1 0 16 3Zm0 23.7a10.6 10.6 0 0 1-5.4-1.5l-.4-.2-4 1.1 1.1-3.9-.3-.4A10.7 10.7 0 1 1 16 26.7Zm5.9-8c-.3-.1-1.9-.9-2.2-1-.3-.1-.5-.1-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-2.6-1.6 9.8 9.8 0 0 1-1.8-2.3c-.2-.3 0-.5.1-.6l.5-.6.3-.5c.1-.2.1-.4 0-.6l-1-2.4c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.5s1.1 2.9 1.3 3.1c.1.2 2.2 3.4 5.3 4.8l1.8.7c.8.2 1.5.2 2.1.1.6-.1 1.9-.8 2.1-1.5.3-.8.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4Z" />
        </svg>
      </a>
    </Button>
  );
  return dialog ? createPortal(icon, dialog) : icon;
}