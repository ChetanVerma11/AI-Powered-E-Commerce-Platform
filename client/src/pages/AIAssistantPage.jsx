import React from 'react';
import { Sparkles, Search, Scale, ShieldCheck } from 'lucide-react';
import { AIChatPanel } from '../components/AIChat';

export const AIAssistantPage = () => {
  return (
    <div className="container-page py-8 sm:py-10">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
              <Sparkles size={14} />
              ShopMind AI Assistant
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Your personal shopping guide
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Ask naturally about products, budgets, comparisons, or daily use cases. Every suggestion links directly to real items in stock.
            </p>
          </div>

          <div className="space-y-3">
            {[
              { icon: Search, title: 'Understands intent & budget', desc: 'Parses category, price limits, color, and use case automatically.' },
              { icon: ShieldCheck, title: 'Zero invented products', desc: 'Every product card, price, and rating comes straight from MongoDB.' },
              { icon: Scale, title: 'Instant comparisons', desc: 'Say "compare these two products" after any recommendation.' },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="flex gap-3 rounded-xl border border-line bg-surface/50 p-4">
                  <Icon size={18} className="mt-0.5 shrink-0 text-accent" />
                  <div>
                    <p className="text-sm font-semibold text-ink">{f.title}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8">
          <AIChatPanel fullPage />
        </div>
      </div>
    </div>
  );
};

export default AIAssistantPage;
