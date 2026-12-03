import {useMemo, useState} from 'react';
import {BagDrawer, type BagLineItem} from './components/BagDrawer';
import {SiteFooter} from './components/SiteFooter';
import {SiteHeader} from './components/SiteHeader';
import type {LuckyPageId, ProductItem} from './data/luckyShrubData';
import {LuckyCatalogPage} from './pages/LuckyCatalogPage';
import {LuckyContactPage} from './pages/LuckyContactPage';
import {LuckyHomePage} from './pages/LuckyHomePage';
import {LuckyHubPage} from './pages/LuckyHubPage';

export default function App() {
  const [activePage, setActivePage] = useState<LuckyPageId>('home');
  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState<BagLineItem[]>([]);

  const totalBagCount = useMemo(
    () => bagItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [bagItems]
  );

  const handleAddToBag = (product: ProductItem) => {
    setBagItems((prev) => {
      const existing = prev.find((entry) => entry.product.id === product.id);
      if (existing) {
        return prev.map((entry) =>
          entry.product.id === product.id
            ? {...entry, quantity: entry.quantity + 1}
            : entry
        );
      }
      return [...prev, {product, quantity: 1}];
    });
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((entry) =>
          entry.product.id === productId
            ? {...entry, quantity: entry.quantity + delta}
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setBagItems((prev) => prev.filter((entry) => entry.product.id !== productId));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFBF9] text-[#13201B]">
      <SiteHeader
        activePage={activePage}
        onSelectPage={setActivePage}
        bagCount={totalBagCount}
        onOpenBag={() => setBagOpen(true)}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <LuckyHomePage
            onNavigate={setActivePage}
            onAddToBag={handleAddToBag}
          />
        )}

        {activePage === 'shop' && (
          <LuckyCatalogPage onAddToBag={handleAddToBag} />
        )}

        {activePage === 'hub' && <LuckyHubPage />}

        {activePage === 'contact' && <LuckyContactPage />}
      </main>

      <SiteFooter onSelectPage={setActivePage} />

      <BagDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        items={bagItems}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setBagItems([])}
      />
    </div>
  );
}
