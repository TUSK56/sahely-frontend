"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ShieldCheck, FileText } from "lucide-react";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import { colors, fonts, radius, shadows } from "@/src/lib/tokens";

export default function TermsPage() {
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
            Official Platform Document
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="bg-[#1B2A41] text-white py-12 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C5A572]/20 text-[#C5A572] text-xs font-semibold uppercase tracking-widest mb-4">
            <FileText className="w-3.5 h-3.5" /> Legal Terms & Policies
          </div>
          <h1
            className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-4"
            style={{ fontFamily: fonts.serif }}
          >
            Platform Terms and Conditions
          </h1>
          <p className="text-[#C5A572] font-medium text-sm sm:text-base tracking-wider uppercase mb-2">
            Owner Terms · Renter Terms · Broker Terms · Platform Master Rules
          </p>
          <p className="text-white/70 text-xs sm:text-sm max-w-2xl mx-auto leading-relaxed">
            North Coast Luxury Rental Platform — Mandatory Governing Rules for All Members & Users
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
            Section 1: Owner Terms
          </a>
          <a
            href="#section-2"
            className="px-3 py-1.5 rounded-lg whitespace-nowrap text-[#1B2A41] hover:bg-[#C5A572]/10 transition-colors"
          >
            Section 2: Renter Terms
          </a>
          <a
            href="#section-3"
            className="px-3 py-1.5 rounded-lg whitespace-nowrap text-[#1B2A41] hover:bg-[#C5A572]/10 transition-colors"
          >
            Section 3: Master Rules
          </a>
          <a
            href="#section-4"
            className="px-3 py-1.5 rounded-lg whitespace-nowrap text-[#1B2A41] hover:bg-[#C5A572]/10 transition-colors"
          >
            Section 4: Broker Terms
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
                OWNER TERMS AND CONDITIONS
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#5E6470] italic">
              By executing the Owner Agreement and listing a property on the Sahely platform, the Owner irrevocably agrees to all terms set forth in this Section and in Section 3 (Platform Master Rules), without reservation or exception.
            </p>

            {/* Article 1.1 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 1.1. Listing Commitment
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>The minimum listing period is one (1) full calendar month per season.</li>
                <li>The Owner may declare up to five (5) personal-use blackout days per month in advance through the application.</li>
                <li>The Owner shall not withdraw a listed property or cancel a confirmed booking. Any such act constitutes a chargeable violation.</li>
                <li>The property calendar is managed exclusively through the platform during the active commitment period.</li>
              </ul>
            </div>

            {/* Article 1.2 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 1.2. Smart Lock
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>The platform shall provide one (1) smart lock device to the Owner free of charge.</li>
                <li>The Owner must install and activate the lock within three (3) calendar days of executing the Owner Agreement. Failure to do so will result in a flat charge of EGP 500.</li>
                <li>The Owner retains full visibility of lock activity through the application at all times.</li>
                <li>During an active rental period, the Owner may not access the property without providing a minimum of twenty-four (24) hours prior notice submitted through the application.</li>
                <li>Emergency access is available to the Owner but will be automatically logged and reviewed by the platform.</li>
                <li>Any damage to or unauthorized removal of the smart lock by the Owner will result in the replacement cost being charged to the Owner.</li>
                <li>The smart lock remains the exclusive property of the platform at all times. The Owner holds it in custody only.</li>
                <li>The Owner is solely responsible for maintaining operational internet connectivity within the property to ensure lock function.</li>
              </ul>
            </div>

            {/* Article 1.3 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 1.3. Security and Identification Process
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Upon booking confirmation, the Owner must collect a valid national identification document from the Renter.</li>
                <li>The Owner must complete the requisite police security check and submit the necessary documentation to the compound administration to obtain QR codes and beach access credentials.</li>
                <li>For daytime bookings, the foregoing process must be completed prior to the Renter's check-in.</li>
                <li>For bookings confirmed after 18:00 (6:00 PM), the Owner has until 12:00 PM the following day to complete the process.</li>
                <li>Failure to complete the process within the specified timeframe will result in an automatic deduction of five percent (5%) of the total booking value from the Owner's payout.</li>
                <li>The Renter will be notified of any delay through the application. The platform will communicate an apology to the Renter on the Owner's behalf.</li>
              </ul>
            </div>

            {/* Article 1.4 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 1.4. Cleaning Standards
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Professional cleaning of the property is mandatory between every checkout and subsequent check-in, without exception.</li>
                <li>A minimum gap of four (4) hours between checkout and the next check-in is strictly enforced by the platform.</li>
                <li>The Owner must confirm that cleaning has been completed through the application before the next Renter receives an access code.</li>
                <li>Should a Renter arrive to an unclean property, the Owner will incur a deduction of ten percent (10%) of the booking value, and the platform will dispatch a professional cleaning team at the Owner's expense.</li>
              </ul>
            </div>

            {/* Article 1.5 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 1.5. Property Standards
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>The property must correspond exactly to its listing photographs and written description at all times.</li>
                <li>Professional photography arranged by the platform is required before the listing is published.</li>
                <li>Any material change to the property must be reflected in the listing immediately.</li>
                <li>If the property materially fails to match the listing upon the Renter's arrival, the Owner will incur a deduction of twenty percent (20%) of the booking value, and the Renter will be offered a full refund at the Owner's expense.</li>
              </ul>
            </div>

            {/* Article 1.6 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 1.6. Payments and Commission
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>The platform collects all payments from the Renter, including the security deposit.</li>
                <li>The Owner's payout is released within forty-eight (48) hours of the Renter's confirmed check-in.</li>
                <li>A platform commission of fifteen percent (15%) is automatically deducted from every booking.</li>
                <li>All applicable violations and deductions are subtracted from the payout. A full itemized breakdown is provided to the Owner through the application.</li>
              </ul>
            </div>

            {/* Article 1.7 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 1.7. Compound Violations
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Compound violations arising from the Owner's negligence — including but not limited to late ID submission, failure to register for QR access, or incomplete administrative paperwork — are the sole financial responsibility of the Owner.</li>
                <li>Where the compound levies a charge against the platform for an Owner-caused violation, the full amount shall be deducted from the Owner's next scheduled payout with immediate effect and without a dispute window.</li>
                <li>The Owner must provide the platform with a copy of the official compound rules upon onboarding. The Owner warrants that they have read and will adhere to those rules.</li>
                <li>Three (3) compound violations attributable to Owner negligence within a single season shall result in permanent removal from the platform.</li>
              </ul>
            </div>

            {/* Article 1.8 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 1.8. Violations and Removal
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>All violations are logged permanently in the Owner's platform profile.</li>
                <li>Three (3) platform violations within one season shall result in permanent removal from the platform.</li>
                <li>All disputes are subject to the platform's final and binding determination as set out in Section 3.</li>
                <li>The Owner expressly consents to the platform's authority and dispute procedures upon execution of the Owner Agreement.</li>
              </ul>
            </div>

            {/* Article 1.9 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 1.9. Pre-Listing Checklist
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Before every rental period commences — and before the listing is first published — the Owner must complete the mandatory Pre-Listing Checklist through the application. The Renter's access code is locked by the system and shall not be released until the Pre-Listing Checklist has been submitted and accepted by the platform.</li>
                <li>The Pre-Listing Checklist comprises the following mandatory items, each of which must be individually confirmed and, where indicated, supported by photographic evidence: (a) full professional cleaning of the entire property; (b) WiFi network active and connection tested; (c) smart lock tested, battery charged, and previous access codes cleared; (d) all air conditioning units functional and all corresponding remote controls present; (e) all televisions functional and all corresponding remote controls present; (f) all beds made with clean linen and the correct number of pillows per bed; (g) all bathrooms stocked with clean towels, soap, and shampoo, and all drains clear; (h) kitchen clean, all appliances functional, and no leftover food remaining; (i) balcony and outdoor areas clean and free of debris, where applicable; and (j) compound QR access codes and beach access passes prepared and ready for the incoming Renter.</li>
                <li>The Owner may flag any item as a known pre-existing issue. Any item so flagged will be disclosed to the Renter on the listing prior to booking and shall not subsequently be used as a basis for a violation claim against the Renter.</li>
                <li>Failure to submit the Pre-Listing Checklist within the timeframe required by the platform constitutes a material breach. The booking will be flagged, the platform will notify the Renter of the delay, and a formal warning will be issued to the Owner. Repeated failure may result in violation deductions and removal.</li>
              </ul>
            </div>

            {/* Article 1.10 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 1.10. Pre-Renter Arrival Check
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>The Owner is required to confirm, no later than two (2) hours before the Renter's scheduled check-in time, that the property is physically ready for arrival. This confirmation is submitted through the application and constitutes the Owner's warranty that the property matches the Pre-Listing Checklist at the time of submission.</li>
                <li>The Pre-Renter Arrival Check must confirm: (a) that the smart lock is operational and the current rental passcode is active; (b) that the compound QR code and beach access credentials are ready and have been made available through the application; (c) that no maintenance work, structural issues, or unforeseen conditions have arisen since the Pre-Listing Checklist was submitted; and (d) that access to the property is unobstructed.</li>
                <li>Where the Owner identifies any issue during the Pre-Renter Arrival Check that may affect the Renter's experience, the Owner must immediately notify the platform through the application. The platform will communicate with the Renter and determine the appropriate course of action, including, where warranted, the offer of a partial refund or rebooking.</li>
                <li>Failure to submit the Pre-Renter Arrival Check within the specified timeframe will be treated as a checklist compliance failure and may result in a violation deduction of five percent (5%) of the booking value.</li>
              </ul>
            </div>

            {/* Article 1.11 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 1.11. Post-Rental Checklist
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Following every checkout, the Owner has a maximum of twenty-four (24) hours to complete and submit the Post-Rental Checklist through the application. This window commences automatically at the confirmed checkout time.</li>
                <li>The Post-Rental Checklist requires the Owner to assess the same items as the Pre-Listing Checklist and record the condition of each item as: (a) Satisfactory — no change from the pre-rental condition; or (b) Damaged — the item has been damaged, altered, or removed during the rental period.</li>
                <li>For any item recorded as Damaged, the Owner must: (i) upload a minimum of three (3) clear photographic images of the damage through the application; (ii) provide a written description of the damage; and (iii) provide an estimated cost of repair or replacement. Submissions without supporting photographs will not be accepted as valid damage claims.</li>
                <li>The platform will review the submitted damage claim and compare it against the Pre-Listing Checklist and any photographic evidence submitted by the Renter through the Arrival Checklist. The platform's determination of whether damage is attributable to the Renter is final and binding.</li>
                <li>Where a valid damage claim is accepted, the verified repair or replacement cost will be deducted from the security deposit prior to its return. Where the cost exceeds the deposit, the Renter's payment method on file will be charged for the outstanding balance.</li>
                <li>Where the Owner fails to submit the Post-Rental Checklist within twenty-four (24) hours of checkout, the Owner irrevocably and permanently forfeits their right to make any claim against the Renter's security deposit in respect of that rental period. The deposit will be returned in full to the Renter automatically at the forty-eight (48) hour mark. No exception, extension, or retroactive claim shall be considered under any circumstances.</li>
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
                RENTER TERMS AND CONDITIONS
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#5E6470] italic">
              By completing a booking through the Sahely platform, the Renter irrevocably agrees to all terms set forth in this Section and in Section 3 (Platform Master Rules), without reservation or exception.
            </p>

            {/* Article 2.1 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 2.1. Booking and Payment
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Full payment is required to confirm any booking. The platform does not accept provisional holds or reservations.</li>
                <li>A security deposit equivalent to one (1) night's rate is collected at the time of booking, irrespective of the total length of stay.</li>
                <li>Booking confirmation is issued only upon successful clearance of full payment and the security deposit.</li>
              </ul>
            </div>

            {/* Article 2.2 */}
            <div className="space-y-4">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 2.2. Cancellation Policy
              </h3>

              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-[#1B2A41]">Grace Period</h4>
                <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1 text-[#5E6470]">
                  <li>A Renter who cancels within one (1) hour of booking confirmation is entitled to a full refund, without condition.</li>
                </ul>
              </div>

              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-[#1B2A41]">Advance Bookings (made seven or more days before check-in)</h4>
                <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1 text-[#5E6470]">
                  <li>Cancellation seven (7) or more days before check-in: eighty percent (80%) refund of the booking value.</li>
                  <li>Cancellation three (3) to six (6) days before check-in: fifty percent (50%) refund of the booking value.</li>
                  <li>Cancellation fewer than three (3) days before check-in: no refund.</li>
                </ul>
              </div>

              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-[#1B2A41]">Last-Minute Bookings (made fewer than seven days before check-in)</h4>
                <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1 text-[#5E6470]">
                  <li>Cancellation within one (1) hour of booking: full refund (grace period applies).</li>
                  <li>Cancellation after one (1) hour from booking: no refund.</li>
                </ul>
              </div>

              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-[#1B2A41]">Same-Day Bookings and No-Shows</h4>
                <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1 text-[#5E6470]">
                  <li>No cancellation is permitted for same-day bookings once the booking is confirmed. No refund shall be issued.</li>
                  <li>A Renter who fails to check in without prior cancellation (no-show) is not entitled to any refund.</li>
                  <li>The security deposit is refunded in full for all cancellations that occur prior to check-in, provided no damage claim is outstanding.</li>
                </ul>
              </div>

              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-[#1B2A41]">MAWSEM Free Cancellation Token (Level 6 Perk)</h4>
                <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1 text-[#5E6470]">
                  <li>A Renter who has reached Level 6 of the MAWSEM Loyalty Programme and holds an unused Free Cancellation Token may use that token to obtain a full refund on any booking, provided the cancellation is made no fewer than forty-eight (48) hours before the scheduled check-in time.</li>
                  <li>Each token is consumable and is permanently deducted from the Renter's MAWSEM balance upon use. Tokens may not be reused, transferred, or refunded.</li>
                  <li>Tokens that remain unused at the end of the season expire automatically and carry no monetary value.</li>
                </ul>
              </div>

              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-[#1B2A41]">Distribution of Non-Refunded Amounts</h4>
                <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                  <li>Where a Renter's cancellation results in a partial or full non-refund, the non-refunded portion of the booking value shall be distributed as follows: eighty-five percent (85%) shall be paid to the Owner as compensation for the reservation of the property; and fifteen percent (15%) shall be retained by the Platform as an operational fee.</li>
                  <li>Where the property is attributed to a registered Broker's referral link, the Broker shall receive a commission calculated at the Broker's applicable tier rate applied to the total non-refunded amount (Tier 1 — Partner: 2%; Tier 2 — Silver: 3%; Tier 3 — Gold: 4%; Tier 4 — Elite: 5%). This commission is taken from the total non-refunded amount in the same manner as commissions on completed bookings, not from within the Platform's share alone. The Platform retains the remainder of the non-refunded amount after the Owner's eighty-five percent (85%) and the Broker's applicable commission have been deducted (Partner scenario: 13%; Silver: 12%; Gold: 11%; Elite: 10%).</li>
                  <li>Where no Broker is attributed to the property, the Platform retains the full fifteen percent (15%) of the non-refunded amount, with the Owner retaining eighty-five percent (85%).</li>
                  <li>The above distribution applies exclusively to the non-refunded booking value. The security deposit is not subject to this distribution and is handled separately as described above.</li>
                </ul>
              </div>

              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-[#1B2A41]">Owner Cancellation</h4>
                <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                  <li>An Owner who cancels a confirmed booking, for any reason, shall be subject to a financial penalty equal to fifteen percent (15%) of the total gross amount paid by the Renter at the time of booking.</li>
                  <li>The penalty shall be deducted automatically from the Owner's available or pending wallet balance by the Platform. Where the wallet balance is insufficient, a negative balance shall be created and all future payouts to that Owner shall be withheld until the outstanding penalty is fully settled.</li>
                  <li>The Renter shall receive a one hundred percent (100%) refund of all amounts paid, including the security deposit, within five (5) to seven (7) business days, processed via the original payment method.</li>
                  <li>Owner cancellations are subject to review by the Platform. Repeated or patterns of cancellation may result in suspension or permanent removal of the Owner's listings from the platform.</li>
                </ul>
              </div>
            </div>

            {/* Article 2.3 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 2.3. Identity and Security
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>A valid Egyptian national ID card or passport is required at the time of booking.</li>
                <li>The Renter acknowledges and consents to the submission of their identification document to the relevant local authorities for a security background check. This is a requirement of Egyptian law and not a platform policy.</li>
                <li>Provision of a fraudulent, falsified, or borrowed identification document shall result in immediate cancellation of the booking, forfeiture of all payments, permanent ban from the platform, and referral to the relevant legal authorities.</li>
              </ul>
            </div>

            {/* Article 2.4 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 2.4. Beach and Compound Access
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>QR access codes and beach passes are issued following the successful completion of the security check by the Owner.</li>
                <li>For daytime bookings, access credentials will be available prior to the scheduled check-in time.</li>
                <li>For bookings confirmed after 18:00 (6:00 PM), access credentials will be issued by 12:00 PM the following day. The Renter will be notified immediately through the application.</li>
                <li>Access credentials are personal to the Renter and are non-transferable to any guest not registered at the time of booking.</li>
              </ul>
            </div>

            {/* Article 2.5 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 2.5. Check-In and Property Access
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Access to the property is provided solely via a unique passcode transmitted through the application. No other method of access is permitted.</li>
                <li>The passcode is activated at the confirmed check-in time and deactivated automatically at the confirmed checkout time. No extensions are granted outside the application.</li>
                <li>Sharing the access code with any individual not registered on the booking constitutes an immediate violation.</li>
                <li>The maximum occupancy stated in the listing must not be exceeded at any time during the rental period.</li>
              </ul>
            </div>

            {/* Article 2.6 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 2.6. Property Use and Rules
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>The Renter must return the property in the same condition in which it was received at check-in.</li>
                <li>No gatherings, events, or social occasions exceeding the stated maximum occupancy are permitted.</li>
                <li>Smoking inside the property is prohibited unless the listing explicitly states otherwise.</li>
                <li>Late checkout without prior written approval through the application will result in a charge equal to one (1) additional night's rental rate.</li>
              </ul>
            </div>

            {/* Article 2.7 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 2.7. Damage and Security Deposit
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>The property is inspected within twenty-four (24) hours of checkout.</li>
                <li>Where no damage is identified, the security deposit is returned within forty-eight (48) hours of checkout.</li>
                <li>Where damage is identified, the verified cost of repair or replacement is deducted from the security deposit. Any remaining balance is returned to the Renter.</li>
                <li>Where the cost of damage exceeds the security deposit, the Renter is liable for the outstanding balance, which will be collected immediately through the platform.</li>
              </ul>
            </div>

            {/* Article 2.8 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 2.8. Compound Violations
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Each compound operates its own independent rules and violation schedule, separate from and in addition to these platform terms.</li>
                <li>Any compound violation arising from the Renter's conduct — including noise disturbances, occupancy breaches, beach rule infractions, or gate violations — is the sole financial responsibility of the Renter.</li>
                <li>Where the compound levies a charge against the platform for a Renter-caused violation, the full amount shall be deducted immediately from the security deposit, with no dispute window.</li>
                <li>Where the violation amount exceeds the security deposit, the outstanding balance is charged to the Renter immediately.</li>
                <li>By completing a booking, the Renter confirms that they have read and will comply with the compound rules attached to their booking confirmation.</li>
                <li>Two (2) compound violations within a single season shall result in permanent removal from the platform.</li>
              </ul>
            </div>

            {/* Article 2.9 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 2.9. Platform Violations
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Exceeding the stated maximum occupancy: a deduction of ten percent (10%) of the total booking value from the security deposit.</li>
                <li>Unauthorized sharing of the property access code: full forfeiture of the security deposit and permanent ban from the platform.</li>
                <li>Late checkout without prior approval: one (1) additional night's rental rate charged.</li>
                <li>A verified compound complaint against the Renter results in a formal warning for the first instance; a second complaint results in permanent removal from the platform.</li>
                <li>All violations are subject to the platform's final and binding determination as set out in Section 3.</li>
              </ul>
            </div>

            {/* Article 2.10 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 2.10. Renter Arrival Checklist
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Upon check-in, the Renter is required to complete the Renter Arrival Checklist through the application. The Arrival Checklist window opens at the confirmed check-in time and closes two (2) hours thereafter. The Renter may not submit the Arrival Checklist outside of this window under any circumstances.</li>
                <li>The Arrival Checklist requires the Renter to inspect and record the condition of each of the following items upon arrival: (a) WiFi — network active and functional; (b) air conditioning — all units operational and remote controls present; (c) televisions — all units functional and remote controls present; (d) smart lock — operational and code accepted; (e) beds — clean linen, correct number of pillows; (f) bathrooms — clean towels and toiletries present, drains clear; (g) kitchen — clean and appliances functional; (h) balcony and outdoor areas — clean and accessible, where applicable; and (i) general cleanliness of the entire property.</li>
                <li>For each item, the Renter must record one of the following conditions: (i) Satisfactory — the item is in acceptable condition; (ii) Issue Found — the item is defective, missing, or unacceptable; or (iii) Not Applicable — the item does not exist within this property.</li>
                <li>Where the Renter records a condition of Issue Found for any item, the Renter must immediately upload photographic evidence of the issue through the application. A written description of the issue is also required. Submissions without photographic evidence will not be accepted as valid issue reports.</li>
                <li>Any issue submitted through the Arrival Checklist within the two (2) hour window, and supported by photographic evidence, that corresponds to an item on the Owner's Pre-Listing Checklist, shall be treated as an Owner compliance failure. The platform will automatically initiate the applicable violation process against the Owner.</li>
                <li>Any issue reported by the Renter after the two (2) hour window has closed shall be deemed to have arisen during the Renter's occupancy. The platform will not accept post-window arrival complaints as grounds for an Owner violation. The Renter accepts full responsibility for any condition they fail to report within the prescribed window.</li>
                <li>The Arrival Checklist is not an optional process. Failure to complete the Arrival Checklist within the two (2) hour window constitutes the Renter's unconditional acceptance that the property was received in the condition described in the Owner's Pre-Listing Checklist. The Renter waives all rights to raise a condition-related complaint in respect of any item not reported within the window.</li>
                <li>Items flagged by the Owner as known pre-existing issues on the Pre-Listing Checklist shall be visible to the Renter prior to booking and prior to check-in. The Renter's completion of the booking constitutes acceptance of those known issues. Such issues may not be reported as Owner violations through the Arrival Checklist.</li>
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
                PLATFORM MASTER RULES
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#5E6470] italic">
              The following rules govern all operations of the Sahely platform. They take precedence over all other terms and conditions. By using the platform in any capacity whatsoever, all parties agree to these rules unconditionally and irrevocably.
            </p>

            {/* Article 3.1 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 3.1. Platform Authority
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>The platform holds final and binding decision-making authority over all disputes between Owners and Renters. No exception shall be made.</li>
                <li>The platform reserves the right to suspend or permanently remove any Owner or Renter at any time, where their conduct is determined to be harmful to the platform, its users, or its reputation.</li>
                <li>Platform decisions are final and non-appealable within the applicable season. A removed party may submit a reinstatement request for consideration in the following season, at the platform's sole discretion.</li>
              </ul>
            </div>

            {/* Article 3.2 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 3.2. Dispute Resolution
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>All disputes must be submitted through the application within twenty-four (24) hours of the relevant incident.</li>
                <li>The platform shall investigate and issue a determination within forty-eight (48) hours of receiving a valid dispute submission.</li>
                <li>Both parties are required to submit supporting evidence, including photographs, in-app communications, lock activity logs, and timestamped records.</li>
                <li>Smart lock data and application activity logs constitute primary legal evidence in all disputes and are not subject to challenge.</li>
                <li>Submission of false or misleading claims by either party shall result in immediate and permanent removal from the platform.</li>
              </ul>
            </div>

            {/* Article 3.3 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 3.3. Payment Handling and Financial Protection
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>The platform acts as the exclusive payment intermediary. No direct financial transaction between Owners and Renters is permitted.</li>
                <li>Owner payouts are released within forty-eight (48) hours of confirmed Renter check-in.</li>
                <li>Security deposits are held by the platform until forty-eight (48) hours after the Renter's checkout.</li>
                <li>All deductions and violation charges are applied automatically. Both parties receive a full itemized notification through the application.</li>
                <li>The platform bears no financial liability for losses arising from government actions, compound authority decisions, or force majeure events.</li>
              </ul>
            </div>

            {/* Article 3.4 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 3.4. Listing Verification
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Every property must undergo a physical inspection by the platform's team and receive approval before the listing is published.</li>
                <li>The applicable compound rules document must be collected from the Owner and attached to the listing prior to publication.</li>
                <li>Professional photography must be completed and approved by the platform before any listing goes live.</li>
                <li>The platform reserves the right to decline or remove any listing that does not meet its defined luxury standards, without obligation to provide a reason.</li>
              </ul>
            </div>

            {/* Article 3.5 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 3.5. Smart Lock and Technology
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>All smart lock devices remain the exclusive property of the platform at all times, irrespective of location.</li>
                <li>The platform retains master override access to all deployed smart locks at all times.</li>
                <li>All lock access events are logged, timestamped, and stored. This data may be used as evidence in legal or dispute proceedings.</li>
                <li>The platform accepts no liability for lock malfunctions caused by Owner misuse, tampering, or failure to maintain adequate internet connectivity.</li>
              </ul>
            </div>

            {/* Article 3.6 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 3.6. Data Privacy
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Renter identification documents are processed solely by the Owner and the relevant governmental authorities. The platform does not store identification document images.</li>
                <li>The platform retains booking records, lock activity data, application usage logs, and communications for operational and dispute-resolution purposes.</li>
                <li>All data is processed exclusively in furtherance of legitimate platform operations.</li>
                <li>The platform operates in accordance with applicable Egyptian data protection legislation.</li>
              </ul>
            </div>

            {/* Article 3.7 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 3.7. Prohibited Conduct
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Any act of violence, intimidation, or threat directed at any party affiliated with the platform.</li>
                <li>Fraudulent misrepresentation of identity or property details.</li>
                <li>Any attempt to circumvent the platform and conduct a rental transaction directly, so as to avoid commission or fees.</li>
                <li>Harassment of platform personnel or support staff.</li>
                <li>Unauthorized disclosure of platform proprietary information, pricing structures, user data, or operational procedures.</li>
                <li>Any of the foregoing shall result in immediate permanent removal from the platform and may be referred to the relevant Egyptian legal authorities.</li>
              </ul>
            </div>

            {/* Article 3.8 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 3.8. Off-Platform Transactions
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Any Owner who solicits or accepts a direct rental transaction from a Renter outside the platform shall be immediately and permanently removed, and the platform reserves the right to pursue legal action.</li>
                <li>Any Renter who proposes or agrees to a direct payment arrangement with an Owner outside the platform shall be immediately and permanently banned.</li>
                <li>Both parties are contractually obligated to report any such solicitation to the platform upon receipt.</li>
              </ul>
            </div>

            {/* Article 3.9 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 3.9. Seasonal Operations and Policy Updates
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>The platform operates primarily during the North Coast summer season. The applicable season calendar is published annually.</li>
                <li>The platform reserves the right to amend these terms, commission rates, or operational policies between seasons, subject to thirty (30) days' written notice to all active Owners.</li>
              </ul>
            </div>

            {/* Article 3.10 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 3.10. Governing Law and Jurisdiction
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>These terms and conditions are governed exclusively by the laws of the Arab Republic of Egypt.</li>
                <li>Any and all legal proceedings arising from or in connection with these terms must be filed before the competent Egyptian courts.</li>
                <li>Execution of the Owner Agreement or completion of a Renter booking constitutes full and unconditional acceptance of all terms contained herein.</li>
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
                BROKER PARTNER TERMS AND CONDITIONS
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#5E6470] italic">
              By registering a Broker Account on the Sahely platform, the Broker irrevocably agrees to all terms set forth in this Section and in Section 3 (Platform Master Rules). These terms govern the entirety of the Broker's relationship with the platform, including registration, commission entitlements, tier progression, permitted conduct, and grounds for termination.
            </p>

            {/* Article 4.1 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 4.1. Broker Registration and Eligibility
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Any natural person of at least eighteen (18) years of age may apply to register as a Broker on the Sahely platform.</li>
                <li>Registration requires: full legal name, valid Egyptian national identification document or passport, verified Egyptian mobile telephone number, and verified email address. All information must be accurate and current.</li>
                <li>The Broker's identity is subject to the same AI-powered verification process applied to all platform users. Provision of false or borrowed identification constitutes immediate and permanent disqualification.</li>
                <li>Each natural person may hold only one (1) Broker Account. Multiple accounts per individual are prohibited and will result in permanent removal of all associated accounts.</li>
                <li>The platform reserves the right to approve or reject any Broker application at its sole discretion, without obligation to provide a reason.</li>
                <li>A Broker Account does not preclude the Broker from also maintaining full access to the renter functions of the platform within the same account. Role switching is available through the application.</li>
              </ul>
            </div>

            {/* Article 4.2 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 4.2. The Broker Referral Link
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Upon approval, each Broker is issued one (1) unique referral link. This link is personal, non-transferable, and may not be shared with or assigned to any other individual or entity.</li>
                <li>The referral link tracks all property listings submitted to the platform through that specific link. Attribution is automatic and tamper-proof.</li>
                <li>A property is attributed to a Broker's referral link only if the listing owner registers their property by accessing the platform through that link prior to completing the listing submission form.</li>
                <li>In the event of a disputed attribution, the platform's records constitute the sole and final authority. No override is available to the Broker.</li>
                <li>The platform reserves the right to cancel or replace a Broker's referral link where misuse, fraud, or manipulation of the attribution system is suspected.</li>
              </ul>
            </div>

            {/* Article 4.3 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 4.3. Commission Entitlement — The Thirty-Day Earning Window
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Upon a property attributed to the Broker's referral link going live on the platform, a thirty (30) calendar day earning window commences on the date of listing activation.</li>
                <li>During the active earning window, the Broker is entitled to receive a commission on every completed and paid rental of that property, calculated as a percentage of the gross booking value as determined by the Broker's applicable tier at the time of each payout.</li>
                <li>The earning window expires automatically at 23:59 on the thirtieth (30th) calendar day from listing activation. No extension is available under any circumstances.</li>
                <li>Following expiry of the earning window, the Broker receives no further commission from that property unless it is re-listed through their referral link in a subsequent season.</li>
                <li>The earning window is suspended during any period in which the property is suspended by the platform. The window does not resume upon reinstatement — the expired days are not recovered.</li>
                <li>Commission on completed bookings (where the Renter has checked in) accrues at the Broker's applicable tier rate applied to the gross booking value, as described in this clause.</li>
                <li>Where a booking is cancelled prior to check-in and the Renter is entitled to a full refund, no commission is earned by the Broker on that booking.</li>
                <li>Where a booking is cancelled prior to check-in and a non-refunded amount is retained (i.e., the Renter does not receive a full refund), the Broker shall receive a commission calculated at their applicable tier rate applied to the total non-refunded amount, in the same manner as commissions on completed bookings. The Owner retains eighty-five percent (85%) of the non-refunded amount, the Broker receives their tier rate percentage (2%–5%) of the total non-refunded amount, and the Platform retains the remainder (10%–13% depending on the Broker's tier), as described in Clause 2.2 (Distribution of Non-Refunded Amounts).</li>
              </ul>
            </div>

            {/* Article 4.4 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 4.4. Broker Tier System and Commission Rates
              </h3>
              <p className="text-sm leading-relaxed text-[#5E6470]">
                The Broker Tier determines the commission percentage applicable to all active earning windows at the moment of each payout. Tier is assessed on the basis of total verified properties listed through the Broker's referral link within the current season.
              </p>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Tier 1 — Sahely Partner: applicable where the Broker has listed between one (1) and fourteen (14) verified properties in the current season. Commission rate: two percent (2%) of gross booking value.</li>
                <li>Tier 2 — Sahely Silver Partner: applicable where the Broker has listed between fifteen (15) and thirty-nine (39) verified properties in the current season. Commission rate: three percent (3%) of gross booking value.</li>
                <li>Tier 3 — Sahely Gold Partner: applicable where the Broker has listed between forty (40) and ninety-nine (99) verified properties in the current season. Commission rate: four percent (4%) of gross booking value.</li>
                <li>Tier 4 — Sahely Elite Partner: applicable where the Broker has listed one hundred (100) or more verified properties in the current season. Commission rate: five percent (5%) of gross booking value.</li>
                <li>Tier upgrades are applied retroactively. Upon crossing a tier threshold, the new commission rate applies immediately to all active earning windows, including those already in progress. Previously processed payouts are not recalculated.</li>
                <li>Tier assessment is reset at the commencement of each new season. No tier status carries over between seasons.</li>
              </ul>
            </div>

            {/* Article 4.5 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 4.5. What Constitutes a Verified Property
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>Only verified properties count toward the Broker's tier calculation. A property is deemed verified only upon satisfaction of all of the following conditions: (a) the listing owner has completed full identity verification; (b) the smart lock has been installed and activated within three (3) days of signing the Owner Agreement; (c) platform-approved professional photography has been completed; (d) the platform's physical property inspection has been conducted and passed; and (e) the listing has been published and made live on the platform.</li>
                <li>A property that is submitted but not yet published, or that fails the inspection, does not count toward the Broker's tier.</li>
                <li>A property that is subsequently suspended or removed by the platform after being counted does not lose its contribution to the Broker's tier count, provided it was verified at the time of listing.</li>
              </ul>
            </div>

            {/* Article 4.6 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 4.6. Payment of Broker Commission
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>All commission entitlements are credited to the Broker's in-app wallet within forty-eight (48) hours of the triggering Renter's confirmed check-in.</li>
                <li>Commission is paid from the Broker's wallet. The Broker may at any time request a cash-out of their wallet balance to their registered withdrawal method (Instapay number, bank account IBAN, or registered mobile wallet), subject to a minimum cash-out of EGP 200.</li>
                <li>Cash-out requests are processed within twenty-four (24) hours of submission. Requests to bank accounts are processed within one (1) to two (2) business days.</li>
                <li>The platform does not pay commission by cash or cheque under any circumstances.</li>
                <li>The Broker is solely responsible for the accuracy of their registered withdrawal details. The platform bears no liability for commissions transferred to an incorrect account provided by the Broker.</li>
              </ul>
            </div>

            {/* Article 4.7 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 4.7. The Five Percent Commission Cap
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>The total referral and commission payout on any single booking is capped at five percent (5%) of the gross booking value. This cap applies to the combined total of all broker commission and renter referral payments attributable to any one booking.</li>
                <li>Where both a Broker commission and a renter referral credit apply to the same booking, priority is given to the Broker. The Broker's commission is paid first, up to the full five percent (5%) cap. The renter referral credit receives the remainder of the five percent (5%) cap after the Broker's entitlement has been satisfied. If the Broker's commission alone equals five percent (5%), no renter referral credit is paid for that booking.</li>
                <li>The five percent (5%) cap is assessed per individual booking and is not cumulative across multiple bookings.</li>
              </ul>
            </div>

            {/* Article 4.8 */}
            <div className="space-y-4">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 4.8. Broker Tier Perks and Status Benefits
              </h3>

              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-[#1B2A41]">Sahely Partner (Tier 1)</h4>
                <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1 text-[#5E6470]">
                  <li>Partner badge displayed on the Broker's platform profile.</li>
                  <li>Full access to the Broker dashboard, including earnings analytics and tier progress tracker.</li>
                  <li>Priority email support from the platform team.</li>
                </ul>
              </div>

              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-[#1B2A41]">Sahely Silver Partner (Tier 2)</h4>
                <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1 text-[#5E6470]">
                  <li>All Tier 1 benefits.</li>
                  <li>One (1) complimentary personal stay of up to two (2) nights at any listed property per season, subject to availability at the platform's sole discretion.</li>
                  <li>Invitation to the Sahely end-of-season partner gathering.</li>
                  <li>Dedicated WhatsApp support line with a direct contact at the platform.</li>
                  <li>Physical Sahely Silver Partner card, delivered upon first reaching Tier 2.</li>
                </ul>
              </div>

              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-[#1B2A41]">Sahely Gold Partner (Tier 3)</h4>
                <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1 text-[#5E6470]">
                  <li>All Tier 2 benefits.</li>
                  <li>Two (2) complimentary personal stays of up to two (2) nights each at any listed property per season, subject to availability.</li>
                  <li>Full season beach access pass at partner compounds, where available and subject to compound capacity restrictions.</li>
                  <li>VIP invitation to the Sahely exclusive season launch event.</li>
                  <li>Featured listing designation: "Verified Sahely Gold Partner" — displayed on all listings the Broker has sourced.</li>
                  <li>Physical Sahely Gold Partner card and branded welcome kit.</li>
                </ul>
              </div>

              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-[#1B2A41]">Sahely Elite Partner (Tier 4)</h4>
                <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1 text-[#5E6470]">
                  <li>All Tier 3 benefits.</li>
                  <li>Three (3) complimentary personal stays of up to three (3) nights each at any listed property per season, subject to availability.</li>
                  <li>Full season beach access pass at all partner compounds.</li>
                  <li>Named recognition on the platform and on Sahely's official social media accounts as a founding Elite Partner.</li>
                  <li>Private end-of-season dinner with the Sahely founding team.</li>
                  <li>Early access to new platform features and products prior to public release.</li>
                  <li>Informal advisory designation — the Broker's views may be sought in connection with platform decisions affecting brokers, subject to confidentiality obligations.</li>
                  <li>Co-branded listing designation: "Properties sourced by [Broker Name], Sahely Elite Partner."</li>
                  <li>Physical Sahely Elite Partner plaque and premium branded kit.</li>
                  <li>All perks are provided at the platform's sole discretion. No perk constitutes a contractual entitlement capable of giving rise to a claim for financial compensation in the event it is not fulfilled.</li>
                </ul>
              </div>
            </div>

            {/* Article 4.9 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 4.9. Dual Role — Broker as Renter
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>A registered Broker may simultaneously use the Sahely platform as a Renter, within the same account, through the role-switching function in the application.</li>
                <li>When acting in the capacity of a Renter, the Broker is subject in full to the Renter Terms and Conditions set out in Section 2 of this document.</li>
                <li>A Broker may not refer themselves as a Renter through their own referral link, nor may they attribute a booking they complete as a Renter to their own broker account for commission purposes.</li>
                <li>No conflict of interest, reduced rate, or preferential treatment shall be extended to a Broker acting in the capacity of a Renter, except where the Broker is redeeming a complimentary stay perk to which they are entitled under Article 4.8.</li>
              </ul>
            </div>

            {/* Article 4.10 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 4.10. Prohibited Conduct
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>A Broker may not solicit, incentivise, or facilitate the submission of false, misleading, or uninspected properties to the platform through their referral link for the purpose of inflating their tier count.</li>
                <li>A Broker may not share, sell, assign, or distribute their referral link to a third party for the purpose of having that party claim attribution on their behalf.</li>
                <li>A Broker may not make representations to prospective property owners regarding platform commission rates, features, or terms that differ from those set out in this document or communicated by the platform.</li>
                <li>A Broker may not solicit or accept side payments from property owners in connection with listings facilitated through the platform.</li>
                <li>A Broker may not conduct any activity designed to manipulate, reverse-engineer, or circumvent the platform's attribution or commission calculation systems.</li>
                <li>Any of the foregoing shall result in immediate and permanent removal from the platform, forfeiture of all accrued and pending commissions, and may be referred to the relevant Egyptian legal authorities.</li>
              </ul>
            </div>

            {/* Article 4.11 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 4.11. Suspension and Termination of Broker Status
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>The platform may suspend a Broker Account at any time where there is a reasonable basis to suspect prohibited conduct, fraudulent activity, or a breach of these terms.</li>
                <li>During a period of suspension, no commission accrues. Earning windows do not pause — they continue to count down and may expire during the suspension period.</li>
                <li>Upon confirmation of a breach, the platform may permanently terminate the Broker Account, forfeit all accrued and unclaimed commission balances, and remove all tier status and perks.</li>
                <li>A Broker who voluntarily deactivates their account forfeits all pending commission that has not yet been paid out.</li>
                <li>The platform may also terminate the Broker program in its entirety, in which case all Brokers will receive thirty (30) days' written notice and any accrued commission already credited to their wallet will be released for cash-out within that period.</li>
              </ul>
            </div>

            {/* Article 4.12 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 4.12. Confidentiality
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>The Broker undertakes to maintain strict confidentiality regarding the platform's internal commission structures, tier thresholds, operational procedures, and any information received in connection with their Elite Partner advisory designation.</li>
                <li>The Broker may not disclose, publish, or distribute any such information without the prior written consent of the platform.</li>
                <li>Breach of this confidentiality obligation constitutes a material breach of these terms and grounds for immediate termination and potential legal action.</li>
              </ul>
            </div>

            {/* Article 4.13 */}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1B2A41]">
                Article 4.13. Governing Law
              </h3>
              <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1.5 text-[#5E6470]">
                <li>These Broker Terms are governed by the laws of the Arab Republic of Egypt.</li>
                <li>Registration as a Broker constitutes full and unconditional acceptance of all terms contained in this Section and in Section 3 of this document.</li>
                <li>Any legal proceedings arising from these Broker Terms must be filed before the competent Egyptian courts.</li>
              </ul>
            </div>
          </section>

          {/* Bottom Footer Callout */}
          <div className="pt-8 border-t border-gray-200 text-center space-y-3">
            <p className="text-xs font-bold text-[#C5A572] uppercase tracking-widest">
              — END OF DOCUMENT —
            </p>
            <p className="text-xs text-[#9CA3AF]">
              Sahely Luxury North Coast Platform · All Rights Reserved
            </p>
            <div className="pt-2">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1B2A41] text-white text-xs font-semibold hover:bg-[#1B2A41]/90 transition-all"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Return to Sign Up
              </Link>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
