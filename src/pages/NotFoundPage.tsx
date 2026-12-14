import { Link } from 'react-router-dom';
import { EmptyState } from '../components/States/States';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <div className="container" style={{ paddingTop: 'var(--space-7)' }}>
      <EmptyState title="Page not found">
        <Link to="/">Back to the marketplace</Link>
      </EmptyState>
    </div>
  );
}
