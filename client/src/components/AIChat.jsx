import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Send,
  X,
  ShoppingBag,
  ArrowRight,
  RotateCcw,
  Star,
  Maximize2,
} from 'lucide-react';
import api from '../services/api';
import { useStore } from '../context/StoreContext';
import { formatINR, getEffectivePrice, getSessionId, FALLBACK_IMG } from '../utils/format';

const STARTER_PROMPTS = [
  'I need wireless headphones under ₹3000 for gaming.',
  'Show me phones under ₹20,000.',
  'I need a laptop for coding.',
  'Comfortable black shoes for college under 2000',
  'What are the best products under ₹5000?',
];

export const AIChatPanel = ({ fullPage = false, contextProduct = null, onClose }) => {
  const navigate = useNavigate();
  const { addToCart } = useStore();
  const [sessionId, setSessionId] = useState(() => getSessionId());
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [providerInfo, setProviderInfo] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const [{ data: hist }, { data: st }] = await Promise.all([
          api.get(`/ai/chat/${sessionId}`),
          api.get('/ai/status'),
        ]);
        setProviderInfo(st);
        if (hist.messages && hist.messages.length > 0) {
          setMessages(hist.messages);
        }
      } catch {
        // silent fail
      }
    };
    loadHistory();
  }, [sessionId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMessage = async (textToSend) => {
    const msg = String(textToSend ?? input).trim();
    if (!msg || sending) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: msg }]);
    setSending(true);
    try {
      const { data } = await api.post('/ai/chat', {
        message: msg,
        sessionId,
        contextProductId: contextProduct?._id || null,
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          parsedIntent: data.parsedIntent,
          recommendedProducts: data.recommendedProducts || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            err.response?.data?.message ||
            'Sorry, I had trouble reaching the catalog right now. Please try again.',
          recommendedProducts: [],
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleReset = () => {
    const next = `sm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem('shopmind_chat_session', next);
    setSessionId(next);
    setMessages([]);
  };

  const handleAdd = async (productId) => {
    const res = await addToCart(productId, 1);
    if (res?.needsAuth) {
      if (onClose) onClose();
      navigate('/login');
    }
  };

  return (
    <div className={`flex flex-col bg-white ${fullPage ? 'h-[calc(100vh-140px)] min-h-[560px] rounded-2xl border border-line' : 'h-full'}`}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-line px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
            <Sparkles size={16} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink">ShopMind Assistant</h3>
            <p className="text-[11px] text-ink-subtle">
              Grounded in live store catalog
              {providerInfo?.configured ? ` · ${providerInfo.provider}` : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleReset}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-surface hover:text-ink"
            title="Start new chat"
            aria-label="Start new chat"
          >
            <RotateCcw size={15} />
          </button>
          {!fullPage && (
            <Link
              to="/ai-assistant"
              onClick={onClose}
              className="rounded-lg p-1.5 text-ink-muted hover:bg-surface hover:text-ink"
              title="Open full page"
              aria-label="Open full page assistant"
            >
              <Maximize2 size={15} />
            </Link>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-ink-muted hover:bg-surface hover:text-ink"
              aria-label="Close assistant"
            >
              <X size={17} />
            </button>
          )}
        </div>
      </div>

      {/* Active product context pill */}
      {contextProduct && (
        <div className="flex items-center justify-between gap-2 border-b border-line bg-surface/70 px-4 py-2 text-xs">
          <span className="truncate text-ink-muted">
            Viewing: <strong className="text-ink">{contextProduct.name}</strong>
          </span>
          <button
            onClick={() => sendMessage('Is this product worth buying?')}
            className="shrink-0 font-medium text-accent hover:underline"
          >
            Ask if worth buying
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
        {messages.length === 0 && (
          <div className="flex h-full flex-col justify-center py-6">
            <div className="mx-auto max-w-md text-center">
              <p className="text-sm font-medium text-ink">
                Tell me what you're looking for, your budget, or how you'll use it.
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Every recommendation pulls real products, live prices, and verified ratings from our database.
              </p>
              <div className="mt-5 flex flex-col gap-2 text-left">
                {STARTER_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => sendMessage(p)}
                    className="flex items-center justify-between rounded-xl border border-line bg-surface/60 px-3.5 py-2.5 text-xs font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface"
                  >
                    <span>{p}</span>
                    <ArrowRight size={13} className="shrink-0 text-ink-subtle" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                m.role === 'user'
                  ? 'bg-ink text-white'
                  : 'border border-line bg-surface/70 text-ink'
              }`}
            >
              {m.content}
            </div>

            {m.role === 'assistant' && m.parsedIntent?.filters && Object.keys(m.parsedIntent.filters).length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {Object.entries(m.parsedIntent.filters).map(([k, v]) => (
                  <span
                    key={k}
                    className="rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent"
                  >
                    <span className="capitalize">{k.replace(/([A-Z])/g, ' $1')}</span>:{' '}
                    {Array.isArray(v) ? v.join(', ') : k.includes('Price') ? formatINR(v) : String(v)}
                  </span>
                ))}
              </div>
            )}

            {m.role === 'assistant' && m.recommendedProducts?.length > 0 && (
              <div className={`mt-3 grid w-full gap-2.5 ${fullPage ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
                {m.recommendedProducts.map((rec, rIdx) => {
                  const p = rec.product;
                  if (!p || typeof p === 'string') return null;
                  return (
                    <div
                      key={p._id || rIdx}
                      className="flex gap-3 rounded-xl border border-line bg-white p-2.5 transition-colors hover:border-line-strong"
                    >
                      <img
                        src={p.images?.[0] || FALLBACK_IMG}
                        alt={p.name}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMG;
                        }}
                        className="h-20 w-20 shrink-0 rounded-lg bg-surface object-cover"
                      />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <Link
                          to={`/products/${p.slug}`}
                          onClick={onClose}
                          className="line-clamp-1 text-xs font-semibold text-ink hover:text-accent"
                        >
                          {p.name}
                        </Link>
                        <div className="mt-0.5 flex items-center gap-2 text-xs">
                          <span className="price-num font-semibold text-ink">
                            {formatINR(getEffectivePrice(p))}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-ink-muted">
                            <Star size={11} className="fill-[#C88A1E] text-[#C88A1E]" />
                            {Number(p.rating || 0).toFixed(1)}
                          </span>
                        </div>
                        {rec.reason && (
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-accent">
                            {rec.reason}
                          </p>
                        )}
                        <div className="mt-auto flex items-center gap-2 pt-2">
                          <Link
                            to={`/products/${p.slug}`}
                            onClick={onClose}
                            className="rounded-md border border-line px-2 py-1 text-[11px] font-medium text-ink hover:bg-surface"
                          >
                            View
                          </Link>
                          <button
                            onClick={() => handleAdd(p._id)}
                            className="inline-flex items-center gap-1 rounded-md bg-ink px-2 py-1 text-[11px] font-medium text-white hover:bg-[#2a2a27]"
                          >
                            <ShoppingBag size={11} />
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}

        {sending && (
          <div className="flex items-start">
            <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface/70 px-4 py-2.5 text-xs text-ink-muted">
              <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
              Searching catalog and comparing options...
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="border-t border-line bg-white p-3 sm:p-4"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask for products, budget picks, or comparisons..."
            className="input-field flex-1"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="btn-accent h-10 w-10 shrink-0 px-0"
            aria-label="Send message"
          >
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
};

export const FloatingAIAssistant = () => {
  const { aiDrawerOpen, setAiDrawerOpen, aiContextProduct, openAssistant } = useStore();

  return (
    <>
      {!aiDrawerOpen && (
        <button
          onClick={() => openAssistant(null)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-ink bg-ink px-4 py-2.5 text-sm font-medium text-white shadow-pop transition-transform hover:-translate-y-0.5 hover:bg-[#2a2a27]"
          aria-label="Open ShopMind AI assistant"
        >
          <Sparkles size={16} className="text-[#86DFC4]" />
          <span className="hidden sm:inline">Ask AI</span>
        </button>
      )}

      {aiDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/25 backdrop-blur-[1px]" onClick={() => setAiDrawerOpen(false)}>
          <div
            className="flex h-full w-full max-w-[440px] flex-col border-l border-line bg-white shadow-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <AIChatPanel contextProduct={aiContextProduct} onClose={() => setAiDrawerOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
};

export default AIChatPanel;
