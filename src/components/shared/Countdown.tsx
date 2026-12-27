
import { useEffect, useState } from "react";

interface CountdownProps {
  targetDate?: string;
  title?: string;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const DEFAULT_TARGET_DATE = "2027-12-25T00:00:00-06:00";

function calculateTimeRemaining(targetDate: string): TimeRemaining {
  const difference = Math.max(
    0,
    new Date(targetDate).getTime() - Date.now()
  );

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / (1000 * 60)) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
}

function Countdown({
  targetDate = DEFAULT_TARGET_DATE,
  title = "La Navidad está cada vez más cerca",
}: CountdownProps) {
  const [remaining, setRemaining] = useState<TimeRemaining>(() =>
    calculateTimeRemaining(targetDate)
  );

  useEffect(() => {
    const updateCountdown = () => {
      setRemaining(calculateTimeRemaining(targetDate));
    };

    updateCountdown();

    const interval = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(interval);
  }, [targetDate]);

  const countdownItems = [
    { value: remaining.days, label: "Días" },
    { value: remaining.hours, label: "Horas" },
    { value: remaining.minutes, label: "Minutos" },
    { value: remaining.seconds, label: "Segundos" },
  ];

  const isFinished = countdownItems.every((item) => item.value === 0);

  return (
    <section className="countdown" aria-label="Cuenta regresiva para Navidad">
      <h2 className="countdown__title">
        {isFinished ? "¡Ha llegado el momento!" : title}
      </h2>

      <div className="countdown__grid">
        {countdownItems.map((item) => (
          <div className="countdown__item" key={item.label}>
            <span className="countdown__value">
              {String(item.value).padStart(2, "0")}
            </span>

            <span className="countdown__label">{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Countdown;
