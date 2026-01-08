import { useState, useEffect } from 'react';
import { collection, getDocs, updateDoc, doc, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { FaTimes, FaCheck, FaSpinner, FaDice } from 'react-icons/fa';
import jsPDF from 'jspdf';
import RouletteWheel from './RouletteWheel';
import { sendPaymentApprovedEmail, isEmailConfigured } from '../services/emailService';

function RaffleDetails({ raffle, onClose, onUpdate }) {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRoulette, setShowRoulette] = useState(false);

  useEffect(() => {
    loadReservations();
  }, [raffle.id]);

  const loadReservations = async () => {
    try {
      const q = query(
        collection(db, 'reservations'),
        where('raffleId', '==', raffle.id)
      );
      const snapshot = await getDocs(q);
      const reservationsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setReservations(reservationsData);
    } catch (error) {
      console.error('Error loading reservations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (reservationId) => {
    try {
      const reservation = reservations.find(r => r.id === reservationId);
      
      await updateDoc(doc(db, 'reservations', reservationId), {
        status: 'approved',
        approvedAt: new Date().toISOString()
      });
      
      // Send email notification if configured
      console.log('🔍 Verificando configuración de email...');
      console.log('📧 Email del usuario:', reservation.userData.email);
      console.log('⚙️ EmailJS configurado:', isEmailConfigured());
      
      if (isEmailConfigured() && reservation.userData.email) {
        console.log('📤 Enviando email de pago aprobado...');
        const emailResult = await sendPaymentApprovedEmail({
          email: reservation.userData.email,
          name: reservation.userData.name,
          raffleName: raffle.name,
          numbers: reservation.selectedNumbers,
          totalAmount: reservation.totalPrice,
          raffleId: raffle.id
        });
        
        if (emailResult.success) {
          console.log('✅ Email notification sent successfully');
        } else {
          console.error('❌ Error enviando email:', emailResult.error);
        }
      } else {
        console.warn('⚠️ Email no enviado. Configurado:', isEmailConfigured(), 'Email usuario:', reservation.userData.email);
      }
      
      loadReservations();
      onUpdate();
      alert('✅ Reserva aprobada exitosamente');
    } catch (error) {
      console.error('Error approving:', error);
      alert('❌ Error al aprobar');
    }
  };

  const handleReject = async (reservationId) => {
    if (!confirm('¿Seguro que quieres rechazar esta reserva?')) return;
    
    try {
      await updateDoc(doc(db, 'reservations', reservationId), {
        status: 'rejected',
        rejectedAt: new Date().toISOString()
      });
      loadReservations();
      onUpdate();
    } catch (error) {
      console.error('Error rejecting:', error);
      alert('Error al rechazar');
    }
  };

  const sendWhatsAppMessage = (reservation) => {
    const numbersText = reservation.selectedNumbers.join(', ');
    const message = `Hola ${reservation.userData.name}!\n\n` +
      `Tu reserva para el sorteo "${raffle.name}" ha sido confirmada\n\n` +
      `Numeros seleccionados: ${numbersText}\n` +
      `Total a pagar: $${reservation.totalPrice.toFixed(2)}\n\n` +
      `Datos bancarios para realizar el pago:\n${raffle.bankDetails || 'Se te enviaran por este medio'}\n\n` +
      `Por favor envia tu comprobante de pago por este medio para confirmar tu participacion.\n\n` +
      `Mucha suerte!`;

    const whatsappUrl = `https://wa.me/${reservation.userData.phone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const generatePDF = () => {
    const pdf = new jsPDF();
    const approvedReservations = reservations.filter(r => r.status === 'approved');

    pdf.setFontSize(20);
    pdf.text(`Sorteo: ${raffle.name}`, 20, 20);
    
    pdf.setFontSize(12);
    let y = 40;
    
    approvedReservations.forEach((res, index) => {
      if (y > 270) {
        pdf.addPage();
        y = 20;
      }
      
      pdf.text(`${index + 1}. ${res.userData.name}`, 20, y);
      pdf.text(`Números: ${res.selectedNumbers.join(', ')}`, 30, y + 7);
      pdf.text(`Tel: ${res.userData.phone}`, 30, y + 14);
      y += 25;
    });

    pdf.save(`sorteo-${raffle.name}-participantes.pdf`);
  };

  const approvedReservations = reservations.filter(r => r.status === 'approved');
  const pendingReservations = reservations.filter(r => r.status === 'pending');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full my-4 sm:my-8 max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white flex justify-between items-center p-4 sm:p-6 border-b z-10">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{raffle.name}</h2>
            <p className="text-gray-600 text-xs sm:text-sm">{raffle.description}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition"
          >
            <FaTimes className="text-2xl" />
          </button>
        </div>

        <div className="p-6">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-blue-600 text-sm font-medium">Números Vendidos</div>
              <div className="text-2xl font-bold text-blue-700">
                {approvedReservations.reduce((sum, r) => sum + r.selectedNumbers.length, 0)} / {raffle.totalNumbers}
              </div>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="text-yellow-600 text-sm font-medium">Pendientes</div>
              <div className="text-2xl font-bold text-yellow-700">{pendingReservations.length}</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-green-600 text-sm font-medium">Ingresos</div>
              <div className="text-2xl font-bold text-green-700">
                ${(approvedReservations.reduce((sum, r) => sum + r.totalPrice, 0)).toFixed(2)}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mb-6">
            <button
              onClick={generatePDF}
              disabled={approvedReservations.length === 0}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              📄 Descargar PDF
            </button>
            {raffle.status !== 'finished' && (
              <button
                onClick={() => setShowRoulette(true)}
                disabled={approvedReservations.length === 0}
                className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <FaDice />
                Sortear
              </button>
            )}
            {raffle.status === 'finished' && raffle.winner && (
              <div className="px-4 py-2 bg-green-100 border-2 border-green-500 rounded-lg">
                <p className="text-green-800 font-bold text-sm">
                  🏆 Ganador: {raffle.winner.name}
                </p>
                <p className="text-green-700 text-xs">
                  Números: {raffle.winner.numbers.join(', ')}
                </p>
              </div>
            )}
          </div>

          {/* Reservations */}
          {loading ? (
            <div className="flex justify-center py-12">
              <FaSpinner className="animate-spin text-4xl text-blue-500" />
            </div>
          ) : reservations.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <p className="text-gray-500">No hay reservas aún</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingReservations.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Pendientes de Aprobación</h3>
                  {pendingReservations.map((reservation) => (
                    <div key={reservation.id} className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-3">
                      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800">{reservation.userData.name}</h4>
                          <p className="text-sm text-gray-600">📧 {reservation.userData.email}</p>
                          <p className="text-sm text-gray-600">📱 {reservation.userData.phone}</p>
                          <p className="text-sm text-gray-600">📍 {reservation.userData.address}</p>
                          <p className="text-sm font-medium text-gray-700 mt-2">
                            Números: <span className="text-blue-600">{reservation.selectedNumbers.join(', ')}</span>
                          </p>
                          <p className="text-sm font-semibold text-gray-800 mt-1">
                            Total: ${reservation.totalPrice.toFixed(2)}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => sendWhatsAppMessage(reservation)}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
                            title="Enviar mensaje por WhatsApp"
                          >
                            📱 WhatsApp
                          </button>
                          <button
                            onClick={() => handleApprove(reservation.id)}
                            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition flex items-center gap-2"
                          >
                            <FaCheck />
                            Aprobar
                          </button>
                          <button
                            onClick={() => handleReject(reservation.id)}
                            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition flex items-center gap-2"
                          >
                            <FaTimes />
                            Rechazar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {approvedReservations.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Aprobados</h3>
                  {approvedReservations.map((reservation) => (
                    <div key={reservation.id} className="bg-green-50 border border-green-200 rounded-lg p-4 mb-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-gray-800">{reservation.userData.name}</h4>
                          <p className="text-sm text-gray-600">📧 {reservation.userData.email}</p>
                          <p className="text-sm text-gray-600">📱 {reservation.userData.phone}</p>
                          <p className="text-sm font-medium text-gray-700 mt-2">
                            Números: <span className="text-green-600">{reservation.selectedNumbers.join(', ')}</span>
                          </p>
                          <p className="text-sm font-semibold text-gray-800 mt-1">
                            Total: ${reservation.totalPrice.toFixed(2)}
                          </p>
                        </div>
                        <span className="px-3 py-1 bg-green-500 text-white text-xs rounded-full">
                          Aprobado
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showRoulette && (
        <RouletteWheel
          participants={approvedReservations.map(r => ({
            name: r.userData.name,
            email: r.userData.email,
            phone: r.userData.phone,
            numbers: r.selectedNumbers
          }))}
          raffle={raffle}
          onClose={() => setShowRoulette(false)}
          onFinish={() => {
            setShowRoulette(false);
            onUpdate(); // Actualizar vista del admin
          }}
        />
      )}
    </div>
  );
}

export default RaffleDetails;
