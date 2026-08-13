import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { deleteBusiness, getBusinesses } from '../services/api';
import { logout } from '../utils/auth';
import EmptyState from '../components/EmptyState';

function Dashboard() {
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const stats = useMemo(() => {
    const categoryCount = new Set(businesses.map((item) => item.category).filter(Boolean)).size;

    return [
      { label: 'Total Businesses', value: businesses.length },
      { label: 'Featured Listings', value: businesses.filter((item) => item.featured).length },
      { label: 'Categories', value: categoryCount },
    ];
  }, [businesses]);

  useEffect(() => {
    let isMounted = true;

    async function loadBusinesses() {
      try {
        setIsLoading(true);
        setError('');
        const businessesData = await getBusinesses();

        if (isMounted) {
          setBusinesses(businessesData);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.message || 'Dashboard listings could not be loaded right now.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadBusinesses();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleDelete(id) {
    if (!window.confirm('Delete this business? This cannot be undone.')) {
      return;
    }

    try {
      setError('');
      const wasDeleted = await deleteBusiness(id);

      if (wasDeleted) {
        setBusinesses((currentBusinesses) =>
          currentBusinesses.filter((business) => business.id !== id),
        );
      }
    } catch (deleteError) {
      setError(deleteError.message || 'This business could not be deleted right now.');
    }
  }

  function handleLogout() {
    logout();
    navigate('/admin/login');
  }

  return (
    <section className="section-space">
      <div className="shell">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">
              Admin Dashboard
            </p>
            <h1 className="mt-3 text-4xl text-charcoal sm:text-5xl">Localis listing control</h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
              A clean management surface for reviewing businesses, maintaining
              featured placements, and running the live CRUD flow.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/admin/business/new" className="button-primary">
              Add New
            </Link>
            <button type="button" onClick={handleLogout} className="button-secondary">
              Sign out
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label} className="card-surface p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-muted">{stat.label}</p>
              <p className="mt-4 text-4xl text-charcoal">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="card-surface mt-10 overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-6 py-5">
            <h2 className="text-2xl text-charcoal">Business Listings</h2>
            <p className="text-sm text-muted">
              {isLoading ? 'Loading listings' : 'Live API actions'}
            </p>
          </div>

          {error ? (
            <div className="p-6">
              <EmptyState title="Unable to load dashboard" description={error} />
            </div>
          ) : isLoading ? (
            <div className="p-6">
              <EmptyState
                title="Loading dashboard"
                description="Fetching the latest business records for admin review."
              />
            </div>
          ) : businesses.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No businesses yet"
                description="Add the first listing to get the directory started."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-line text-left">
                <thead className="bg-sand/45">
                  <tr className="text-xs uppercase tracking-[0.18em] text-muted">
                    <th className="px-6 py-4">Business</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">City</th>
                    <th className="px-6 py-4">Featured</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {businesses.map((business) => (
                    <tr key={business.id} className="bg-paper/70">
                      <td className="px-6 py-5">
                        <div>
                          <p className="font-medium text-charcoal">{business.name}</p>
                          <p className="mt-1 text-sm text-muted">{business.email}</p>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-sm text-muted">{business.category}</td>
                      <td className="px-6 py-5 text-sm text-muted">{business.city}</td>
                      <td className="px-6 py-5 text-sm text-muted">
                        {business.featured ? 'Yes' : 'No'}
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-wrap gap-3">
                          <Link
                            to={`/admin/business/${business.id}/edit`}
                            className="rounded-xl border border-line px-4 py-2 text-sm text-charcoal transition hover:border-charcoal hover:bg-white/60"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(business.id)}
                            className="rounded-xl border border-line px-4 py-2 text-sm text-charcoal transition hover:border-charcoal hover:bg-white/60"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Dashboard;
