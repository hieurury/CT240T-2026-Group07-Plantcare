import React from 'react';
import { ArrowUpRight, Bot } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { PlantAssistantTip } from '../../../types/garden';

interface PlantAssistantTipWidgetProps {
  tip: PlantAssistantTip;
}

export const PlantAssistantTipWidget: React.FC<PlantAssistantTipWidgetProps> = ({ tip }) => {
  const navigate = useNavigate();

  return (
    <div className="rounded-xl bg-[#ecfdf5] p-5 shadow-sm border border-primary-200/50">
      {/* Header */}
      <div className="flex items-start gap-2.5">
        <span className="flex size-7 items-center justify-center rounded-lg bg-primary-500 text-white shrink-0 mt-0.5">
          <Bot size={15} />
        </span>
        <div>
          <h2 className="text-xs sm:text-sm font-bold text-primary-950">{tip.title}</h2>
          <p className="text-[11px] font-medium text-primary-700">{tip.subtitle}</p>
        </div>
      </div>

      {/* Content */}
      <p className="mt-3 text-xs leading-relaxed text-primary-900/90">
        {tip.content}
      </p>

      {/* Link */}
      <div className="mt-3.5 pt-2 border-t border-primary-200/40">
        <button
          type="button"
          onClick={() => navigate(tip.linkUrl)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary-800 hover:text-primary-900 hover:underline transition"
        >
          <span>{tip.linkText}</span>
          <ArrowUpRight size={13} />
        </button>
      </div>
    </div>
  );
};

export default PlantAssistantTipWidget;
