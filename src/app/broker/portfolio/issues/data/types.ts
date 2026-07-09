export interface BrokerIssueDetail {
  id: string;
  title: string;
  image: string;
  propertyType: string;
  location: string;
  referralCode: string;
  ownerName: string;
  issueTitle: string;
  flaggedBy: string;
  flaggedDate: string;
  checklist: string[];
  aiInsight: string;
  whyNotListedTitle: string;
  whyNotListedText: string;
  status: string;
  reReviewEta: string;
}
