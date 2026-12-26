import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { FloatingAIAssistant } from '../components/AIChat';
import { CompareBar } from '../components/CompareBar';

export const MainLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CompareBar />
      <FloatingAIAssistant />
    </div>
  );
};

export default MainLayout;
