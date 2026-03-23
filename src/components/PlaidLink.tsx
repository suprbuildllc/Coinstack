import React, { useState, useEffect, useCallback } from 'react';
import { usePlaidLink } from 'react-plaid-link';

interface PlaidLinkProps {
  onSuccess: (publicToken: string, metadata: any) => void;
}

export const PlaidLink: React.FC<PlaidLinkProps> = ({ onSuccess }) => {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const createLinkToken = async () => {
      const response = await fetch('/api/create_link_token', { method: 'POST' });
      const data = await response.json();
      setToken(data.link_token);
    };
    createLinkToken();
  }, []);

  const handleOnSuccess = useCallback(
    (public_token: string, metadata: any) => {
      onSuccess(public_token, metadata);
    },
    [onSuccess]
  );

  const config: Parameters<typeof usePlaidLink>[0] = {
    token,
    onSuccess: handleOnSuccess,
  };

  const { open, ready } = usePlaidLink(config);

  return (
    <button
      onClick={() => open()}
      disabled={!ready}
      className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50"
    >
      Connect Your Bank
    </button>
  );
};
