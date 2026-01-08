import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { FaSpinner, FaWhatsapp, FaTrash, FaTrophy } from 'react-icons/fa';
import NumberSelector from './NumberSelector';
import Countdown from './Countdown';

function PublicRaffle() {
  const { id } = useParams();
  const [raffle, setRaffle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedNumbers, setSelectedNumbers] = useState([]);
  const [soldNumbers, setSoldNumbers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });

  useEffect(() => {
    loadRaffleData();
  }, [id]);

  const loadRaffleData = async () => {
    try {
      const raffleDoc = await getDoc(doc(db, 'raffles', id));
      
      if (!raffleDoc.exists()) {
        setError('Sorteo no encontrado');
        setLoading(false);
        return;
      }

      const raffleData = { id: raffleDoc.id, ...raffleDoc.data() };
      
      // Check if raffle is still active
      if (raffleData.endDate && new Date(raffleData.endDate) < new Date()) {
        setError('Este sorteo ya ha finalizado');
        setLoading(false);
        return;
      }

      setRaffle(raffleData);

      // Load sold numbers
      const reservationsQuery = query(
        collection(db, 'reservations'),
        where('raffleId', '==', id),
        where('status', '==', 'approved')
      );
      const reservationsSnapshot = await getDocs(reservationsQuery);
      const soldNums = [];
      reservationsSnapshot.forEach(doc => {
        soldNums.push(...doc.data().selectedNumbers);
      });
      setSoldNumbers(soldNums);

    } catch (error) {
      console.error('Error loading raffle:', error);
      setError('Error al cargar el sorteo');
    } finally {
      setLoading(false);
    }
  };

  const handleNumberToggle = (number) => {
    if (soldNumbers.includes(number)) return;

    if (selectedNumbers.includes(number)) {
      setSelectedNumbers(selectedNumbers.filter(n => n !== number));
    } else {
      setSelectedNumbers([...selectedNumbers, number]);
    }
  };

  const calculateTotal = () => {
    if (!raffle || selectedNumbers.length === 0) return 0;

    // Check for promotions
    const sortedPromotions = [...raffle.promotions].sort((a, b) => b.quantity - a.quantity);
    
    for (const promo of sortedPromotions) {
      if (selectedNumbers.length >= promo.quantity && promo.price > 0) {
        const promoSets = Math.floor(selectedNumbers.length / promo.quantity);
        const remaining = selectedNumbers.length % promo.quantity;
        return (promoSets * promo.price) + (remaining * raffle.price);
      }
    }

    return selectedNumbers.length * raffle.price;
  };

  const handleFinalize = () => {
    if (selectedNumbers.length === 0) {
      alert('Selecciona al menos un número');
      return;
    }
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const total = calculateTotal();
      
      // Save reservation to Firestore
      await addDoc(collection(db, 'reservations'), {
        raffleId: id,
        selectedNumbers: selectedNumbers.sort((a, b) => a - b),
        totalPrice: total,
        userData: userData,
        status: 'pending',
        createdAt: new Date().toISOString()
      });

      // Show success message
      alert('¡Tu reserva ha sido registrada exitosamente!\n\nEn breve recibirás un mensaje de WhatsApp con los datos de pago.');
      
      // Redirect to home page
      window.location.href = '/';
    } catch (error) {
      console.error('Error creating reservation:', error);
      alert('Error al crear reserva. Intenta de nuevo.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <FaSpinner className="animate-spin text-6xl text-blue-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-pink-100 px-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-4">😔</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Oops!</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-6 md:p-8 mb-4 sm:mb-6">
          <div className="flex items-start gap-3 sm:gap-4">
            <div className="p-3 sm:p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex-shrink-0">
              <FaTrophy className="text-white text-2xl sm:text-3xl" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                {raffle.name}
              </h1>
              <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">{raffle.description}</p>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-blue-50 rounded-lg p-3">
                  <div className="text-xs text-blue-600 font-medium">Precio</div>
                  <div className="text-base sm:text-lg font-bold text-blue-700">${raffle.price}</div>
                </div>
                <div className="bg-purple-50 rounded-lg p-3">
                  <div className="text-xs text-purple-600 font-medium">Disponibles</div>
                  <div className="text-base sm:text-lg font-bold text-purple-700">
                    {raffle.totalNumbers - soldNumbers.length}
                  </div>
                </div>
                <div className="bg-green-50 rounded-lg p-3">
                  <div className="text-xs text-green-600 font-medium">Seleccionados</div>
                  <div className="text-base sm:text-lg font-bold text-green-700">{selectedNumbers.length}</div>
                </div>
                <div className="bg-orange-50 rounded-lg p-3">
                  <div className="text-xs text-orange-600 font-medium">Total</div>
                  <div className="text-base sm:text-lg font-bold text-orange-700">
                    ${calculateTotal().toFixed(2)}
                  </div>
                </div>
              </div>

              {raffle.promotions && raffle.promotions.some(p => p.price > 0) && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="font-semibold text-yellow-800 mb-1">🎉 Promociones:</div>
                  {raffle.promotions.filter(p => p.price > 0).map((promo, index) => (
                    <div key={index} className="text-sm text-yellow-700">
                      • {promo.quantity} números por ${promo.price}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Countdown */}
        {raffle.endDate && (
          <div className="mb-4 sm:mb-6">
            <Countdown endDate={raffle.endDate} />
          </div>
        )}

        {/* Number Selector */}
        {!showForm ? (
          <>
            <NumberSelector
              totalNumbers={raffle.totalNumbers}
              soldNumbers={soldNumbers}
              selectedNumbers={selectedNumbers}
              onNumberToggle={handleNumberToggle}
            />

            {/* Action Buttons */}
            <div className="bg-white rounded-2xl shadow-xl p-6 mt-6">
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <button
                  onClick={() => setSelectedNumbers([])}
                  disabled={selectedNumbers.length === 0}
                  className="flex-1 flex items-center justify-center gap-2 px-4 sm:px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                >
                  <FaTrash />
                  <span className="hidden sm:inline">Limpiar Selección</span>
                  <span className="sm:hidden">Limpiar</span>
                </button>
                <button
                  onClick={handleFinalize}
                  disabled={selectedNumbers.length === 0}
                  className="flex-1 flex items-center justify-center gap-2 px-4 sm:px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                >
                  <FaWhatsapp className="text-lg sm:text-xl" />
                  Finalizar Compra
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-6 md:p-8">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">Completa tus datos</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  required
                  value={userData.name}
                  onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Juan Pérez"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Correo Electrónico *
                </label>
                <input
                  type="email"
                  required
                  value={userData.email}
                  onChange={(e) => setUserData({ ...userData, email: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="correo@ejemplo.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Teléfono (solo números) *
                </label>
                <input
                  type="tel"
                  required
                  value={userData.phone}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '');
                    setUserData({ ...userData, phone: value });
                  }}
                  pattern="[0-9]*"
                  inputMode="numeric"
                  maxLength="15"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="1234567890"
                />
                <p className="text-xs text-gray-500 mt-1">Solo números, sin espacios ni guiones</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dirección *
                </label>
                <textarea
                  required
                  value={userData.address}
                  onChange={(e) => setUserData({ ...userData, address: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="2"
                  placeholder="Calle, Colonia, Ciudad, Estado"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="font-semibold text-blue-800 mb-2">Resumen de tu compra:</div>
                <div className="text-sm text-blue-700">
                  <div>Números: {selectedNumbers.sort((a, b) => a - b).join(', ')}</div>
                  <div className="font-bold text-lg mt-2">Total: ${calculateTotal().toFixed(2)}</div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 px-4 sm:px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-semibold text-sm sm:text-base"
                >
                  Atrás
                </button>
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-2 px-4 sm:px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-semibold shadow-lg text-sm sm:text-base"
                >
                  <FaWhatsapp className="text-lg sm:text-xl" />
                  Enviar por WhatsApp
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default PublicRaffle;
