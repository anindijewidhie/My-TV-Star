import React, { useState } from 'react';
import { FourColorBar } from './FourColorBar';
import {
  Building2,
  CreditCard,
  SmartphoneNfc,
  QrCode,
  ExternalLink,
  Briefcase,
  CheckCircle2,
  X,
  MousePointer2,
  Zap,
  Coins,
  Activity,
  Signal,
  ShieldCheck,
  Trophy,
  Star,
} from 'lucide-react';

interface DonationViewProps {
  onReturnHome: () => void;
  returnLabel?: string;
  themeStyle: any;
  producerId: string;
}

export const DonationView: React.FC<DonationViewProps> = ({
  onReturnHome,
  returnLabel = 'Return To Talent Hub',
  themeStyle,
  producerId,
}) => {
  const [selectedTier, setSelectedTier] = useState<any>(null);
  const [customAmountInput, setCustomAmountInput] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const tiers = [
    { amount: '1 USD', icon: Zap, hoverBg: 'hover:bg-[#FF00FF] hover:text-[#0D0D12]' },
    { amount: '2 USD', icon: Coins, hoverBg: 'hover:bg-[#0068D6] hover:text-white' },
    { amount: '5 USD', icon: Activity, hoverBg: 'hover:bg-[#00E038] hover:text-[#0D0D12]' },
    { amount: '10 USD', icon: Signal, hoverBg: 'hover:bg-[#FF8000] hover:text-[#0D0D12]' },
    { amount: '20 USD', icon: ShieldCheck, hoverBg: 'hover:bg-[#FF00FF] hover:text-[#0D0D12]' },
    { amount: '50 USD', icon: Trophy, hoverBg: 'hover:bg-[#0068D6] hover:text-white' },
    { amount: '100 USD', icon: Star, hoverBg: 'hover:bg-[#00E038] hover:text-[#0D0D12]' },
  ];

  return (
    <main
      className={`max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-8 sm:py-12 font-sans ${themeStyle.text}`}
    >
      <section className="mb-8 sm:mb-12 text-center space-y-3">
        <p className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#B800B8] dark:text-[#FF5CFF]">
          mytvstar.id · Sister Game of My Party World
        </p>
        <h1 className="font-brand text-4xl sm:text-6xl md:text-7xl tracking-tight leading-none uppercase">
          Network Support
        </h1>
        <p className="text-sm md:text-base opacity-75 max-w-2xl mx-auto">
          Fuel the online social studio servers powering{' '}
          <strong className="font-bold">My TV Star</strong> (mytvstar.id), sister game of{' '}
          <strong className="font-bold">My Party World</strong>. Supports international transfers,
          digital wallets, and community grants.
        </p>
      </section>

      {/* Tiers Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8 sm:mb-12">
        {tiers.map((tier, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setSelectedTier(tier)}
            className={`min-h-[104px] p-5 sm:p-7 rounded-2xl border border-[#0D0D12]/12 dark:border-white/15 flex flex-col items-center justify-center gap-2.5 transition-colors zepeto-card cn-press ${tier.hoverBg}`}
          >
            <tier.icon className="w-6 h-6 sm:w-7 sm:h-7" />
            <span className="font-bebas text-2xl sm:text-3xl tabular-nums">{tier.amount}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => setSelectedTier({ isCustom: true, amount: '' })}
          className="min-h-[104px] p-5 sm:p-7 rounded-2xl border border-[#0D0D12]/20 bg-[#FF8000] text-[#0D0D12] flex flex-col items-center justify-center gap-2.5 hover:bg-[#FF00FF] transition-colors cn-shadow-sm cn-press"
        >
          <MousePointer2 className="w-6 h-6 sm:w-7 sm:h-7" />
          <span className="font-bebas text-2xl sm:text-3xl">Custom</span>
        </button>
      </div>

      {/* Main Payment Terminals */}
      <div className="rounded-3xl border border-[#0D0D12]/12 dark:border-white/15 overflow-hidden mb-8 sm:mb-12 zepeto-card">
        <FourColorBar heightClass="h-2" />
        <div className="p-5 sm:p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start">
          <div className="space-y-6 sm:space-y-8 min-w-0">
            <div className="flex items-center gap-3 sm:gap-4">
              <QrCode className="w-8 h-8 sm:w-9 sm:h-9 text-[#B800B8] dark:text-[#FF5CFF] shrink-0" />
              <h2 className="font-bebas text-3xl sm:text-5xl tracking-tight leading-none">
                Payment Gateway
              </h2>
            </div>

            <div className="space-y-4 sm:space-y-5">
              <div className="p-4 rounded-2xl bg-zinc-50/90 dark:bg-[#0B0912]/65 space-y-1.5">
                <span className="text-xs font-bold opacity-60 uppercase tracking-wider block">
                  Bank Jago Direct (Global)
                </span>
                <div className="flex items-center gap-3 min-w-0">
                  <Building2 className="w-6 h-6 sm:w-7 sm:h-7 text-[#C25600] dark:text-[#FF9E3D] shrink-0" />
                  <span className="font-bebas text-2xl sm:text-3xl tracking-wider tabular-nums truncate">
                    107863277869
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50/90 dark:bg-[#0B0912]/65 space-y-1.5">
                <span className="text-xs font-bold opacity-60 uppercase tracking-wider block">
                  PayPal (Instant Sync)
                </span>
                <a
                  href="https://paypal.me/anindijewidhie"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 hover:opacity-80 transition-opacity group min-w-0 min-h-[44px]"
                >
                  <CreditCard className="w-6 h-6 sm:w-7 sm:h-7 text-[#005CC4] dark:text-[#4DA6FF] shrink-0" />
                  <span className="font-bebas text-2xl sm:text-3xl text-[#005CC4] dark:text-[#4DA6FF] underline decoration-2 underline-offset-4 truncate">
                    paypal.me/anindijewidhie
                  </span>
                  <ExternalLink className="w-4 h-4 opacity-70 sm:opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </a>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50/90 dark:bg-[#0B0912]/65 space-y-1.5">
                <span className="text-xs font-bold opacity-60 uppercase tracking-wider block">
                  E-Wallet (GoPay / OVO / DANA / ShopeePay)
                </span>
                <div className="flex items-center gap-3 min-w-0">
                  <SmartphoneNfc className="w-6 h-6 sm:w-7 sm:h-7 text-[#008020] dark:text-[#2EE652] shrink-0" />
                  <span className="font-bebas text-2xl sm:text-3xl tracking-wider tabular-nums truncate">
                    +628567239000
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Universal QR */}
          <div className="rounded-2xl bg-[#14101E] text-white p-6 sm:p-8 flex flex-col items-center justify-center border border-white/15 gap-5">
            <div className="bg-white p-4 sm:p-5 rounded-2xl border-[3px] border-[#FF8000]">
              <QrCode className="w-36 h-36 sm:w-44 sm:h-44 text-[#0D0D12]" />
            </div>
            <div className="text-center">
              <span className="font-bebas text-2xl sm:text-3xl tracking-wider text-[#FF9E3D] block mb-1">
                Scan Universal QR
              </span>
              <span className="text-xs font-mono opacity-75">
                mytvstar.id · Supports Banks &amp; Global Partners
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Corporate Section */}
      <div className="p-5 sm:p-8 rounded-3xl border border-[#0D0D12]/12 dark:border-white/15 flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-8 mb-8 sm:mb-12 zepeto-card">
        <div className="bg-[#0068D6] text-white p-4 sm:p-5 rounded-2xl border border-[#0D0D12]/20 shrink-0">
          <Briefcase className="w-9 h-9 sm:w-12 sm:h-12" />
        </div>
        <div className="space-y-2 min-w-0">
          <h3 className="font-bebas text-3xl sm:text-4xl leading-none">
            Corporate Partners &amp; Grants
          </h3>
          <p className="text-sm opacity-75 max-w-xl">
            Scalable infrastructure support for companies and institutional organizations funding
            global broadcast nodes on mytvstar.id.
          </p>
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs font-bold opacity-75 pt-1">
            <span>Institutional Grants</span>
            <span aria-hidden="true">·</span>
            <span>Enterprise Sponsorships</span>
          </div>
        </div>
      </div>

      {/* Return Button */}
      <div className="flex justify-center pb-8">
        <button
          type="button"
          onClick={onReturnHome}
          className="w-full sm:w-auto min-h-[54px] px-8 sm:px-12 py-3.5 rounded-2xl bg-[#FF00FF] text-[#0D0D12] text-2xl sm:text-3xl font-brand border-2 border-[#0D0D12] hover:bg-[#FF8000] transition-colors mmorpg-btn"
        >
          {returnLabel}
        </button>
      </div>

      {/* Payment Sync Modal */}
      {selectedTier && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/75 p-4 sm:p-6 backdrop-blur-sm">
          <div
            className={`${themeStyle.bg} rounded-3xl border border-[#0D0D12]/20 dark:border-white/20 p-5 sm:p-8 max-w-xl w-full flex flex-col gap-5 zepeto-card`}
          >
            <div className="flex justify-between items-start border-b border-[#0D0D12]/12 dark:border-white/15 pb-4">
              <div>
                <h2 className="font-bebas text-3xl sm:text-4xl tracking-tight uppercase">
                  Sync Payment
                </h2>
                <span className="font-bebas text-xl sm:text-2xl text-[#B800B8] dark:text-[#FF5CFF] uppercase">
                  {selectedTier.isCustom ? 'Custom Grant' : selectedTier.amount}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTier(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-[#FF8000] hover:text-[#0D0D12] transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedTier.isCustom && (
              <div className="space-y-2">
                <label className="text-xs font-bold opacity-60 uppercase tracking-wider block">
                  Amount (USD)
                </label>
                <input
                  autoFocus
                  type="number"
                  value={customAmountInput}
                  onChange={(e) => setCustomAmountInput(e.target.value)}
                  className="w-full p-4 rounded-2xl border border-[#0D0D12]/20 dark:border-white/20 text-3xl sm:text-4xl font-bebas tabular-nums bg-zinc-100 dark:bg-[#0B0912] outline-none focus:border-[#FF00FF]"
                  placeholder="0.00"
                />
              </div>
            )}

            <div className="p-4 rounded-2xl bg-zinc-100 dark:bg-[#0B0912] space-y-2 text-xs font-mono">
              <div className="flex justify-between gap-3 font-bold">
                <span>Producer ID</span>
                <span className="opacity-70 truncate">{producerId}</span>
              </div>
              <div className="flex justify-between gap-3 font-bold">
                <span>Network Domain</span>
                <span>mytvstar.id</span>
              </div>
            </div>

            <button
              type="button"
              disabled={
                isProcessingPayment ||
                (selectedTier.isCustom && (!customAmountInput || parseFloat(customAmountInput) <= 0))
              }
              onClick={() => {
                setIsProcessingPayment(true);
                setTimeout(() => {
                  setToastMsg(
                    `Contribution logged: ${
                      selectedTier.isCustom ? customAmountInput + ' USD' : selectedTier.amount
                    }`
                  );
                  setSelectedTier(null);
                  setIsProcessingPayment(false);
                  setTimeout(() => setToastMsg(null), 4000);
                }, 1200);
              }}
              className="w-full min-h-[54px] py-4 rounded-2xl font-bebas text-3xl sm:text-4xl border border-[#0D0D12]/20 bg-[#00E038] text-[#0D0D12] hover:bg-[#FF8000] transition-colors disabled:opacity-50 cn-shadow-sm cn-press"
            >
              {isProcessingPayment ? 'Processing...' : 'Confirm Contribution'}
            </button>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-8 sm:right-8 rounded-2xl bg-[#00E038] text-[#0D0D12] border border-[#0D0D12]/20 p-4 sm:p-5 font-bebas text-xl sm:text-2xl z-[300] flex items-center gap-3 cn-shadow">
          <CheckCircle2 className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </main>
  );
};
