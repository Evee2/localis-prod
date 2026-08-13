import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { categories } from '../data/categories';
import { createBusiness, getBusinessById, updateBusiness } from '../services/api';
import EmptyState from '../components/EmptyState';

const emptyBusiness = {
  name: '',
  category: 'Real Estate',
  city: '',
  address: '',
  description: '',
  services: '',
  phone: '',
  email: '',
  socialLink: '',
  imageUrl: '',
  featured: false,
};

function BusinessForm({ mode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const formRef = useRef(null);
  const [business, setBusiness] = useState(mode === 'edit' ? null : emptyBusiness);
  const [isLoading, setIsLoading] = useState(mode === 'edit');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadBusiness() {
      if (mode !== 'edit') {
        setBusiness(emptyBusiness);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError('');
        const businessData = await getBusinessById(id);

        if (isMounted) {
          setBusiness(businessData);
        }
      } catch (loadError) {
        if (isMounted) {
          setError('This listing could not be loaded for editing right now.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadBusiness();

    return () => {
      isMounted = false;
    };
  }, [id, mode]);

  async function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const payload = {
      name: formData.get('name'),
      category: formData.get('category'),
      city: formData.get('city'),
      address: formData.get('address'),
      description: formData.get('description'),
      services: formData.get('services'),
      phone: formData.get('phone'),
      email: formData.get('email'),
      socialLink: formData.get('socialLink'),
      imageUrl: formData.get('imageUrl'),
      featured: formData.get('featured') === 'on',
    };

    try {
      setIsSaving(true);
      setError('');
      setSuccessMessage('');

      if (mode === 'edit') {
        await updateBusiness(id, payload);
        navigate('/admin/dashboard');
      } else {
        await createBusiness(payload);
        formRef.current?.reset();
        setSuccessMessage('Business listing submitted successfully.');
      }
    } catch (saveError) {
      setError('This listing could not be saved right now.');
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <section className="section-space">
        <div className="shell">
          <EmptyState
            title="Loading business record"
            description="Fetching the latest listing for the form."
          />
        </div>
      </section>
    );
  }

  if (error && !business) {
    return (
      <section className="section-space">
        <div className="shell">
          <EmptyState title="Unable to load business record" description={error} />
        </div>
      </section>
    );
  }

  if (!business) {
    return (
      <section className="section-space">
        <div className="shell">
          <EmptyState
            title="Business record unavailable"
            description="This listing could not be loaded for editing. Return to the dashboard and choose another entry."
          />
        </div>
      </section>
    );
  }

  const formTitle =
    mode === 'edit' ? `Edit ${business.name}` : 'Create a new business listing';
  const formDescription =
    mode === 'edit'
      ? 'Refine listing details, update service information, and adjust featured placement.'
      : 'Prepare a polished listing entry with the information Localis will eventually send through the admin workflow.';

  return (
    <section className="section-space">
      <div className="shell">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">
              {mode === 'edit' ? 'Edit Listing' : 'New Listing'}
            </p>
            <h1 className="mt-3 text-4xl text-charcoal sm:text-5xl">{formTitle}</h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted">{formDescription}</p>
          </div>

          {error ? (
            <div className="mb-6">
              <EmptyState title="Unable to save listing" description={error} />
            </div>
          ) : null}

          {successMessage ? (
            <div className="mb-6">
              <EmptyState title="Listing submitted" description={successMessage} />
            </div>
          ) : null}

          <form ref={formRef} className="card-surface p-6 sm:p-8" onSubmit={handleSubmit}>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="md:col-span-2">
                <label
                  htmlFor="business-name"
                  className="mb-2 block text-sm font-medium text-charcoal"
                >
                  Business name
                </label>
                <input
                  id="business-name"
                  name="name"
                  className="input-base"
                  placeholder="Example: Sonoran Haven Realty"
                  defaultValue={business.name}
                />
              </div>

              <div>
                <label htmlFor="category" className="mb-2 block text-sm font-medium text-charcoal">
                  Category
                </label>
                <select
                  id="category"
                  name="category"
                  className="input-base"
                  defaultValue={business.category}
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="city" className="mb-2 block text-sm font-medium text-charcoal">
                  City
                </label>
                <input
                  id="city"
                  name="city"
                  className="input-base"
                  placeholder="e.g. Peoria, Glendale, Phoenix"
                  defaultValue={business.city}
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="address" className="mb-2 block text-sm font-medium text-charcoal">
                  Address
                </label>
                <input
                  id="address"
                  name="address"
                  className="input-base"
                  placeholder="8420 W Cactus Road, Peoria, AZ 85381"
                  defaultValue={business.address}
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-medium text-charcoal"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows="5"
                  className="input-base"
                  placeholder="Describe the business, quality of service, and what makes it useful to Peoria residents."
                  defaultValue={business.description}
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="services"
                  className="mb-2 block text-sm font-medium text-charcoal"
                >
                  Services
                </label>
                <input
                  id="services"
                  name="services"
                  className="input-base"
                  placeholder="Separate services with commas"
                  defaultValue={Array.isArray(business.services) ? business.services.join(', ') : ''}
                />
              </div>

              <div>
                <label htmlFor="phone" className="mb-2 block text-sm font-medium text-charcoal">
                  Phone
                </label>
                <input
                  id="phone"
                  name="phone"
                  className="input-base"
                  placeholder="(623) 555-0100"
                  defaultValue={business.phone}
                />
              </div>

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-charcoal">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className="input-base"
                  placeholder="hello@business.com"
                  defaultValue={business.email}
                />
              </div>

              <div>
                <label
                  htmlFor="social-link"
                  className="mb-2 block text-sm font-medium text-charcoal"
                >
                  Social link
                </label>
                <input
                  id="social-link"
                  name="socialLink"
                  className="input-base"
                  placeholder="https://www.business.com"
                  defaultValue={business.socialLink}
                />
              </div>

              <div>
                <label
                  htmlFor="image-url"
                  className="mb-2 block text-sm font-medium text-charcoal"
                >
                  Image URL
                </label>
                <input
                  id="image-url"
                  name="imageUrl"
                  className="input-base"
                  placeholder="https://example.com/business-photo.jpg"
                  defaultValue={business.imageUrl}
                />
                <p className="mt-2 text-xs leading-5 text-muted">
                  Image upload will later connect to AWS S3 for managed storage.
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="inline-flex items-center gap-3 rounded-xl border border-line bg-white/70 px-4 py-3 text-sm text-charcoal">
                  <input
                    type="checkbox"
                    name="featured"
                    className="h-4 w-4 rounded border-line text-charcoal focus:ring-charcoal"
                    defaultChecked={business.featured}
                  />
                  Mark as featured listing
                </label>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button type="submit" className="button-primary" disabled={isSaving}>
                {isSaving ? 'Saving...' : mode === 'edit' ? 'Save changes' : 'Create listing'}
              </button>
              <button
                type="button"
                className="button-secondary"
                onClick={() => navigate('/admin/dashboard')}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export default BusinessForm;
