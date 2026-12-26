import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const ALERT_STYLES = {
  success: {
    ring: 'bg-emerald-50 border-emerald-200',
    stroke: '#059669',
    btn: 'bg-emerald-600 hover:bg-emerald-700',
    title: 'Berhasil!'
  },
  error: {
    ring: 'bg-rose-50 border-rose-200',
    stroke: '#E11D48',
    btn: 'bg-rose-600 hover:bg-rose-700',
    title: 'Terjadi Kesalahan'
  },
  warning: {
    ring: 'bg-amber-50 border-amber-200',
    stroke: '#D97706',
    btn: 'bg-amber-500 hover:bg-amber-600',
    title: 'Perhatian'
  },
  info: {
    ring: 'bg-sky-50 border-sky-200',
    stroke: '#0284C7',
    btn: 'bg-sky-600 hover:bg-sky-700',
    title: 'Informasi'
  }
};

function AnimatedIcon({ type, stroke }) {
  if (type === 'success') {
    return (
      <svg className="w-10 h-10" viewBox="0 0 52 52" fill="none">
        <path
          d="M14 27L22 35L38 17"
          stroke={stroke}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="alert-check-path"
        />
      </svg>
    );
  }

  if (type === 'error') {
    return (
      <svg className="w-9 h-9 alert-pop-in" viewBox="0 0 52 52" fill="none">
        <path
          d="M17 17L35 35M35 17L17 35"
          stroke={stroke}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (type === 'warning') {
    return (
      <svg className="w-9 h-9 alert-pop-in" viewBox="0 0 52 52" fill="none">
        <path
          d="M26 15V29"
          stroke={stroke}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="26" cy="37" r="3" fill={stroke} />
      </svg>
    );
  }

  return (
    <svg className="w-9 h-9 alert-pop-in" viewBox="0 0 52 52" fill="none">
      <circle cx="26" cy="16" r="3" fill={stroke} />
      <path
        d="M26 24V37"
        stroke={stroke}
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Helper: ubah teks **tebal** jadi elemen <strong> yang rapi
function renderMessage(message) {
  if (typeof message !== 'string') return message;
  const parts = message.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-extrabold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function GlobalAlert({ alert, onClose, duration = 2600 }) {
  useEffect(() => {
    if (!alert?.message) return;
    const timer = setTimeout(() => {
      onClose?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [alert, duration, onClose]);

  if (!alert?.message) return null;

  const type = ALERT_STYLES[alert.type] ? alert.type : 'info';
  const style = ALERT_STYLES[type];

  return (
    <>
      <style>{`
        @keyframes alertOverlayIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes alertCardIn {
          0% { opacity: 0; transform: scale(0.85) translateY(10px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes alertCheckDraw {
          to { stroke-dashoffset: 0; }
        }
        @keyframes alertPopIn {
          0% { transform: scale(0.5); opacity: 0; }
          70% { transform: scale(1.12); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        .alert-overlay-in {
          animation: alertOverlayIn 0.18s ease-out forwards;
        }
        .alert-card-in {
          animation: alertCardIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .alert-check-path {
          stroke-dasharray: 48;
          stroke-dashoffset: 48;
          animation: alertCheckDraw 0.42s ease-out 0.12s forwards;
        }
        .alert-pop-in {
          animation: alertPopIn 0.3s ease-out forwards;
        }
      `}</style>

      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] alert-overlay-in"
        onClick={onClose}
      >
        <div
          role="alertdialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-xs bg-white border border-slate-200 rounded-3xl p-6 text-center shadow-xl alert-card-in"
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>

          <div
            className={`w-20 h-20 mx-auto rounded-full border-2 flex items-center justify-center ${style.ring}`}
          >
            <AnimatedIcon type={type} stroke={style.stroke} />
          </div>

          <h3 className="text-lg font-black text-slate-900 mt-4 tracking-tight">
            {alert.title || style.title}
          </h3>
          <p className="text-sm font-medium text-slate-600 mt-1.5 leading-relaxed break-words">
            {renderMessage(alert.message)}
          </p>

          <button
            type="button"
            onClick={onClose}
            className={`mt-5 w-full py-2.5 rounded-xl text-sm font-extrabold text-white transition cursor-pointer ${style.btn}`}
          >
            Oke
          </button>
        </div>
      </div>
    </>
  );
}