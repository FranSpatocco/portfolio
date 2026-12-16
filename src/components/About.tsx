import { useTranslations } from "next-intl";
import { learning, stack } from "@/data/stack";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const paragraphs = ["intro", "industry", "ai", "looking"] as const;
// Formación va última y a lo ancho: es el dato más largo
const steps = [0, 1, 2, 3] as const;
const facts = ["status", "mode", "location", "interests", "education"] as const;

export default function About() {
  const t = useTranslations("about");

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="mx-auto max-w-[75rem] px-4 pt-24 md:px-6 md:pt-32"
    >
      <Reveal>
        <SectionHeading id="about-title" label={t("label")} title={t("title")} />
      </Reveal>

      <Reveal className="mt-8 grid grid-cols-1 gap-4 md:mt-10 md:gap-6 lg:grid-cols-12">
        <div className="card flex flex-col gap-4.5 p-6 text-base leading-[1.7] text-muted md:p-9 md:text-lg lg:col-span-7">
          {paragraphs.map((key) => (
            <p key={key}>{t(`paragraphs.${key}`)}</p>
          ))}
        </div>

        <div className="flex flex-col gap-4 md:gap-6 lg:col-span-5">
          <dl className="card grid gap-2.5 p-2.5 sm:grid-cols-2 md:p-3">
            {facts.map((key) => (
              <div
                key={key}
                className="flex flex-col gap-2 rounded-[1.125rem] border border-line bg-inset p-4 sm:last:col-span-2"
              >
                <dt className="label text-[0.6875rem]">{t(`facts.${key}Label`)}</dt>
                <dd className="text-[0.9375rem] leading-normal">{t(`facts.${key}`)}</dd>
              </div>
            ))}
          </dl>
          <div className="card flex-1 p-6 md:p-7">
            <h3 className="font-semibold">{t("stackTitle")}</h3>
            <ul className="mt-4 flex flex-wrap gap-2 text-sm">
              {stack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-full border border-border-strong bg-raised px-3 py-1.5"
                >
                  {tech}
                </li>
              ))}
            </ul>
            <h3 className="mt-6 font-semibold">{t("learningTitle")}</h3>
            <ul className="mt-4 flex flex-wrap gap-2 text-sm">
              {learning.map((tech) => (
                <li
                  key={tech}
                  className="rounded-full border border-dashed border-border-strong px-3 py-1.5 text-muted"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>

      <Reveal className="mt-4 md:mt-6">
        <div id="how-i-work" className="card scroll-mt-24 p-6 md:p-9">
          <p className="label">{t("howIWork.label")}</p>
          <h3 className="mt-3 text-xl font-semibold tracking-[-0.02em] md:text-2xl">{t("howIWork.title")}</h3>
          <ol className="mt-6 grid gap-3 md:grid-cols-2 md:gap-4">
            {steps.map((n) => (
              <li
                key={n}
                className="flex gap-4 rounded-[1.125rem] border border-line bg-inset p-4 text-[0.9375rem] leading-normal text-muted"
              >
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border-strong bg-raised font-mono text-xs text-fg"
                >
                  {n + 1}
                </span>
                <span>{t(`howIWork.steps.${n}`)}</span>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>
    </section>
  );
}
