import { Link } from 'react-router';

import { routePaths } from '@/modules/podcasts';

import { StatusMessage } from '../layout/status-message';

export function NotFound() {
  return (
    <StatusMessage title="Page not found">
      <p>The page you are looking for does not exist.</p>
      <Link to={routePaths.home}>Back to the podcast list</Link>
    </StatusMessage>
  );
}
