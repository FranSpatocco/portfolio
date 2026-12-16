"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { site } from "@/config/site";
import { Check, Mail } from "./icons";

type Status = "idle" | "copied" | "error";

// Botón "Copiar email". La dirección se arma recién al hacer clic: no está
// escrita en el HTML ni hay un mailto:, así los bots que rastrean el sitio no
// la levantan. Las vías principales de contacto son el formulario y LinkedIn.
export default function CopyEmail() {
  const t = useTranslations("contact");
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    const address = `${site.emailUser}@${site.emailDomain}`;
    try {
      await navigator.clipboard.writeText(address);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2500);
  };

  const Icon = status === "copied" ? Check : Mail;
  const text =
    status === "copied" ? t("copied") : status === "error" ? t("copyError") : t("copyEmail");

  return (
    <button
      type="button"
      onClick={copy}
      className="group flex min-h-18 w-full items-center gap-4 rounded-[1.125rem] border border-line bg-inset p-3 pr-4 text-left transition-colors hover:border-border-strong"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-full border border-border-strong bg-raised">
        <Icon className="size-5" strokeWidth={1.6} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="label text-[0.6875rem]">{t("channels.email")}</span>
        <span className="truncate font-medium">{text}</span>
      </span>
      {/* Anuncia el resultado a lectores de pantalla sin mover el foco */}
      <span role="status" className="sr-only">
        {status === "idle" ? "" : text}
      </span>
    </button>
  );
}
