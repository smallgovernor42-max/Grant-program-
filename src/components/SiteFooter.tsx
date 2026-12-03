import type {LuckyPageId} from '../data/luckyShrubData';

interface SiteFooterProps {
  onSelectPage: (page: LuckyPageId) => void;
}

export function SiteFooter({onSelectPage}: SiteFooterProps) {
  const go = (page: LuckyPageId) => {
    onSelectPage(page);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <footer className="mt-16 border-t border-[#DCE4DF] bg-white">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row md:items-start justify-between gap-8">
        <div className="max-w-sm space-y-2">
          <p className="font-display text-lg font-bold text-[#0E7C6B]">Lucky Shrub</p>
          <p className="text-sm text-[#4C5E56] leading-relaxed">
            Indoor glass gardens, rare botanical specimens, architectural planters, and connected
            social storefront operations.
          </p>
          <p className="text-xs text-[#6B7E75] pt-1">
            Studio Hours: Tue–Sun · 9:00 AM – 6:00 PM
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-xs">
          <div className="space-y-2">
            <p className="font-semibold text-[#13201B]">Pages</p>
            <div className="flex flex-col items-start gap-1.5 text-[#4C5E56]">
              <button type="button" onClick={() => go('home')} className="hover:text-[#0E7C6B] hover:underline">
                Home
              </button>
              <button type="button" onClick={() => go('shop')} className="hover:text-[#0E7C6B] hover:underline">
                Shop &amp; Services
              </button>
              <button type="button" onClick={() => go('hub')} className="hover:text-[#0E7C6B] hover:underline">
                Marketing Hub
              </button>
              <button type="button" onClick={() => go('contact')} className="hover:text-[#0E7C6B] hover:underline">
                Contact
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-[#13201B]">Channels</p>
            <div className="flex flex-col items-start gap-1.5 text-[#4C5E56]">
              <span>Facebook · 320 followers</span>
              <span>Instagram · 500 followers</span>
              <span>WhatsApp Business</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-[#13201B]">Featured</p>
            <div className="flex flex-col items-start gap-1.5 text-[#4C5E56]">
              <span>Glass Terrariums</span>
              <span>Rare Variegated Drops</span>
              <span>Studio Design Consults</span>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[#EDF2EF] px-4 sm:px-6 py-4">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#6B7E75]">
          <span>© {new Date().getFullYear()} Lucky Shrub Botanical Studio</span>
          <span>Tucson Studio · Pickup &amp; Local Delivery Available</span>
        </div>
      </div>
    </footer>
  );
}
