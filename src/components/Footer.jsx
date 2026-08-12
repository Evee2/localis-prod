import { Link } from 'react-router-dom';
import { categories } from '../data/businesses';
import BrandWordmark from './BrandWordmark';

function Footer() {
  return (
    <footer className="border-t border-line bg-paper/80">
      <div className="shell py-12">
        <div className="grid gap-10 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <BrandWordmark className="text-[1.8rem]" />
            <p className="mt-4 max-w-xs text-sm font-medium leading-6 text-muted">
              A premium local directory built to spotlight trusted businesses
              across Peoria, Arizona.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-ink">
              Quick Links
            </h3>
            <div className="mt-4 flex flex-col gap-3 text-sm font-medium text-muted">
              <Link to="/">Home</Link>
              <Link to="/businesses">Browse Listings</Link>
              <Link to="/admin/login">Admin Login</Link>
              <Link to="/admin/business/new">Submit a Listing</Link>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-ink">
              Categories
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm font-medium text-muted">
              {categories.slice(0, 8).map((category) => (
                <span key={category}>{category}</span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-ink">
              Coverage
            </h3>
            <p className="mt-4 text-sm font-medium leading-6 text-muted">
              Serving Peoria and nearby neighborhoods with a cleaner way to
              discover local services.
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-line pt-6 text-sm font-medium text-muted">
          Copyright {new Date().getFullYear()} Localis. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
