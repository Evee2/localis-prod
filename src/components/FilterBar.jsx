function FilterBar({ category, city, categories, cities, onCategoryChange, onCityChange }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <label htmlFor="category-filter" className="mb-2 block text-sm font-medium text-charcoal">
          Category
        </label>
        <select
          id="category-filter"
          value={category}
          onChange={(event) => onCategoryChange(event.target.value)}
          className="input-base"
        >
          <option>All Categories</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="city-filter" className="mb-2 block text-sm font-medium text-charcoal">
          City
        </label>
        <select
          id="city-filter"
          value={city}
          onChange={(event) => onCityChange(event.target.value)}
          className="input-base"
        >
          <option>All Cities</option>
          {cities.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default FilterBar;
