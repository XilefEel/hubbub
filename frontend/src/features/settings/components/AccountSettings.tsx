import AvatarSection from "./AvatarSection";
import AccountDetailsSection from "./AccountDetailsSection";
import BioSection from "./BioSection";
import BannerColorSection from "./BannerColorSection";
import DeleteAccountSection from "./DeleteAccountSection";

export default function AccountSettings() {
  return (
    <div
      style={{ scrollbarGutter: "stable" }}
      className="flex flex-col gap-6 overflow-y-auto"
    >
      <h3 className="font-semibold">Account</h3>

      <AvatarSection />
      <AccountDetailsSection />

      <div className="w-full border-t" />

      <BioSection />
      <BannerColorSection />

      <div className="w-full border-t" />

      <DeleteAccountSection />
    </div>
  );
}
