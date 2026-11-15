import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container narrow center">
      <p className="eyebrow">404</p>
      <h1>We could not find that page</h1>
      <p className="muted">The link may be old, or the product may have been removed.</p>
      <Link to="/" className="btn btn-primary">
        Back to home
      </Link>
    </div>
  );
}
