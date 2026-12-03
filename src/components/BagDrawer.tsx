import {CheckCircle2, Minus, Plus, Trash2, X} from 'lucide-react';
import {useState} from 'react';
import type {ProductItem} from '../data/luckyShrubData';

export interface BagLineItem {
  product: ProductItem;
  quantity: number;
}

interface BagDrawerProps {
  open: boolean;
  onClose: () => void;
  items: BagLineItem[];
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearBag: () => void;
}

export function BagDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}: BagDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderError, setOrderError] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  if (!open) return null;

  const subtotal = items.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError(null);
    if (items.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim()) {
      setOrderError('Enter your full name and phone number to reserve your order.');
      return;
    }
    const orderCode = `LS-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmedRef(orderCode);
    onClearBag();
    setCustomerName('');
    setCustomerPhone('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="fixed inset-0 bg-[#13201B]/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md bg-white h-full border-l border-[#DCE4DF] flex flex-col shadow-2xl">
        <div className="h-16 px-5 border-b border-[#DCE4DF] flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#13201B]">Your Bag</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="h-10 w-10 rounded-lg flex items-center justify-center text-[#4C5E56] hover:bg-[#F2F6F4]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {confirmedRef && items.length === 0 && (
            <div className="rounded-xl border border-[#B5DFD2] bg-[#EEF6F3] p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-[#0E7C6B] font-semibold text-sm">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Order Reservation #{confirmedRef} Confirmed</span>
              </div>
              <p className="text-xs text-[#2B433B] leading-relaxed">
                Our studio team will follow up via WhatsApp or phone to finalize pickup or local
                delivery timing.
              </p>
            </div>
          )}

          {items.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm font-semibold text-[#13201B]">Your bag is empty</p>
              <p className="text-xs text-[#6B7E75]">
                Add a glass terrarium, rare plant, or design service from Shop &amp; Services.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#EDF2EF]">
              {items.map(({product, quantity}) => (
                <li key={product.id} className="py-4 first:pt-0 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#13201B]">{product.name}</p>
                      <p className="text-xs text-[#6B7E75]">{product.category}</p>
                    </div>
                    <p className="font-mono text-sm font-semibold tabular-nums text-[#13201B]">
                      ${(product.price * quantity).toFixed(2)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#DCE4DF] rounded-lg">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, -1)}
                        aria-label={`Decrease quantity of ${product.name}`}
                        className="h-9 w-9 flex items-center justify-center text-[#4C5E56] hover:bg-[#F2F6F4]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-3 text-xs font-mono font-semibold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, 1)}
                        aria-label={`Increase quantity of ${product.name}`}
                        className="h-9 w-9 flex items-center justify-center text-[#4C5E56] hover:bg-[#F2F6F4]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      aria-label={`Remove ${product.name}`}
                      className="h-9 w-9 flex items-center justify-center rounded-lg text-[#6B7E75] hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <form onSubmit={handleSubmitOrder} className="border-t border-[#DCE4DF] p-5 bg-[#FAFBF9] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-[#4C5E56]">Estimated Total</span>
              <span className="font-mono text-lg font-bold tabular-nums text-[#13201B]">
                ${subtotal.toFixed(2)}
              </span>
            </div>

            {orderError && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {orderError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                placeholder="Your Full Name"
                aria-label="Your full name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="h-10 px-3 rounded-lg border border-[#DCE4DF] bg-white text-xs text-[#13201B] focus:border-[#0E7C6B] focus:outline-none"
              />
              <input
                type="tel"
                required
                placeholder="Phone or WhatsApp"
                aria-label="Phone or WhatsApp"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="h-10 px-3 rounded-lg border border-[#DCE4DF] bg-white text-xs text-[#13201B] focus:border-[#0E7C6B] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-lg bg-[#0E7C6B] text-white text-xs font-semibold hover:bg-[#0B6355] transition-colors"
            >
              Reserve Order for Studio Pickup / Delivery
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
