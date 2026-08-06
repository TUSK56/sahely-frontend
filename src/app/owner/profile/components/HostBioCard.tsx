import SocialLinks from "@/src/app/renter/profile/components/SocialLinks";

interface HostBioCardProps {
  bio: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  facebookUrl?: string;
  onAddSocial?: () => void;
}

export default function HostBioCard({
  bio,
  instagramUrl,
  tiktokUrl,
  facebookUrl,
  onAddSocial,
}: HostBioCardProps) {
  const hasSocialLinks = Boolean(instagramUrl || tiktokUrl || facebookUrl);

  return (
    <div className="bg-white rounded-2xl border border-[#EDEBE6] p-5 max-w-lg">
      <p className="text-[#5E6470] text-xs leading-relaxed">
        {bio || "Tell guests a bit about yourself as a host."}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {hasSocialLinks ? (
          <SocialLinks
            instagramUrl={instagramUrl}
            tiktokUrl={tiktokUrl}
            facebookUrl={facebookUrl}
          />
        ) : (
          onAddSocial && (
            <button
              type="button"
              onClick={onAddSocial}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F0E2CF] bg-[#F8F1E8] px-3 py-1.5 text-[11px] font-medium text-[#C5A572]"
            >
              Add social
            </button>
          )
        )}
      </div>
    </div>
  );
}
