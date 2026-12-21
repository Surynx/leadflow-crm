import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { api } from '@/services/api';

function App() {
  const [status, setStatus] = useState(null);

  const checkApi = async () => {
    try {
      const { data } = await api.get('/health');
      setStatus(data.success ? 'API connected' : 'Unexpected response');
    } catch {
      setStatus('API unreachable');
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">LeadFlow CRM</h1>
        <p className="text-sm text-muted-foreground">Smart Lead Management, Simplified.</p>
      </div>
      <Button onClick={checkApi}>Check API Status</Button>
      {status && <p className="text-sm text-muted-foreground">{status}</p>}
    </main>
  );
}

export default App;
