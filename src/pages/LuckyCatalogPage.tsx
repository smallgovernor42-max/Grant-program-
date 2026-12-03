import {Check, Search, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {BotanicalVisual} from '../components/BotanicalVisual';
import {CATALOG_ITEMS, type ProductItem} from '../data/luckyShrubData';

interface LuckyCatalogPageProps {
  onAddToBag: (product: ProductItem) => void;
}

const CATEGORIES: Array<'All' | ProductItem['category']> = [
  'All',
  'Terrariums',
  'Rare Plants',
  'Planters & Decor',
  'Design Services',
];

export function LuckyCatalogPage({onAddToBag}: LuckyCatalogPageProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<'All' | ProductItem['category']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [detailProduct, setDetailProduct] = useState<ProductItem | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleAdd = (product: ProductItem) => {
    onAddToBag(product);
    setAddedId(product.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === product.id ? null : prev));
    }, 1200);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 sm:pt-12 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <div className="flex items-center gap-2 text-xs text-[#4C5E56]">
          <span>Lucky Shrub Catalog</span>
          <span aria-hidden="true">·</span>
          <span>Studio Pickup &amp; Local Delivery</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#13201B]">
          Shop &amp; Botanical Services
        </h1>
        <p className="text-sm sm:text-base text-[#4C5E56] leading-relaxed">
          Hand-built glass terrariums, acclimated collector foliage, steel wall planters, and
          tailored greenery design for homes and cafes.
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#DCE4DF]">
        <div
          role="tablist"
          aria-label="Product categories"
          className="flex flex-wrap items-center gap-1 p-1 bg-[#EFF4F1] rounded-lg"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-white text-[#13201B] shadow-xs font-semibold'
                    : 'text-[#4C5E56] hover:text-[#13201B]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7E75]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search plants, kits, or services..."
            aria-label="Search shop catalog"
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#DCE4DF] bg-white text-sm text-[#13201B] placeholder:text-[#6B7E75] focus:border-[#0E7C6B] focus:outline-none"
          />
        </div>
      </div>

      {/* Product Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-[#DCE4DF] bg-white py-14 px-6 text-center space-y-3">
          <p className="text-base font-semibold text-[#13201B]">
            No items match &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="text-xs text-[#4C5E56]">
            Try clearing your search or switching to All categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="mt-1 px-4 py-2 rounded-lg bg-[#0E7C6B] text-white text-xs font-semibold hover:bg-[#0B6355]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const added = addedId === item.id;
            return (
              <article
                key={item.id}
                className="rounded-2xl border border-[#DCE4DF] bg-white p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform duration-150"
              >
                <div className="space-y-4">
                  <BotanicalVisual kind={item.visualKind} />
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-[#6B7E75]">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#0E7C6B] font-medium">{item.availability}</span>
                    </div>
                    <h2 className="text-base font-bold text-[#13201B]">{item.name}</h2>
                    <p className="text-xs text-[#6B7E75]">{item.dimensions}</p>
                    <p className="text-sm text-[#4C5E56] leading-relaxed">{item.description}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EDF2EF] flex items-center justify-between gap-2">
                  <span className="font-mono text-base font-bold tabular-nums text-[#13201B]">
                    ${item.price.toFixed(2)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDetailProduct(item)}
                      className="min-h-[40px] px-3 py-2 rounded-lg border border-[#DCE4DF] text-xs font-semibold text-[#13201B] hover:bg-[#F2F6F4] whitespace-nowrap"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdd(item)}
                      className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        added
                          ? 'bg-[#EEF6F3] text-[#0E7C6B] border border-[#B5DFD2]'
                          : 'bg-[#0E7C6B] text-white hover:bg-[#0B6355]'
                      }`}
                    >
                      {added ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Added</span>
                        </>
                      ) : (
                        <span>Add to Bag</span>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Product Detail Modal */}
      {detailProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={detailProduct.name}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#13201B]/45 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#DCE4DF] bg-white p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#6B7E75]">
                  <span>{detailProduct.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#0E7C6B] font-medium">{detailProduct.availability}</span>
                </div>
                <h3 className="mt-1 font-display text-xl font-bold text-[#13201B]">
                  {detailProduct.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                aria-label="Close product details"
                className="h-9 w-9 rounded-lg flex items-center justify-center text-[#4C5E56] hover:bg-[#F2F6F4]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <BotanicalVisual kind={detailProduct.visualKind} />

            <div className="space-y-3 text-sm text-[#4C5E56]">
              <p className="leading-relaxed">{detailProduct.description}</p>
              <div className="rounded-xl bg-[#FAFBF9] border border-[#EDF2EF] p-3.5 space-y-1 text-xs">
                <p>
                  <strong className="text-[#13201B]">Specifications:</strong>{' '}
                  {detailProduct.dimensions}
                </p>
                <p>
                  <strong className="text-[#13201B]">Care Guide:</strong> {detailProduct.careNote}
                </p>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <span className="font-mono text-xl font-bold tabular-nums text-[#13201B]">
                ${detailProduct.price.toFixed(2)}
              </span>
              <button
                type="button"
                onClick={() => {
                  handleAdd(detailProduct);
                  setDetailProduct(null);
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0E7C6B] text-white text-xs font-semibold hover:bg-[#0B6355]"
              >
                Add to Bag
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
