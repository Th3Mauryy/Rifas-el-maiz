import { useState, useEffect } from 'react';
import { doc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { FaTimes } from 'react-icons/fa';

function EditRaffleModal({ raffle, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    totalNumbers: '',
    endDate: '',
    whatsappNumber: '',
    bankDetails: '',
    promotions: []
  });
  const [loading, setLoading] = useState(false);
  const [soldPercentage, setSoldPercentage] = useState(0);
  const [isLimitedEdit, setIsLimitedEdit] = useState(false);

  useEffect(() => {
    // Initialize form with raffle data
    setFormData({
      name: raffle.name || '',
      description: raffle.description || '',
      price: raffle.price || '',
      totalNumbers: raffle.totalNumbers || '',
      endDate: raffle.endDate || '',
      whatsappNumber: raffle.whatsappNumber || '',
      bankDetails: raffle.bankDetails || '',
      promotions: raffle.promotions || []
    });

    // Calculate sold percentage
    calculateSoldPercentage();
  }, [raffle]);

  const calculateSoldPercentage = async () => {
    try {
      const q = query(
        collection(db, 'reservations'),
        where('raffleId', '==', raffle.id),
        where('status', '==', 'approved')
      );
      const snapshot = await getDocs(q);
      
      let totalSold = 0;
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        totalSold += data.selectedNumbers?.length || 0;
      });

      const percentage = (totalSold / raffle.totalNumbers) * 100;
      setSoldPercentage(percentage);
      setIsLimitedEdit(percentage >= 50);
    } catch (error) {
      console.error('Error calculating sold percentage:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const raffleRef = doc(db, 'raffles', raffle.id);
      
      // If 50% or more sold, only update name and description
      if (isLimitedEdit) {
        await updateDoc(raffleRef, {
          name: formData.name,
          description: formData.description
        });
      } else {
        // Full update
        await updateDoc(raffleRef, {
          ...formData,
          price: parseFloat(formData.price),
          totalNumbers: parseInt(formData.totalNumbers)
        });
      }
      
      onSuccess();
    } catch (error) {
      console.error('Error updating raffle:', error);
      alert('Error al actualizar sorteo');
    } finally {
      setLoading(false);
    }
  };

  const addPromotion = () => {
    setFormData({
      ...formData,
      promotions: [...formData.promotions, { quantity: 1, price: 0 }]
    });
  };

  const removePromotion = (index) => {
    const newPromotions = formData.promotions.filter((_, i) => i !== index);
    setFormData({ ...formData, promotions: newPromotions });
  };

  const updatePromotion = (index, field, value) => {
    const newPromotions = [...formData.promotions];
    newPromotions[index][field] = field === 'quantity' ? parseInt(value) || 0 : parseFloat(value) || 0;
    setFormData({ ...formData, promotions: newPromotions });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full my-4 sm:my-8">
        <div className="flex justify-between items-center p-6 border-b">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Editar Sorteo</h2>
            {isLimitedEdit && (
              <p className="text-sm text-orange-600 mt-1">
                ⚠️ Ya se vendió el {soldPercentage.toFixed(0)}% - Solo puedes editar nombre y descripción
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition"
          >
            <FaTimes className="text-2xl" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Always editable fields */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre del Sorteo *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ej: Sorteo iPhone 15 Pro"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descripción *
            </label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows="3"
              placeholder="Describe el premio y detalles del sorteo"
            />
          </div>

          {/* Conditionally editable fields */}
          {!isLimitedEdit && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Precio por Número *
                  </label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="50.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total de Números *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="10000"
                    step="1"
                    value={formData.totalNumbers}
                    onChange={(e) => {
                      const value = parseInt(e.target.value) || '';
                      setFormData({ ...formData, totalNumbers: value });
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="100"
                  />
                  <p className="text-xs text-gray-500 mt-1">Se generarán los números del 1 al {formData.totalNumbers || '___'}</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha y Hora de Cierre *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número de WhatsApp (con código de país) *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.whatsappNumber}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '');
                    setFormData({ ...formData, whatsappNumber: value });
                  }}
                  pattern="[0-9]*"
                  inputMode="numeric"
                  maxLength="15"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="521234567890"
                />
                <p className="text-xs text-gray-500 mt-1">Solo números. Ej: 521234567890 (52 para México)</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Datos Bancarios *
                </label>
                <textarea
                  required
                  value={formData.bankDetails}
                  onChange={(e) => setFormData({ ...formData, bankDetails: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="3"
                  placeholder="Banco: BBVA&#10;Cuenta: 1234567890&#10;CLABE: 012345678901234567"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Promociones (Opcional)
                  </label>
                  <button
                    type="button"
                    onClick={addPromotion}
                    className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition"
                  >
                    + Agregar
                  </button>
                </div>
                <div className="space-y-2">
                  {formData.promotions.length === 0 ? (
                    <p className="text-sm text-gray-500 italic">No hay promociones agregadas. Haz clic en "+ Agregar" para crear una.</p>
                  ) : (
                    formData.promotions.map((promo, index) => (
                    <div key={index} className="flex gap-2 items-center">
                      <input
                        type="number"
                        value={promo.quantity}
                        onChange={(e) => updatePromotion(index, 'quantity', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                        placeholder="Cantidad"
                        min="1"
                      />
                      <span className="text-gray-600">números por</span>
                      <input
                        type="number"
                        value={promo.price}
                        onChange={(e) => updatePromotion(index, 'price', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                        placeholder="Precio"
                        min="0"
                        step="0.01"
                      />
                      {formData.promotions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removePromotion(index)}
                          className="px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition"
                        >
                          <FaTimes />
                        </button>
                      )}
                    </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}

          <div className="flex gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-semibold disabled:opacity-50"
            >
              {loading ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditRaffleModal;
