function EmptyState({ title, description, action }) {
  return (
    <div className="card-surface flex flex-col items-center px-6 py-14 text-center">
      <div className="rounded-full bg-sand px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-charcoal">
        Localis
      </div>
      <h2 className="mt-6 text-3xl text-charcoal">{title}</h2>
      <p className="mt-4 max-w-lg text-base leading-7 text-muted">{description}</p>
      {action ? <div className="mt-8">{action}</div> : null}
    </div>
  );
}

export default EmptyState;
