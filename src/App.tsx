import React, { useEffect, useState } from 'react';
import { weddingConfig } from './config/weddingConfig';
import { InvitationPage } from './pages/InvitationPage';
import { AdminExportStudio } from './components/admin/AdminExportStudio';

function getCurrentPath(): string {
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

export const App: React.FC = () => {
  const [path, setPath] = useState<string>(getCurrentPath);

  useEffect(() => {
    const handlePopState = () => setPath(getCurrentPath());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (nextPath: string) => {
    if (getCurrentPath() === nextPath) return;
    window.history.pushState({}, '', nextPath);
    setPath(nextPath);
  };

  if (path === '/admin') {
    return (
      <AdminExportStudio
        config={weddingConfig}
        onNavigateHome={() => navigate('/')}
      />
    );
  }

  return <InvitationPage />;
};

export default App;
