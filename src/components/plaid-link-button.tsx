"use client";

import { useState, useCallback, useEffect } from "react";
import { usePlaidLink } from "react-plaid-link";
import { Button } from "@/components/ui/button";

interface PlaidLinkButtonProps {
  onSuccess?: () => void;
}

function PlaidLinkOpener({
  linkToken,
  onSuccess,
  onExit,
}: {
  linkToken: string;
  onSuccess: () => void;
  onExit: () => void;
}) {
  const { open, ready } = usePlaidLink({
    token: linkToken,
    onSuccess: async (publicToken) => {
      try {
        const res = await fetch("/api/plaid/exchange-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ public_token: publicToken }),
        });
        if (res.ok) {
          onSuccess();
        } else {
          alert("Failed to link account. Check server logs.");
        }
      } catch {
        alert("Failed to link account. Check server logs.");
      }
    },
    onExit: () => {
      onExit();
    },
  });

  useEffect(() => {
    if (ready) {
      open();
    }
  }, [ready, open]);

  return null;
}

export function PlaidLinkButton({ onSuccess }: PlaidLinkButtonProps) {
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleClick = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/plaid/create-link-token", {
        method: "POST",
      });
      const data = await res.json();

      if (!data.link_token) {
        alert(
          "Failed to create link token.\n\nMake sure PLAID_CLIENT_ID and PLAID_SECRET are set in your .env file."
        );
        setLoading(false);
        return;
      }

      setLinkToken(data.link_token);
    } catch {
      alert("Failed to connect to Plaid. Is the server running?");
      setLoading(false);
    }
  }, []);

  const handleSuccess = useCallback(() => {
    setLinkToken(null);
    setLoading(false);
    onSuccess?.();
  }, [onSuccess]);

  const handleExit = useCallback(() => {
    setLinkToken(null);
    setLoading(false);
  }, []);

  return (
    <>
      <Button onClick={handleClick} disabled={loading}>
        {loading ? "Connecting..." : "Connect Bank Account"}
      </Button>
      {linkToken && (
        <PlaidLinkOpener
          linkToken={linkToken}
          onSuccess={handleSuccess}
          onExit={handleExit}
        />
      )}
    </>
  );
}
