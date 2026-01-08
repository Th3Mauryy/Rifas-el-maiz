import { useState, useEffect } from 'react';

function Countdown({ endDate }) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(endDate) - new Date();
      
      if (difference <= 0) {
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isExpired: true
        });
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
        isExpired: false
      });
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [endDate]);

  if (timeLeft.isExpired) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-center">
        <span className="font-bold">⏰ Sorteo Finalizado</span>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-orange-100 to-red-100 border border-orange-300 rounded-lg p-4">
      <div className="text-center mb-2">
        <p className="text-sm font-semibold text-gray-700">⏰ Tiempo restante:</p>
      </div>
      <div className="grid grid-cols-4 gap-2 sm:gap-4">
        <div className="bg-white rounded-lg p-2 sm:p-3 shadow">
          <div className="text-xl sm:text-2xl md:text-3xl font-bold text-orange-600">{timeLeft.days}</div>
          <div className="text-xs sm:text-sm text-gray-600">Días</div>
        </div>
        <div className="bg-white rounded-lg p-2 sm:p-3 shadow">
          <div className="text-xl sm:text-2xl md:text-3xl font-bold text-orange-600">{timeLeft.hours}</div>
          <div className="text-xs sm:text-sm text-gray-600">Horas</div>
        </div>
        <div className="bg-white rounded-lg p-2 sm:p-3 shadow">
          <div className="text-xl sm:text-2xl md:text-3xl font-bold text-orange-600">{timeLeft.minutes}</div>
          <div className="text-xs sm:text-sm text-gray-600">Min</div>
        </div>
        <div className="bg-white rounded-lg p-2 sm:p-3 shadow">
          <div className="text-xl sm:text-2xl md:text-3xl font-bold text-orange-600">{timeLeft.seconds}</div>
          <div className="text-xs sm:text-sm text-gray-600">Seg</div>
        </div>
      </div>
    </div>
  );
}

export default Countdown;
