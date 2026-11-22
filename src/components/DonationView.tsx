import React, { useState } from 'react';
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
  themeStyle: any;
  producerId: string;
}

export const DonationView: React.FC<DonationViewProps> = ({
  onReturnHome,
  themeStyle,
  producerId,
}) => {
  const [selectedTier, setSelectedTier] = useState<any>(null);
  const [customAmountInput, setCustomAmountInput] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const tiers = [
    { amount: '1 USD', icon: Zap, hoverBg: 'hover:bg-[#FF00FF] hover:text-[#0D0D12]' },
    { amount: '2 USD', icon: Coins, hoverBg: 'hover:bg-[#2652FF] hover:text-white' },
    { amount: '5 USD', icon: Activity, hoverBg: 'hover:bg-[#00FF99] hover:text-[#0D0D12]' },
    { amount: '10 USD', icon: Signal, hoverBg: 'hover:bg-[#99FF00] hover:text-[#0D0D12]' },
    { amount: '20 USD', icon: ShieldCheck, hoverBg: 'hover:bg-[#FF3300] hover:text-white' },
    { amount: '50 USD', icon: Trophy, hoverBg: 'hover:bg-[#2652FF] hover:text-white' },
    { amount: '100 USD', icon: Star, hoverBg: 'hover:bg-[#99FF00] hover:text-[#0D0D12]' },
  ];

  return (
    <main className={`max-w-6xl mx-auto w-full p-6 lg:p-10 pt-12 font-sans ${themeStyle.text}`}>
      <section className="mb-12 text-center space-y-3">
        <p className="text-xs font-mono font-bold uppercase tracking-[0.22em] text-[#B800B8] dark:text-[#FF4DFF]">
          mytvstar.id · Broadcast Support Fund
        </p>
        <h1 className="font-bebas text-6xl md:text-8xl tracking-tight leading-none uppercase">
          Network Support
        </h1>
        <p className="text-sm md:text-base opacity-75 max-w-2xl mx-auto">
          Fuel the 1990s–2000s Cartoon Network inspired studio infrastructure at{' '}
          <strong className="font-bold">mytvstar.id</strong>. Supports international transfers,
          instant digital wallets, and corporate grants.
        </p>
      </section>

      {/* Tiers Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        {tiers.map((tier, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setSelectedTier(tier)}
            className={`p-7 rounded-2xl border-[3px] border-[#0D0D12] dark:border-white/30 bg-white dark:bg-[#161220] flex flex-col items-center gap-3 transition-colors cn-shadow-sm cn-press ${tier.hoverBg}`}
          >
            <tier.icon className="w-7 h-7" />
            <span className="font-bebas text-3xl tabular-nums">{tier.amount}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => setSelectedTier({ isCustom: true, amount: '' })}
          className="p-7 rounded-2xl border-[3px] border-[#0D0D12] bg-[#99FF00] text-[#0D0D12] flex flex-col items-center gap-3 hover:bg-[#FF00FF] transition-colors cn-shadow-sm cn-press"
        >
          <MousePointer2 className="w-7 h-7" />
          <span className="font-bebas text-3xl">Custom</span>
        </button>
      </div>

      {/* Main Payment Terminals */}
      <div className="rounded-2xl border-4 border-[#0D0D12] dark:border-white/30 bg-white dark:bg-[#161220] overflow-hidden mb-12 cn-shadow">
        <div className="h-2.5 w-full flex border-b-2 border-[#0D0D12]">
          <div className="w-24 h-full cn-checker-sm border-r-2 border-[#0D0D12]" />
          <div className="flex-1 h-full townsville-stripe" />
        </div>
        <div className="p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <QrCode className="w-9 h-9 text-[#C800C8] dark:text-[#FF4DFF]" />
              <h2 className="font-bebas text-5xl tracking-tight leading-none">Payment Gateway</h2>
            </div>

            <div className="space-y-6">
              <div className="p-4 rounded-xl border-2 border-[#0D0D12]/15 dark:border-white/15 bg-zinc-50 dark:bg-zinc-900/60 space-y-2">
                <span className="text-xs font-bold opacity-60 uppercase tracking-wider block">
                  Bank Jago Direct (Global)
                </span>
                <div className="flex items-center gap-3">
                  <Building2 className="w-7 h-7 text-[#FF3300]" />
                  <span className="font-bebas text-3xl tracking-wider tabular-nums">
                    107863277869
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl border-2 border-[#0D0D12]/15 dark:border-white/15 bg-zinc-50 dark:bg-zinc-900/60 space-y-2">
                <span className="text-xs font-bold opacity-60 uppercase tracking-wider block">
                  PayPal (Instant Sync)
                </span>
                <a
                  href="https://paypal.me/anindijewidhie"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 hover:opacity-80 transition-opacity group"
                >
                  <CreditCard className="w-7 h-7 text-[#2652FF] dark:text-[#5278FF]" />
                  <span className="font-bebas text-3xl text-[#2652FF] dark:text-[#5278FF] underline decoration-2 underline-offset-4">
                    paypal.me/anindijewidhie
                  </span>
                  <ExternalLink className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
              </div>

              <div className="p-4 rounded-xl border-2 border-[#0D0D12]/15 dark:border-white/15 bg-zinc-50 dark:bg-zinc-900/60 space-y-2">
                <span className="text-xs font-bold opacity-60 uppercase tracking-wider block">
                  E-Wallet (GoPay / OVO / DANA / ShopeePay)
                </span>
                <div className="flex items-center gap-3">
                  <SmartphoneNfc className="w-7 h-7 text-[#008A52] dark:text-[#00FF99]" />
                  <span className="font-bebas text-3xl tracking-wider tabular-nums">
                    +628567239000
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Universal QR */}
          <div className="rounded-2xl bg-[#0D0D12] text-white p-8 flex flex-col items-center justify-center border-4 border-[#0D0D12] dark:border-white/30 gap-6">
            <div className="bg-white p-5 rounded-xl border-4 border-[#99FF00]">
              <QrCode className="w-44 h-44 text-[#0D0D12]" />
            </div>
            <div className="text-center">
              <span className="font-bebas text-3xl tracking-wider text-[#99FF00] block mb-1">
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
      <div className="p-8 rounded-2xl border-[3px] border-[#0D0D12] dark:border-white/30 bg-white dark:bg-[#161220] flex flex-col md:flex-row items-center gap-8 mb-12 cn-shadow">
        <div className="bg-[#2652FF] text-white p-5 rounded-xl border-[3px] border-[#0D0D12]">
          <Briefcase className="w-12 h-12" />
        </div>
        <div className="space-y-2">
          <h3 className="font-bebas text-4xl leading-none">Corporate Partners &amp; Grants</h3>
          <p className="text-sm opacity-75 max-w-xl">
            Scalable infrastructure support for companies and institutional organizations funding
            global broadcast nodes on mytvstar.id.
          </p>
          <div className="flex flex-wrap items-center gap-6 text-xs font-bold opacity-75 pt-1">
            <span>Institutional Grants</span>
            <span aria-hidden="true">·</span>
            <span>Enterprise Sponsorships</span>
          </div>
        </div>
      </div>

      {/* Return Button */}
      <div className="flex justify-center pb-12">
        <button
          type="button"
          onClick={onReturnHome}
          className="px-12 py-4 rounded-xl bg-[#FF00FF] text-[#0D0D12] text-3xl font-bebas border-[3px] border-[#0D0D12] hover:bg-[#99FF00] transition-colors cn-shadow cn-press"
        >
          Return To Talent Hub
        </button>
      </div>

      {/* Payment Sync Modal */}
      {selectedTier && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 p-6 backdrop-blur-sm">
          <div
            className={`${themeStyle.bg} rounded-2xl border-4 border-[#0D0D12] dark:border-white/30 p-8 max-w-xl w-full flex flex-col gap-6 cn-shadow`}
          >
            <div className="flex justify-between items-start border-b-2 border-[#0D0D12]/20 dark:border-white/20 pb-4">
              <div>
                <h2 className="font-bebas text-4xl tracking-tight uppercase">Sync Payment</h2>
                <span className="font-bebas text-2xl text-[#B800B8] dark:text-[#FF4DFF] uppercase">
                  {selectedTier.isCustom ? 'Custom Grant' : selectedTier.amount}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTier(null)}
                className="p-2 rounded-lg hover:bg-[#FF3300] hover:text-white transition-colors"
                aria-label="Close modal"
              >
                <X className="w-6 h-6" />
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
                  className="w-full p-4 rounded-xl border-[3px] border-[#0D0D12] dark:border-white/30 text-4xl font-bebas tabular-nums bg-zinc-100 dark:bg-zinc-900 outline-none focus:border-[#FF00FF]"
                  placeholder="0.00"
                />
              </div>
            )}

            <div className="p-4 rounded-xl bg-zinc-100 dark:bg-zinc-900 border-2 border-[#0D0D12]/15 dark:border-white/15 space-y-2 text-xs font-mono">
              <div className="flex justify-between font-bold">
                <span>Producer ID</span>
                <span className="opacity-70">{producerId}</span>
              </div>
              <div className="flex justify-between font-bold">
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
              className="w-full py-5 rounded-xl font-bebas text-4xl border-[3px] border-[#0D0D12] bg-[#00FF99] text-[#0D0D12] hover:bg-[#99FF00] transition-colors disabled:opacity-50 cn-shadow-sm cn-press"
            >
              {isProcessingPayment ? 'Processing...' : 'Confirm Contribution'}
            </button>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-8 right-8 rounded-xl bg-[#00FF99] text-[#0D0D12] border-[3px] border-[#0D0D12] p-5 font-bebas text-2xl z-[300] flex items-center gap-3 cn-shadow">
          <CheckCircle2 className="w-7 h-7" />
          <span>{toastMsg}</span>
        </div>
      )}
    </main>
  );
};
