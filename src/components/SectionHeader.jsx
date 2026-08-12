function SectionHeader({ eyebrow, title, description, align = 'left' }) {
  const alignment = align === 'center' ? 'mx-auto text-center' : '';

  return (
    <div className={`max-w-3xl ${alignment}`}>
      {eyebrow ? (
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-loop">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="text-4xl leading-tight text-ink sm:text-5xl">{title}</h2>
      {description ? (
        <p className="mt-4 max-w-2xl text-base font-medium leading-7 text-muted sm:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  );
}

export default SectionHeader;
