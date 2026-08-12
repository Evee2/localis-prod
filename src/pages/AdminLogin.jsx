import { Link } from 'react-router-dom';

function AdminLogin() {
  return (
    <section className="section-space">
      <div className="shell">
        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="card-surface bg-charcoal p-8 text-paper sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone">
              Admin Access
            </p>
            <h1 className="mt-4 text-4xl leading-tight">Sign in to manage Localis</h1>
            <p className="mt-5 text-base leading-7 text-stone">
              This frontend shell includes the entry point for the future admin
              workflow. Authentication will later connect to AWS Cognito.
            </p>
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-sm leading-7 text-stone">
                Planned stack: Cognito for authentication, API Gateway and Lambda
                for admin actions, DynamoDB for listings, and S3 for media.
              </p>
            </div>
          </div>

          <form className="card-surface p-8 sm:p-10">
            <h2 className="text-3xl text-charcoal">Welcome back</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Use the admin portal to review listings, update featured businesses,
              and prepare for future AWS-backed publishing flows.
            </p>

            <div className="mt-8 space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-charcoal">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  className="input-base"
                  placeholder="admin@localis.com"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-charcoal"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  className="input-base"
                  placeholder="Enter your password"
                />
              </div>
            </div>

            <button type="submit" className="button-primary mt-8 w-full">
              Sign in
            </button>

            <Link to="/admin/dashboard" className="mt-4 inline-flex text-sm text-muted">
              Preview dashboard layout
            </Link>
          </form>
        </div>
      </div>
    </section>
  );
}

export default AdminLogin;
