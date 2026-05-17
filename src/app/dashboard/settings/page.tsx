"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Key, Plus, Trash2, Copy, Eye, EyeOff } from "lucide-react";

type ApiKey = {
  id: string;
  key_prefix: string;
  name: string;
  last_used_at: string | null;
  created_at: string;
};

function SettingsContent() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") || "general";
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [newKeyName, setNewKeyName] = useState("");
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (tab === "api-keys") fetchKeys();
    else setLoading(false);
  }, [tab]);

  async function fetchKeys() {
    setLoading(true);
    const res = await fetch("/api/user/api-keys");
    if (res.ok) {
      const data = await res.json();
      setKeys(data.keys ?? []);
    }
    setLoading(false);
  }

  async function createKey() {
    if (!newKeyName.trim()) return;
    setCreating(true);
    const res = await fetch("/api/user/api-keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newKeyName }),
    });
    const data = await res.json();
    if (data.key) {
      setCreatedKey(data.key);
      setNewKeyName("");
      fetchKeys();
    }
    setCreating(false);
  }

  async function deleteKey(keyId: string) {
    await fetch("/api/user/api-keys", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: keyId }),
    });
    setKeys(keys.filter((k) => k.id !== keyId));
  }

  const copyKey = () => {
    if (createdKey) {
      navigator.clipboard.writeText(createdKey);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your account and API keys</p>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 border-b">
        {[
          { key: "general", label: "General" },
          { key: "api-keys", label: "API Keys" },
        ].map((t) => (
          <a
            key={t.key}
            href={`/dashboard/settings${t.key === "general" ? "" : `?tab=${t.key}`}`}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </a>
        ))}
      </div>

      {tab === "general" && (
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
            <CardDescription>Your account settings are managed through Auth0.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              More settings coming soon: notification preferences, default analysis model, theme customization.
            </p>
          </CardContent>
        </Card>
      )}

      {tab === "api-keys" && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>API Keys</CardTitle>
              <CardDescription>
                Generate API keys for the Chrome extension. Keys are shown only once — save them securely.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Create new key */}
              <div className="flex gap-2">
                <Input
                  placeholder="Key name (e.g., Chrome Extension)"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                />
                <Button onClick={createKey} disabled={creating || !newKeyName.trim()}>
                  <Plus className="h-4 w-4 mr-1" />
                  {creating ? "Creating..." : "Create"}
                </Button>
              </div>

              {/* Show newly created key */}
              {createdKey && (
                <div className="rounded-lg border border-green-500/50 bg-green-500/10 p-4 space-y-2">
                  <p className="text-sm font-medium text-green-700 dark:text-green-400">
                    API key created! Copy it now — it won&apos;t be shown again.
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 rounded bg-muted px-3 py-2 text-sm font-mono">
                      {showKey ? createdKey : `${createdKey.slice(0, 11)}${"•".repeat(32)}`}
                    </code>
                    <Button variant="outline" size="sm" onClick={() => setShowKey(!showKey)}>
                      {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button variant="outline" size="sm" onClick={copyKey}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Existing keys */}
              {loading ? (
                <p className="text-sm text-muted-foreground">Loading keys...</p>
              ) : keys.length === 0 ? (
                <div className="text-center py-8">
                  <Key className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">No API keys yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {keys.map((key) => (
                    <div
                      key={key.id}
                      className="flex items-center justify-between rounded-lg border p-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Key className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium text-sm">{key.name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <code>{key.key_prefix}...•••••</code>
                          <span>Created {new Date(key.created_at).toLocaleDateString()}</span>
                          {key.last_used_at && (
                            <Badge variant="outline" className="text-xs">
                              Last used {new Date(key.last_used_at).toLocaleDateString()}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteKey(key.id)}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export default function SettingsPage() {
  // `useSearchParams()` requires a Suspense boundary to satisfy Next.js
  // static-generation (CSR bailout) during `next build`.
  return (
    <Suspense fallback={null}>
      <SettingsContent />
    </Suspense>
  );
}
