"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ShieldCheck, FileText } from "lucide-react";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import { colors, fonts, shadows } from "@/src/lib/tokens";

export default function PrivacyPage() {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: colors.background, fontFamily: fonts.sans }}
    >
      {/* Header Bar */}
      <header
        className="sticky top-0 z-50 flex items-center justify-between px-6 py-4 border-b backdrop-blur-md bg-white/90"
        style={{ borderColor: colors.primaryTint.medium }}
      >
        <div className="flex items-center gap-4 max-w-6xl mx-auto w-full justify-between">
          <Link
            href="/signup"
            className="flex items-center gap-2 text-sm font-medium transition-all hover:opacity-80"
            style={{ color: colors.primary }}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Sign Up
          </Link>

          <div className="flex items-center gap-3">
            <Image src={sahelyLogo} width={36} height={36} alt="Sahely logo" />
            <span
              className="font-bold text-lg tracking-widest uppercase hidden sm:inline"
              style={{ color: colors.primary, fontFamily: fonts.serif }}
            >
              SAHELY
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-[#C5A572]/10 text-[#C5A572] border border-[#C5A572]/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            Official Privacy Notice
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="bg-[#1B2A41] text-white py-12 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C5A572]/20 text-[#C5A572] text-xs font-semibold uppercase tracking-widest mb-4">
            <FileText className="w-3.5 h-3.5" /> Privacy & Data Protection
          </div>
          <h1
            className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-4"
            style={{ fontFamily: fonts.serif }}
          >
            Platform Privacy Policy
          </h1>
          <p className="text-[#C5A572] font-medium text-sm sm:text-base tracking-wider uppercase mb-2">
            Information We Collect · How We Use It · How We Share It · Retention & Security · Your Rights
          </p>
          <p className="text-white/70 text-xs sm:text-sm max-w-2xl mx-auto leading-relaxed">
            North Coast Luxury Rental Platform — Official Privacy & Personal Data Notice
          </p>
        </div>
      </div>

      {/* Quick Navigation Anchor Bar */}
      <div className="bg-white border-b sticky top-[65px] z-40 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-3 flex items-center justify-start sm:justify-center gap-2 sm:gap-6 overflow-x-auto text-xs font-semibold select-none">
          <a
            href="#section-1"
            className="px-3 py-1.5 rounded-lg whitespace-nowrap text-[#1B2A41] hover:bg-[#C5A572]/10 transition-colors"
          >
            Section 1: Information We Collect
          </a>
          <a
            href="#section-2"
            className="px-3 py-1.5 rounded-lg whitespace-nowrap text-[#1B2A41] hover:bg-[#C5A572]/10 transition-colors"
          >
            Section 2: How We Use Information
          </a>
          <a
            href="#section-3"
            className="px-3 py-1.5 rounded-lg whitespace-nowrap text-[#1B2A41] hover:bg-[#C5A572]/10 transition-colors"
          >
            Section 3: How We Share Information
          </a>
          <a
            href="#section-4"
            className="px-3 py-1.5 rounded-lg whitespace-nowrap text-[#1B2A41] hover:bg-[#C5A572]/10 transition-colors"
          >
            Section 4: Retention & Security
          </a>
          <a
            href="#section-5"
            className="px-3 py-1.5 rounded-lg whitespace-nowrap text-[#1B2A41] hover:bg-[#C5A572]/10 transition-colors"
          >
            Section 5: Your Rights
          </a>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div
          className="bg-white rounded-2xl p-6 sm:p-10 border space-y-12"
          style={{
            borderColor: colors.border.light,
            boxShadow: shadows.card,
            color: colors.text.primary,
          }}
        >
          {/* ==================== SECTION 1 ==================== */}
          <section id="section-1" className="scroll-mt-32 space-y-6">
            <div className="border-b pb-4 border-[#C5A572]/30">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#C5A572]">
                Section 1
              </span>
              <h2
                className="text-2xl sm:text-3xl font-bold text-[#1B2A41] mt-1"
                style={{ fontFamily: fonts.serif }}
              >
                INFORMATION WE COLLECT
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#5E6470] italic">
              Sahely collects personal information necessary to deliver luxury rental services, ensure identity verification, process payments and wallet transactions, and maintain platform security.
            </p>

            {/* Article 1.1 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 1.1. Account & Identity Information
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Full name, email address, mobile phone number, and date of birth provided during registration.</li>
                <li>Government identification documents (such as Egyptian National ID or international passport) and live selfie facial imagery collected during the mandatory identity verification and KYC (Know Your Customer) screening flow.</li>
                <li>Account profile settings, role preferences (Renter, Owner, or Broker), and support communication records.</li>
              </ul>
            </div>

            {/* Article 1.2 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 1.2. Booking & Payment Information
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Reservation history, check-in and check-out dates, guest occupancy details, and special stay requests.</li>
                <li>Payment card tokens managed securely via Paymob integration. Sahely does not store raw credit card numbers or CVV codes, storing only tokenized financial references provided by Paymob.</li>
                <li>Wallet transaction history, top-up records, security deposit holds, payout amounts, and linked bank account information.</li>
              </ul>
            </div>

            {/* Article 1.3 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 1.3. Property & Listing Information
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>For Property Owners and Brokers: property address, compound location, photographs, unit specifications, pricing rules, blackout calendars, and ownership credentials.</li>
                <li>Smart lock hardware IDs, lock activity logs, and passcode generation history for active listings.</li>
              </ul>
            </div>

            {/* Article 1.4 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 1.4. Usage & Device Information
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>IP address, browser type, operating system, mobile device model, and application version.</li>
                <li>Page views, search queries, filter selections, wishlist additions, and property interaction timestamps.</li>
                <li>General geographic location data derived from IP addresses to optimize property search relevance and local recommendations.</li>
              </ul>
            </div>
          </section>

          {/* ==================== SECTION 2 ==================== */}
          <section id="section-2" className="scroll-mt-32 space-y-6 pt-6 border-t border-gray-100">
            <div className="border-b pb-4 border-[#C5A572]/30">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#C5A572]">
                Section 2
              </span>
              <h2
                className="text-2xl sm:text-3xl font-bold text-[#1B2A41] mt-1"
                style={{ fontFamily: fonts.serif }}
              >
                HOW WE USE YOUR INFORMATION
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#5E6470] italic">
              We process personal data strictly for legitimate operational, security, legal, and service improvement purposes.
            </p>

            {/* Article 2.1 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 2.1. Service Delivery & Wallet Management
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>To process property reservations, issue smart lock access passcodes, and fulfill booking commitments.</li>
                <li>To manage wallet top-ups, hold and release security deposits, and process Owner/Broker earnings payouts.</li>
                <li>To enable communication between Renters, Owners, and Brokers regarding confirmed stays.</li>
              </ul>
            </div>

            {/* Article 2.2 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 2.2. Identity Verification & Fraud Prevention
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>To verify government identification and perform biometric liveness screening for KYC and AML compliance.</li>
                <li>To prevent fraudulent bookings, unauthorized access, identity theft, and suspicious payment transactions.</li>
              </ul>
            </div>

            {/* Article 2.3 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 2.3. Communications & Customer Support
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>To send booking confirmations, check-in instructions, payment receipts, and security clearance notifications.</li>
                <li>To respond to customer support requests, resolve property damage disputes, and provide concierge assistance.</li>
              </ul>
            </div>

            {/* Article 2.4 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 2.4. Personalization & Platform Improvement
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>To personalize property recommendations, currency displays, and search results.</li>
                <li>To analyze platform usage trends, fix software bugs, and improve user interface performance.</li>
              </ul>
            </div>
          </section>

          {/* ==================== SECTION 3 ==================== */}
          <section id="section-3" className="scroll-mt-32 space-y-6 pt-6 border-t border-gray-100">
            <div className="border-b pb-4 border-[#C5A572]/30">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#C5A572]">
                Section 3
              </span>
              <h2
                className="text-2xl sm:text-3xl font-bold text-[#1B2A41] mt-1"
                style={{ fontFamily: fonts.serif }}
              >
                HOW WE SHARE YOUR INFORMATION
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#5E6470] italic">
              Sahely treats user data with strict confidentiality and shares information only when necessary for stay fulfillment, payment clearance, or legal obligations.
            </p>

            {/* Article 3.1 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 3.1. Sharing with Property Owners & Brokers
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Information is shared strictly as needed to fulfill a confirmed booking (e.g., guest full name, check-in/out dates, contact number, and compound gate security clearance details).</li>
                <li>Owners and Brokers are legally bound to use guest information solely for stay management and compound entry clearance, and may not use it for independent marketing.</li>
              </ul>
            </div>

            {/* Article 3.2 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 3.2. Payment Processing Partners (Paymob)
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Transaction details are transmitted securely to Paymob solely to execute card payments, wallet top-ups, and refunds under PCI-DSS security standards.</li>
              </ul>
            </div>

            {/* Article 3.3 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 3.3. Identity Verification Services
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Identity documents and liveness facial check data are transmitted securely to cloud-based verification providers (such as AWS-based verification infrastructure) solely to validate identity authenticity.</li>
              </ul>
            </div>

            {/* Article 3.4 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 3.4. Prohibition on Selling Personal Information
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Sahely does not sell, rent, lease, or trade personal user information to third-party advertisers, data brokers, or marketing networks under any circumstances.</li>
              </ul>
            </div>

            {/* Article 3.5 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 3.5. Legal Disclosures & Safety
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Information may be disclosed to police, compound security authorities, or law enforcement bodies when required by Egyptian law, court order, or to protect the safety of users and property.</li>
              </ul>
            </div>
          </section>

          {/* ==================== SECTION 4 ==================== */}
          <section id="section-4" className="scroll-mt-32 space-y-6 pt-6 border-t border-gray-100">
            <div className="border-b pb-4 border-[#C5A572]/30">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#C5A572]">
                Section 4
              </span>
              <h2
                className="text-2xl sm:text-3xl font-bold text-[#1B2A41] mt-1"
                style={{ fontFamily: fonts.serif }}
              >
                DATA RETENTION AND SECURITY
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#5E6470] italic">
              We employ rigorous technical, administrative, and physical safeguards to protect user data against unauthorized access, loss, or alteration.
            </p>

            {/* Article 4.1 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 4.1. Retention Periods
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Personal data is retained only for as long as necessary to fulfill active account services, satisfy statutory accounting and tax regulations, or resolve potential dispute claims.</li>
              </ul>
            </div>

            {/* Article 4.2 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 4.2. Encryption & Storage Safeguards
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>All sensitive data—including identity records, authentication credentials, and payment tokens—is encrypted at rest using AES-256 and in transit using TLS 1.3 encryption protocols.</li>
              </ul>
            </div>

            {/* Article 4.3 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 4.3. Access Control Policies
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Access to personal records is strictly limited to authorized personnel under zero-trust, role-based access control policies.</li>
              </ul>
            </div>
          </section>

          {/* ==================== SECTION 5 ==================== */}
          <section id="section-5" className="scroll-mt-32 space-y-6 pt-6 border-t border-gray-100">
            <div className="border-b pb-4 border-[#C5A572]/30">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#C5A572]">
                Section 5
              </span>
              <h2
                className="text-2xl sm:text-3xl font-bold text-[#1B2A41] mt-1"
                style={{ fontFamily: fonts.serif }}
              >
                YOUR RIGHTS AND CONTACT
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#5E6470] italic">
              Members retain full control over their personal data rights subject to statutory rules.
            </p>

            {/* Article 5.1 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 5.1. Access, Correction, and Deletion
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Users have the right to request access to their stored personal data, correct inaccurate information, or request account deletion, subject to mandatory statutory retention obligations.</li>
              </ul>
            </div>

            {/* Article 5.2 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 5.2. Withdrawal of Consent
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Users may opt out or withdraw consent for optional marketing communications or non-essential data analytics at any time through application settings.</li>
              </ul>
            </div>

            {/* Article 5.3 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 5.3. Contacting the Sahely Data Protection Team
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>To submit privacy inquiries, request data access, or exercise data rights, users may reach our Data Protection Team at <span className="font-semibold text-[#1B2A41]">privacy@sahely.app</span> or submit a request via the Concierge Support page in the application.</li>
              </ul>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t py-8 bg-white" style={{ borderColor: colors.primaryTint.medium }}>
        <div className="max-w-4xl mx-auto px-6 text-center text-xs text-[#5E6470] space-y-2">
          <p className="font-semibold text-[#1B2A41]">Sahely Luxury Rental Platform © {new Date().getFullYear()}</p>
          <p>Official Platform Governing Document — All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}
