import React from 'react';
import { ArrowLeft, Mail, Shield, Lock, Trash2 } from 'lucide-react';
import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy - SmartReply AI',
  description: 'SmartReply AI Privacy Policy - Learn how we handle your data',
};

export default function PrivacyPolicy() {
  const lastUpdated = 'August 12, 2026';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm">Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        {/* Hero Section */}
        <div className="space-y-3 pb-8 border-b border-slate-800">
          <h1 className="text-4xl font-bold text-white tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-slate-400">SmartReply AI Privacy Policy</p>
          <p className="text-xs text-slate-500">Last updated: {lastUpdated}</p>
        </div>

        {/* Introduction */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Shield className="w-6 h-6 text-emerald-500" />
            Introduction
          </h2>
          <p className="text-slate-300 leading-relaxed">
            SmartReply AI ("we", "us", "our", or "Company") is committed to protecting your privacy.
            This Privacy Policy explains how we collect, use, disclose, and otherwise handle your
            information when you use our AI-powered WhatsApp customer support platform and related services.
          </p>
          <p className="text-slate-300 leading-relaxed">
            Please read this Privacy Policy carefully. By accessing or using SmartReply AI, you acknowledge
            that you have read, understood, and agree to be bound by all the terms of this Privacy Policy.
          </p>
        </section>

        {/* Information We Collect */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Lock className="w-6 h-6 text-indigo-500" />
            Information We Collect
          </h2>
          <p className="text-slate-300 leading-relaxed">
            We may collect and process the following types of personal data:
          </p>
          <div className="space-y-3">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <h3 className="font-semibold text-white mb-2">WhatsApp Messages & Conversations</h3>
              <p className="text-slate-400 text-sm">
                Messages, chat history, and conversation data exchanged through WhatsApp with our customer support system.
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <h3 className="font-semibold text-white mb-2">Personal Identifiers</h3>
              <p className="text-slate-400 text-sm">
                Your WhatsApp phone number, name, and contact information used to identify and communicate with you.
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <h3 className="font-semibold text-white mb-2">Conversation Context</h3>
              <p className="text-slate-400 text-sm">
                Information about your inquiries, orders, support requests, and other customer-related data necessary
                to provide assistance.
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <h3 className="font-semibold text-white mb-2">Usage & Technical Data</h3>
              <p className="text-slate-400 text-sm">
                Information about your interactions with our platform, including timestamps, message metadata, and
                technical details about the devices and networks used.
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <h3 className="font-semibold text-white mb-2">Communication Preferences</h3>
              <p className="text-slate-400 text-sm">
                Your preferences regarding how we communicate with you and whether you opt in or out of certain services.
              </p>
            </div>
          </div>
        </section>

        {/* How We Use Your Information */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-white">How We Use Your Information</h2>
          <p className="text-slate-300 leading-relaxed">
            We collect and use your personal information solely for the following purposes:
          </p>
          <ul className="space-y-3 ml-4">
            <li className="flex gap-3">
              <span className="text-emerald-500 font-bold mt-1">•</span>
              <span className="text-slate-300">
                <strong>Providing Customer Support:</strong> To deliver AI-powered chatbot responses and customer
                support services through WhatsApp.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="text-emerald-500 font-bold mt-1">•</span>
              <span className="text-slate-300">
                <strong>Processing Requests:</strong> To handle and respond to customer inquiries, orders, complaints,
                and support tickets.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="text-emerald-500 font-bold mt-1">•</span>
              <span className="text-slate-300">
                <strong>Improving Services:</strong> To analyze conversation patterns and improve the quality and
                accuracy of our chatbot and support services.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="text-emerald-500 font-bold mt-1">•</span>
              <span className="text-slate-300">
                <strong>Communication:</strong> To send you service updates, responses to your inquiries, and other
                communication related to your use of our platform.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="text-emerald-500 font-bold mt-1">•</span>
              <span className="text-slate-300">
                <strong>Compliance:</strong> To comply with applicable laws, regulations, and legal requests.
              </span>
            </li>
          </ul>
        </section>

        {/* Data Not Sold */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-white">Data Privacy & Sale Policy</h2>
          <div className="bg-emerald-900/20 border border-emerald-500/30 rounded-lg p-6">
            <p className="text-emerald-100 leading-relaxed">
              <strong>We do not sell your personal data.</strong> Your information will never be sold, rented, or
              shared with third parties for their marketing purposes. We respect your privacy and use your information
              only for the purposes outlined in this policy and as authorized by applicable laws.
            </p>
          </div>
        </section>

        {/* Data Retention & Security */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-white">Data Retention & Security</h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">Data Retention</h3>
              <p className="text-slate-300 leading-relaxed">
                We retain your personal data for as long as necessary to provide our services and comply with legal
                obligations. Conversation data is typically retained for a period of 2 years to maintain service history
                and quality assurance. You have the right to request deletion of your data at any time (subject to legal
                requirements).
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">Security Measures</h3>
              <p className="text-slate-300 leading-relaxed mb-3">
                We implement comprehensive security measures to protect your personal data:
              </p>
              <ul className="space-y-2 ml-4">
                <li className="flex gap-3">
                  <span className="text-indigo-500 font-bold mt-0.5">✓</span>
                  <span className="text-slate-300">End-to-end encryption for WhatsApp messages</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-indigo-500 font-bold mt-0.5">✓</span>
                  <span className="text-slate-300">Secure database storage with encryption at rest</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-indigo-500 font-bold mt-0.5">✓</span>
                  <span className="text-slate-300">Access controls and authentication mechanisms</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-indigo-500 font-bold mt-0.5">✓</span>
                  <span className="text-slate-300">Regular security audits and updates</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-indigo-500 font-bold mt-0.5">✓</span>
                  <span className="text-slate-300">Restricted access to personal data (authorized personnel only)</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Data Deletion */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Trash2 className="w-6 h-6 text-red-500" />
            Your Right to Data Deletion
          </h2>
          <p className="text-slate-300 leading-relaxed">
            You have the right to request deletion of your personal data from our systems. To request data deletion:
          </p>
          <ol className="space-y-3 ml-4 list-decimal">
            <li className="text-slate-300">
              Contact us using the information provided in the Contact Us section below
            </li>
            <li className="text-slate-300">
              Clearly state that you wish to delete your personal data
            </li>
            <li className="text-slate-300">
              Provide verification of your identity and the phone number or account associated with your data
            </li>
            <li className="text-slate-300">
              We will process your request within 30 days and confirm deletion
            </li>
          </ol>
          <p className="text-slate-400 text-sm mt-4">
            Note: We may retain certain data for legal compliance, fraud prevention, or as required by law.
          </p>
        </section>

        {/* Third-Party Integration */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-white">Third-Party Services</h2>
          <p className="text-slate-300 leading-relaxed">
            Our platform integrates with WhatsApp and Meta's services to provide customer support functionality.
            Your data is shared with these third parties only to the extent necessary to deliver our services:
          </p>
          <div className="space-y-3">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <h3 className="font-semibold text-white mb-2">WhatsApp & Meta</h3>
              <p className="text-slate-400 text-sm">
                Your WhatsApp phone number, messages, and conversation data are transmitted through Meta's WhatsApp
                Business API. Please review Meta's privacy policies for more information.
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <h3 className="font-semibold text-white mb-2">AI Processing</h3>
              <p className="text-slate-400 text-sm">
                Conversation data may be processed by AI language models to generate responses. This data is used solely
                for providing customer support and is not used for model training without explicit consent.
              </p>
            </div>
          </div>
        </section>

        {/* Your Rights */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-white">Your Data Rights</h2>
          <p className="text-slate-300 leading-relaxed">
            Depending on your jurisdiction, you may have the following rights:
          </p>
          <ul className="space-y-2 ml-4">
            <li className="flex gap-3">
              <span className="text-emerald-500 font-bold mt-0.5">→</span>
              <span className="text-slate-300"><strong>Right to Access:</strong> Request a copy of your personal data</span>
            </li>
            <li className="flex gap-3">
              <span className="text-emerald-500 font-bold mt-0.5">→</span>
              <span className="text-slate-300"><strong>Right to Deletion:</strong> Request erasure of your data</span>
            </li>
            <li className="flex gap-3">
              <span className="text-emerald-500 font-bold mt-0.5">→</span>
              <span className="text-slate-300"><strong>Right to Rectification:</strong> Correct inaccurate information</span>
            </li>
            <li className="flex gap-3">
              <span className="text-emerald-500 font-bold mt-0.5">→</span>
              <span className="text-slate-300"><strong>Right to Object:</strong> Object to certain processing activities</span>
            </li>
            <li className="flex gap-3">
              <span className="text-emerald-500 font-bold mt-0.5">→</span>
              <span className="text-slate-300"><strong>Right to Data Portability:</strong> Receive your data in a portable format</span>
            </li>
          </ul>
          <p className="text-slate-400 text-sm mt-4">
            To exercise any of these rights, please contact us using the information below.
          </p>
        </section>

        {/* Changes to Policy */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-white">Changes to This Privacy Policy</h2>
          <p className="text-slate-300 leading-relaxed">
            We may update this Privacy Policy from time to time to reflect changes in our practices, technology, legal
            requirements, or other factors. We will notify you of any material changes by updating the "Last Updated" date
            at the top of this policy. Your continued use of our services after any changes indicates your acceptance of
            the updated Privacy Policy.
          </p>
        </section>

        {/* Contact Section */}
        <section className="space-y-4 border-t border-slate-800 pt-8">
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Mail className="w-6 h-6 text-indigo-500" />
            Contact Us
          </h2>
          <p className="text-slate-300 leading-relaxed">
            If you have any questions, concerns, or requests regarding this Privacy Policy or how we handle your personal
            data, please contact us:
          </p>
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 space-y-4">
            <div>
              <p className="text-slate-400 text-sm">Email Address</p>
              <p className="text-white font-semibold">
                <a href="mailto:privacy@smartreply.ai" className="text-emerald-400 hover:text-emerald-300 transition-colors">
                  privacy@smartreply.ai
                </a>
              </p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Support Portal</p>
              <p className="text-white font-semibold">
                <a href="mailto:support@smartreply.ai" className="text-emerald-400 hover:text-emerald-300 transition-colors">
                  support@smartreply.ai
                </a>
              </p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Response Time</p>
              <p className="text-slate-300">We aim to respond to all inquiries within 7 business days.</p>
            </div>
          </div>
        </section>

        {/* Footer Section */}
        <section className="border-t border-slate-800 pt-8 text-center">
          <p className="text-slate-400 text-sm">
            © 2026 SmartReply AI. All rights reserved. | Last Updated: {lastUpdated}
          </p>
        </section>
      </main>
    </div>
  );
}
