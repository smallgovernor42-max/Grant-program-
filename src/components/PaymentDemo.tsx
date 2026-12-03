import {useState} from 'react';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Landmark,
  Menu,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {Applicant} from '../types/applicant';

type DemoPaymentMethod =
  | 'Demo Card'
  | 'Demo Bank Transfer'
  | 'Demo Pay.gov Reference'
  | 'No Payment Required';

interface PaymentMethodOption {
  id: DemoPaymentMethod;
  title: string;
  description: string;
  icon: typeof CreditCard;
}

const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'Demo Card',
    title: 'Demo Card',
    description: 'Simulates a card verification step with zero charge ($0.00).',
    icon: CreditCard,
  },
  {
    id: 'Demo Bank Transfer',
    title: 'Demo Bank Transfer',
    description: 'Simulates an ACH routing check without real account data.',
    icon: Building2,
  },
  {
    id: 'Demo Pay.gov Reference',
    title: 'Demo Pay.gov Reference',
    description: 'Generates a fictional reference number for walkthrough purposes.',
    icon: Landmark,
  },
  {
    id: 'No Payment Required',
    title: 'No Payment Required',
    description: 'Confirms standard grant workflow where zero payment is collected.',
    icon: ShieldCheck,
  },
];

interface PaymentDemoProps {
  applicants: Applicant[];
  selectedApplicantId: string;
  onSelectApplicant: (applicantId: string) => void;
  onOpenMobileNav: () => void;
}

function createDemoReference(): string {
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `DEMO-PAY-${digits}`;
}

export function PaymentDemo({
  applicants,
  selectedApplicantId,
  onSelectApplicant,
  onOpenMobileNav,
}: PaymentDemoProps) {
  const [selectedMethod, setSelectedMethod] =
    useState<DemoPaymentMethod>('No Payment Required');
  const [referenceCode, setReferenceCode] = useState<string | null>(null);
  const [completedMethod, setCompletedMethod] =
    useState<DemoPaymentMethod | null>(null);

  const selectedApplicant =
    applicants.find((a) => a.id === selectedApplicantId) ?? applicants[0];

  const handleSelectMethod = (method: DemoPaymentMethod) => {
    setSelectedMethod(method);
    setReferenceCode(createDemoReference());
    setCompletedMethod(method);
  };

  const handleRunSimulation = () => {
    setReferenceCode(createDemoReference());
    setCompletedMethod(selectedMethod);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-y-auto gc-scroll">
      <header className="h-16 px-4 sm:px-6 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="min-[760px]:hidden inline-flex items-center justify-center h-11 w-11 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">
              Payment Demonstration
            </h1>
            <p className="text-xs text-slate-500">
              Non-transactional simulation screen · Community Innovation Grant — DEMO
            </p>
          </div>
        </div>
      </header>

      <main className="p-4 sm:p-6 max-w-4xl w-full mx-auto space-y-6">
        {/* Prominent Demo Notice */}
        <div
          role="region"
          aria-label="Demo payment notice"
          className="rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold tracking-tight text-amber-950">
                DEMO PAYMENT — NO REAL MONEY WILL BE CHARGED
              </p>
              <p className="mt-0.5 text-xs text-amber-900">
                GrantConnect never charges application fees, taxes, or clearance fees.
                This screen exists solely for demonstration walkthroughs.
              </p>
            </div>
          </div>
          <div className="sm:text-right shrink-0">
            <p className="text-[11px] font-medium text-amber-800">Amount</p>
            <p className="text-2xl font-bold text-amber-950 font-mono tabular-nums">
              $0.00
            </p>
          </div>
        </div>

        {/* Summary Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <label
                htmlFor="demo-applicant-select"
                className="block text-xs font-medium text-slate-500"
              >
                Demonstration Applicant Record
              </label>
              <select
                id="demo-applicant-select"
                value={selectedApplicant?.id ?? ''}
                onChange={(e) => onSelectApplicant(e.target.value)}
                className="mt-1.5 h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {applicants.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.name} — {app.organization}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:text-right">
              <p className="text-xs text-slate-500">Program</p>
              <p className="text-sm font-semibold text-slate-900">
                Community Innovation Grant — DEMO
              </p>
              <p className="text-xs text-slate-500 tabular-nums">
                Charge Amount: $0.00 · Status: Demo Program
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Select a Demonstration Method
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Choosing any method below generates a fictional reference number with $0.00 processed.
            </p>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_METHODS.map((method) => {
                const Icon = method.icon;
                const isSelected = selectedMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => handleSelectMethod(method.id)}
                    aria-pressed={isSelected}
                    className={`text-left rounded-xl border p-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900">
                          {method.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                          {method.description}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              No card numbers, bank logins, or PINs are collected.
            </p>
            <button
              type="button"
              onClick={handleRunSimulation}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Sparkles className="h-4 w-4" />
              <span>Run $0.00 Simulation</span>
            </button>
          </div>
        </div>

        {/* Simulation Result */}
        {referenceCode && completedMethod && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-emerald-950">
                  Simulation completed successfully. No real payment was processed.
                </p>
                <p className="mt-1 text-xs text-emerald-900">
                  Method: {completedMethod} · Applicant: {selectedApplicant?.name} · Amount: $0.00
                </p>
              </div>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-white px-3.5 py-2 shrink-0">
              <p className="text-[11px] text-slate-500">Demo Reference</p>
              <p className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                {referenceCode}
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
