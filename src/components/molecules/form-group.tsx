/** A form section's quiet, uppercase heading above its fields. */
export function FormGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-label-sm uppercase tracking-wider text-muted">
        {label}
      </h2>
      {children}
    </section>
  );
}
