import React, { useEffect, useState } from 'react';
import { checkApiKey, promptForApiKey } from '../services/geminiService';
import { Lock, ExternalLink } from 'lucide-react';

interface ApiKeyGateProps {
  onAccessGranted: () => void;
}

const ApiKeyGate: React.FC<ApiKeyGateProps> = ({ onAccessGranted }) => {
  const [checking, setChecking] = useState(true);

  const verify = async () => {
    try {
      const hasKey = await checkApiKey();
      if (hasKey) {
        onAccessGranted();
      }
    } catch (e) {
      console.error("Error checking API key:", e);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    verify();
  }, []);

  const handleConnect = async () => {
    await promptForApiKey();
    // Re-check immediately after dialog interaction (best effort, though usually requires user action)
    // In a real scenario, we might want to poll or wait for a specific event, but re-calling verify works for the flow.
    setChecking(true);
    setTimeout(verify, 1000); 
  };

  if (checking) {
    return (
      <div className="flex items-center justify-center h-screen bg-neutral-950 text-white">
        <div className="animate-pulse">Checking access...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-neutral-950 text-neutral-200 p-6">
      <div className="max-w-md w-full bg-neutral-900 border border-neutral-800 rounded-2xl p-8 shadow-2xl text-center">
        <div className="w-16 h-16 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <Lock className="w-8 h-8 text-blue-500" />
        </div>
        
        <h1 className="text-2xl font-bold mb-4 text-white">VeoInfinite Studio</h1>
        <p className="text-neutral-400 mb-8">
          To generate high-quality videos with Veo, you must connect a Google Cloud Project with billing enabled.
        </p>

        <button
          onClick={handleConnect}
          className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 mb-4"
        >
          Connect Project
        </button>

        <a 
          href="https://ai.google.dev/gemini-api/docs/billing" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-xs text-neutral-500 hover:text-neutral-300 flex items-center justify-center gap-1 transition-colors"
        >
          Read Billing Documentation <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};

export default ApiKeyGate;