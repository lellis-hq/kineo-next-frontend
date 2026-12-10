import { ArrowRightIcon } from "@/components/atoms/icons";

/** The sections of the profile form, in the order they render. */
const SECTIONS = [
  { id: "section-identite", label: "1. Identité & coordonnées" },
  { id: "section-presentation", label: "2. Présentation & pratique" },
  { id: "section-environnement", label: "3. Environnement technique" },
  { id: "section-visibilite", label: "4. Visibilité" },
];

/** The in-page map of the profile form: one jump link per section. */
export function ProfileFormSummary() {
  return (
    <nav aria-label="Sections du formulaire" className="flex flex-col gap-1.5">
      {SECTIONS.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          className="flex items-center justify-between gap-2 rounded-lg bg-surface-2 px-3.5 py-2.5 text-label-sm text-foreground transition-colors hover:text-primary"
        >
          {section.label}
          <ArrowRightIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-muted"
          />
        </a>
      ))}
    </nav>
  );
}
