import { useState, useEffect } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { FaTimes, FaTrophy } from 'react-icons/fa';
import { sendWinnerEmail, isEmailConfigured } from '../services/emailService';

function RouletteWheel({ participants, onClose, raffle, onFinish }) {
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState(null);
  const [rotation, setRotation] = useState(0);
  const [finished, setFinished] = useState(false);

  const spinWheel = () => {
    if (spinning || finished) return;

    setSpinning(true);
    setWinner(null);

    // Random winner
    const randomIndex = Math.floor(Math.random() * participants.length);
    const winnerData = participants[randomIndex];

    // Calculate rotation
    const spins = 5; // Number of full rotations
    const extraDegrees = Math.random() * 360;
    const totalRotation = rotation + (360 * spins) + extraDegrees;

    setRotation(totalRotation);

    // Show winner after animation
    setTimeout(() => {
      setWinner(winnerData);
      setSpinning(false);
    }, 4000);
  };

  const handleFinish = async () => {
    if (!winner) return;
    
    try {
      // Actualizar sorteo en Firebase
      await updateDoc(doc(db, 'raffles', raffle.id), {
        status: 'finished',
        finishedAt: new Date().toISOString(),
        winner: {
          name: winner.name,
          email: winner.email,
          phone: winner.phone,
          numbers: winner.numbers
        }
      });

      // Enviar email al ganador si está configurado y tiene email
      if (isEmailConfigured() && winner.email) {
        const emailResult = await sendWinnerEmail({
          email: winner.email,
          name: winner.name,
          raffleName: raffle.name,
          winningNumber: winner.numbers.join(', '),
          contactWhatsapp: raffle.whatsappNumber || '523123108241'
        });
        
        if (emailResult.success) {
          console.log('✅ Email de ganador enviado exitosamente');
        } else {
          console.error('❌ Error enviando email:', emailResult.error);
        }
      }

      alert(`✅ Sorteo finalizado exitosamente!\n\n🏆 Ganador: ${winner.name}\n🎫 Números: ${winner.numbers.join(', ')}`);
      
      // Notificar al componente padre
      if (onFinish) {
        onFinish();
      }
      
      // Cerrar el modal
      onClose();
    } catch (error) {
      console.error('Error finalizando sorteo:', error);
      alert('❌ Error al finalizar el sorteo. Intenta de nuevo.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-2 sm:p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-4 sm:p-6 my-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 flex items-center gap-2">
            <FaTrophy className="text-yellow-500 text-base sm:text-lg" />
            Ruleta del Sorteo
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition"
          >
            <FaTimes className="text-lg sm:text-xl" />
          </button>
        </div>

        {/* Roulette Wheel */}
        <div className="relative mb-4 sm:mb-6">
          <div className="relative w-40 h-40 sm:w-48 sm:h-48 md:w-56 md:h-56 mx-auto">
            {/* Pointer */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2 z-10">
              <div className="w-0 h-0 border-l-4 border-r-4 border-t-8 sm:border-l-6 sm:border-r-6 sm:border-t-10 border-l-transparent border-r-transparent border-t-red-500"></div>
            </div>

            {/* Wheel */}
            <div
              className="w-full h-full rounded-full border-3 sm:border-4 md:border-5 border-gray-300 shadow-2xl overflow-hidden"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: spinning ? 'transform 4s ease-out' : 'none',
                background: `conic-gradient(${participants
                  .map(
                    (_, i) =>
                      `${i % 2 === 0 ? '#3B82F6' : '#8B5CF6'} ${
                        (i * 360) / participants.length
                      }deg ${((i + 1) * 360) / participants.length}deg`
                  )
                  .join(', ')})`
              }}
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-white rounded-full shadow-lg flex items-center justify-center">
                  <FaTrophy className="text-yellow-500 text-base sm:text-lg md:text-xl" />
                </div>
              </div>
            </div>
          </div>

          {/* Participants List */}
          <div className="mt-3 sm:mt-4 max-h-28 sm:max-h-32 overflow-y-auto">
            <h3 className="font-semibold text-gray-800 mb-1.5 text-xs sm:text-sm">Participantes:</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {participants.map((p, i) => (
                <div
                  key={i}
                  className="text-xs sm:text-sm bg-gray-50 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg truncate"
                  title={p.name}
                >
                  {p.name}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Winner Display */}
        {winner && (
          <div className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl p-3 sm:p-4 mb-3 sm:mb-4 animate-pulse">
            <div className="text-center text-white">
              <h3 className="text-base sm:text-lg font-bold mb-1">🎉 ¡GANADOR! 🎉</h3>
              <p className="text-xl sm:text-2xl font-extrabold break-words">{winner.name}</p>
              <p className="text-xs sm:text-sm mt-1">
                Números: {winner.numbers.join(', ')}
              </p>
            </div>
          </div>
        )}

        {/* Action Button */}
        <div className="flex flex-col sm:flex-row gap-2">
          {!finished ? (
            <>
              <button
                onClick={spinWheel}
                disabled={spinning}
                className={`flex-1 py-2 sm:py-3 rounded-lg font-bold text-sm sm:text-base transition-all ${
                  spinning
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg'
                }`}
              >
                {spinning ? '🎲 Girando...' : winner ? '🔄 Girar de Nuevo' : '🎲 Girar Ruleta'}
              </button>
              {winner && (
                <button
                  onClick={handleFinish}
                  className="flex-1 py-2 sm:py-3 bg-green-500 text-white rounded-lg font-bold text-sm sm:text-base hover:bg-green-600 transition shadow-lg"
                >
                  ✅ Finalizar Sorteo
                </button>
              )}
            </>
          ) : (
            <div className="flex-1 text-center py-2 sm:py-3 bg-green-100 border-2 border-green-500 rounded-lg">
              <p className="text-green-800 font-bold text-xs sm:text-sm">
                ✅ Sorteo finalizado. ¡Felicidades al ganador!
              </p>
            </div>
          )}
        </div>

        {finished && (
          <p className="text-center text-xs text-gray-600 mt-3">
            El sorteo ha sido marcado como finalizado. Ya no se pueden realizar más giros.
          </p>
        )}
      </div>
    </div>
  );
}

export default RouletteWheel;
