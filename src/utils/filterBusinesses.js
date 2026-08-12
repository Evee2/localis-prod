export function filterBusinesses(items, filters) {
  const { searchTerm, category, city } = filters;

  return items.filter((business) => {
    const matchesSearch =
      business.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      business.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = category === 'All Categories' || business.category === category;
    const matchesCity = city === 'All Cities' || business.city === city;

    return matchesSearch && matchesCategory && matchesCity;
  });
}
