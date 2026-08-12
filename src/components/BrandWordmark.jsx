import { Link } from 'react-router-dom';

function BrandWordmark({ className = '', to = '/' }) {
  return (
    <Link
      to={to}
      className={`inline-flex items-center text-[2rem] font-semibold tracking-normal text-ink ${className}`}
      aria-label="Localis home"
    >
      <span>L</span>
      <span className="wordmark-loop mx-[0.04em]" aria-hidden="true" />
      <span>calis</span>
    </Link>
  );
}

export default BrandWordmark;
