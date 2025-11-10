'use client';

import { useState, useRef, useEffect } from 'react';

interface Attachment {
  filename: string;
  size: number;
  related: boolean;
  contentDisposition: string;
  checksum: string;
  contentId: string;
  contentType: string;
  downloadUrl: string;
  cid: string;
}

interface Email {
  id: string;
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
  timestamp: number;
  cc?: string;
  date?: number;
  attachments?: Attachment[];
  // other fields as needed
}

export default function Home() {
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);

  const fetchEmails = async () => {
    setLoading(true);
    setError('');
  try {
      const params = new URLSearchParams({
        apikey: '19b2ffd4-f6a1-442d-9959-d7a13cedb162',
        namespace: 'lk8c4',
        limit: limit.toString(),
        offset: offset.toString(),
        pretty: 'true'
      });
      const url = `https://api.testmail.app/api/json?${params}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.result === 'success') {
        setEmails(data.emails);
        if (data.emails.length > 0) {
          setSelectedEmail(data.emails[0]);
        } else {
          setSelectedEmail(null);
        }
      } else {
        setError(data.message || 'Failed to fetch emails');
      }
    } catch {
      setError('Error fetching emails');
    }
    setLoading(false);
  };

  // Renders arbitrary email HTML inside a sandboxed iframe and injects
  // a small stylesheet to make text readable (dark on light background).
  function EmailIframe({ html }: { html: string }) {
    const ref = useRef<HTMLIFrameElement | null>(null);

    useEffect(() => {
      const iframe = ref.current;
      if (!iframe) return;

      try {
        const doc = iframe.contentDocument || iframe.contentWindow?.document;
        if (!doc) return;
        // Build a small style to force readable colors and sensible defaults.
        const injected = `
          <style>
            :root { color-scheme: light; }
            html,body{background:#ffffff;color:#111827;font-family:system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial;}
            body{padding:16px;}
            a{color:#2563eb}
            img{max-width:100%;height:auto}
            pre{white-space:pre-wrap;color:#111827}
            /* ensure any high-contrast backgrounds from the email don't hide text */
            *{background:transparent !important;color:inherit !important}
          </style>
        `;

        doc.open();
        doc.write(`<!doctype html><html><head>${injected}</head><body>${html}</body></html>`);
        doc.close();
      } catch (e) {
        // If writing fails, do nothing — fall back to raw HTML render in parent.
        console.error('Failed to write email iframe', e);
      }
    }, [html]);

    return (
      <iframe
        ref={ref}
        title="email-preview"
        sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
        className="w-full min-h-[400px] border-0"
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-gray-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent mb-2">
            Email Viewer
          </h1>
          <p className="text-slate-400 text-lg">Namespace: <span className="text-cyan-300 font-medium">lk8c4</span></p>
        </div>
  <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-xl mb-8 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">📊 Limit</label>
                <input
                  type="number"
                  aria-label="Limit"
                  value={limit}
                  onChange={(e) => setLimit(Number(e.target.value))}
                  className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all backdrop-blur-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">🔄 Offset</label>
                <input
                  type="number"
                  aria-label="Offset"
                  value={offset}
                  onChange={(e) => setOffset(Number(e.target.value))}
                  className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all backdrop-blur-sm"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex gap-3">
                <button
                  onClick={fetchEmails}
                  disabled={loading}
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-600 hover:to-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 shadow-lg"
                >
                  {loading ? '⏳ Fetching...' : '📧 Fetch Emails'}
                </button>
                <button
                  onClick={() => { setEmails([]); setSelectedEmail(null); }}
                  className="bg-white/10 backdrop-blur-sm border border-white/20 text-white px-4 py-3 rounded-lg hover:bg-white/20 transition-all transform hover:scale-105"
                  title="Clear list"
                >
                  🗑️
                </button>
              </div>
            </div>
          </div>

          {error && <p className="text-red-400 mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">{error}</p>}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mt-8">
          {/* Email List Sidebar */}
          <div className="lg:col-span-1">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              📬 <span>Emails</span>
              {emails.length > 0 && <span className="text-sm bg-cyan-500/20 text-cyan-300 px-2 py-1 rounded-full">{emails.length}</span>}
            </h2>
            <div className="space-y-3 max-h-[600px] overflow-y-auto bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-xl">
              {emails.map((email) => (
                <div
                  key={email.id}
                  onClick={() => setSelectedEmail(email)}
                  className={`p-4 border rounded-xl cursor-pointer transition-all transform hover:scale-[1.02] hover:shadow-lg ${
                    selectedEmail?.id === email.id 
                      ? 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border-cyan-400/50 shadow-lg' 
                      : 'bg-white/5 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <h3 className="font-semibold truncate text-sm text-white mb-1">{email.subject}</h3>
                  <p className="text-xs text-slate-300 truncate mb-1">📧 {email.from}</p>
                  <p className="text-xs text-slate-400">🕒 {new Date(email.timestamp).toLocaleDateString()}</p>
                </div>
              ))}
              {emails.length === 0 && (
                <div className="text-center py-8 text-slate-400">
                  <div className="text-4xl mb-2">📭</div>
                  <p>No emails yet</p>
                  <p className="text-xs mt-1">Click &quot;Fetch Emails&quot; to load</p>
                </div>
              )}
            </div>
          </div>
          {/* Email Details */}
          <div className="lg:col-span-3">
            {selectedEmail ? (
              <div className="p-6 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl">
                <div className="mb-6">
                  <h2 className="text-3xl font-bold text-white mb-3">{selectedEmail.subject}</h2>
                  <div className="flex flex-wrap gap-4 text-sm">
                    <p className="text-slate-300 flex items-center gap-1">
                      👤 <span className="text-white">{selectedEmail.from}</span>
                    </p>
                    <p className="text-slate-300 flex items-center gap-1">
                      🕒 <span className="text-white">{new Date(selectedEmail.timestamp).toLocaleString()}</span>
                    </p>
                  </div>
                </div>
                
                <div className="border-t border-white/10 pt-6">
                  {selectedEmail.html ? (
                    <div className="bg-white rounded-lg p-4 shadow-inner">
                      <EmailIframe html={selectedEmail.html} />
                    </div>
                  ) : (
                    <pre className="whitespace-pre-wrap text-slate-200 bg-slate-800/50 p-4 rounded-lg border border-white/10">{selectedEmail.text}</pre>
                  )}
                </div>
                
                {selectedEmail.attachments && selectedEmail.attachments.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-lg font-medium mb-3 text-white flex items-center gap-2">
                      📎 Attachments ({selectedEmail.attachments.length})
                    </h3>
                    <div className="grid gap-2">
                      {selectedEmail.attachments.map((att, idx) => (
                        <a
                          key={idx}
                          href={att.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all group"
                        >
                          <span className="text-2xl">📄</span>
                          <div className="flex-1">
                            <p className="text-white group-hover:text-cyan-300 transition-colors">{att.filename}</p>
                            <p className="text-xs text-slate-400">{(att.size / 1024).toFixed(1)} KB</p>
                          </div>
                          <span className="text-slate-400 group-hover:text-white transition-colors">↗️</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-12 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-center">
                <div className="text-6xl mb-4">📧</div>
                <p className="text-slate-300 text-lg">Select an email from the list to view its details</p>
                <p className="text-slate-500 text-sm mt-2">Choose any email from the sidebar to get started</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
