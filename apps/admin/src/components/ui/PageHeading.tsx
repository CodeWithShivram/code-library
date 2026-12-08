export function PageHeading({ title, description }: { title: string; description: string }) {
  return (
    <header className="mb-7">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted">{description}</p>
    </header>
  );
}
