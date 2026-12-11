import { useEffect, useState } from 'react';

interface CountdownTimerProps {
  labels: {
    countdownLabel: string;
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
}

function getTimeLeft() {
  const now = new Date();
  // Target Dec 31 23:59:59 Tashkent (UTC+5) of the current year
  const targetYear = now.getMonth() === 11 && now.getDate() === 31 && now.getHours() >= 23 ? now.getFullYear() + 1 : now.getFullYear();
  const target = new Date(`${targetYear}-12-31T23:59:59+05:00`).getTime();
  const diff = Math.max(0, target - now.getTime());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export function CountdownTimer({ labels }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => clearInterval(id);
  }, []);

  const cells = [
    { val: String(timeLeft.days).padStart(2, '0'), label: labels.days },
    { val: String(timeLeft.hours).padStart(2, '0'), label: labels.hours },
    { val: String(timeLeft.minutes).padStart(2, '0'), label: labels.minutes },
    { val: String(timeLeft.seconds).padStart(2, '0'), label: labels.seconds },
  ];

  return (
    <div className="inline-flex max-w-full flex-col gap-2 border border-[#D4AF37]/35 bg-[#101B19]/75 px-4 py-3 backdrop-blur-sm sm:px-5 sm:py-3.5">
      <span className="text-xs font-medium tracking-wide text-[#D4AF37]">{labels.countdownLabel}</span>
      <div className="flex items-center gap-2.5 font-mono tabular-nums text-[#FFF8EC] sm:gap-4">
        {cells.map((cell, idx) => (
          <div key={cell.label} className="flex items-baseline gap-2.5 sm:gap-4">
            <div className="flex flex-col">
              <span className="text-xl font-semibold leading-none sm:text-2xl">{cell.val}</span>
              <span className="mt-1 text-[11px] font-sans text-[#FFF8EC]/75">{cell.label}</span>
            </div>
            {idx < cells.length - 1 && <span className="text-base text-[#D4AF37]/60 sm:text-lg">:</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
