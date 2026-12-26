import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck, Layers, ArrowRight } from 'lucide-react';

export const AboutPage = () => (
  <div className="container-page py-12 sm:py-16">
    <div className="max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-wider text-accent">About ShopMind AI</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        Thoughtful e-commerce where AI actually helps you decide faster.
      </h1>
      <p className="mt-4 text-base leading-relaxed text-ink-muted">
        Most online stores bury shoppers under thousands of repetitive listings and noisy popups — or slap on a decorative chatbot that invents products. ShopMind AI takes a grounded approach: natural-language discovery, honest review summaries, and side-by-side comparisons wired directly into real MongoDB inventory.
      </p>
    </div>

    <div className="mt-12 grid gap-6 md:grid-cols-3">
      {[
        {
          icon: Sparkles,
          title: 'Practical AI, zero gimmicks',
          desc: 'Ask for products by budget, color, or use case. Every recommendation links to real catalog records with live pricing and stock.',
        },
        {
          icon: ShieldCheck,
          title: 'Transparent decisions',
          desc: 'Product summaries and sentiment insights highlight both strengths and honest trade-offs from verified customer reviews.',
        },
        {
          icon: Layers,
          title: 'Full-stack MERN architecture',
          desc: 'Built cleanly with React, Tailwind CSS, Express.js, JWT authentication, role-based admin workflows, and modular AI adapters.',
        },
      ].map((item) => {
        const Icon = item.icon;
        return (
          <div key={item.title} className="rounded-2xl border border-line bg-surface/50 p-6">
            <Icon size={20} className="text-accent" />
            <h2 className="mt-4 text-base font-semibold text-ink">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.desc}</p>
          </div>
        );
      })}
    </div>

    <div className="mt-12 flex flex-wrap gap-3">
      <Link to="/products" className="btn-primary">
        Explore Catalog
        <ArrowRight size={15} />
      </Link>
      <Link to="/ai-assistant" className="btn-secondary">
        Try the AI Assistant
      </Link>
    </div>
  </div>
);

export default AboutPage;
