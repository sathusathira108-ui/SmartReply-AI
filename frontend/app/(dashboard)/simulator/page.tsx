'use client';

import React from 'react';
import { Header } from '../../../components/Header';
import { SimulatorWidget } from '../../../components/SimulatorWidget';

export default function SimulatorPage() {
  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Header
        title="Development WhatsApp Message Simulator"
        description="Test end-to-end customer messages, intent detection, language processing, and anti-hallucination without live Meta tokens"
      />

      <div className="p-6 max-w-4xl mx-auto w-full">
        <SimulatorWidget />
      </div>
    </div>
  );
}
