function SearchBar({ value, onChange }) {
  return (
    <div className="w-full">
      <label htmlFor="business-search" className="mb-2 block text-sm font-medium text-charcoal">
        Search businesses
      </label>
      <input
        id="business-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search by business name or description"
        className="input-base"
      />
    </div>
  );
}

export default SearchBar;
