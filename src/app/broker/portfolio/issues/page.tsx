import Navbar from "@/src/components/shared/Navbar";
import { ProfileProvider } from "@/src/features/hooks/useProfile";
import { MOCK_BROKER_ISSUES } from "./data/mockIssueData";
import { IssueHeader } from "./components/IssueHeader";
import { IssueAlertBanner } from "./components/IssueAlertBanner";
import { IssuePropertyCard } from "./components/IssuePropertyCard";
import { IssueChecklist } from "./components/IssueChecklist";
import { IssueAIInsight } from "./components/IssueAIInsight";
import { IssueWhyNotListed } from "./components/IssueWhyNotListed";
import { IssueStatsRow } from "./components/IssueStatsRow";
import { IssueContactBanner } from "./components/IssueContactBanner";
import BrokerSidebar from "@/src/components/layout/BrokerSidebar/brokersidebar";

export default function BrokerIssuePage() {
  const issue = MOCK_BROKER_ISSUES[0];

  return (
    <ProfileProvider>
      <div className="min-h-screen flex bg-[#F5F0E8]">
        <BrokerSidebar />

        <main className="flex-1 flex flex-col min-w-0 pt-16 md:pt-0 md:ml-[260px]">
          <Navbar />

          <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5 max-w-full w-full">
            <div className="mx-auto max-w-full">
              <IssueHeader />

              {!issue ? (
                <p className="py-10 text-center text-sm text-[#9CA3AF]">Issue not found.</p>
              ) : (
                <>
                  <IssueAlertBanner
                    title={issue.issueTitle}
                    flaggedBy={issue.flaggedBy}
                    flaggedDate={issue.flaggedDate}
                  />

                  <IssuePropertyCard
                    title={issue.title}
                    image={issue.image}
                    propertyType={issue.propertyType}
                    location={issue.location}
                    referralCode={issue.referralCode}
                  />

                  <IssueChecklist items={issue.checklist} />

                  <IssueAIInsight text={issue.aiInsight} />

                  <IssueWhyNotListed
                    title={issue.whyNotListedTitle}
                    text={issue.whyNotListedText}
                  />

                  <IssueStatsRow
                    status={issue.status}
                    flaggedDate={issue.flaggedDate}
                    reReviewEta={issue.reReviewEta}
                  />

                  <IssueContactBanner ownerName={issue.ownerName} />
                </>
              )}
            </div>
          </div>
        </main>
      </div>
    </ProfileProvider>
  );
}
