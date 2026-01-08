import { useState, useEffect } from 'react';
import { signOut } from 'firebase/auth';
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, query, orderBy, where } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { FaPlus, FaSignOutAlt, FaEdit, FaTrash, FaLink, FaSpinner, FaEye, FaTrophy, FaUser, FaKey, FaCheck } from 'react-icons/fa';
import CreateRaffleModal from './CreateRaffleModal';
import EditRaffleModal from './EditRaffleModal';
import RaffleDetails from './RaffleDetails';
import ChangePasswordModal from './ChangePasswordModal';

function AdminPanel() {
  const [raffles, setRaffles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedRaffle, setSelectedRaffle] = useState(null);
  const [editingRaffle, setEditingRaffle] = useState(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [filterStatus, setFilterStatus] = useState('active'); // active, finished, all

  useEffect(() => {
    loadRaffles();
  }, []);

  const loadRaffles = async () => {
    try {
      const q = query(collection(db, 'raffles'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const rafflesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setRaffles(rafflesData);
    } catch (error) {
      console.error('Error loading raffles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  const copyRaffleLink = (raffleId) => {
    const link = `${window.location.origin}/sorteo/${raffleId}`;
    navigator.clipboard.writeText(link);
    alert('¡Link copiado al portapapeles!');
  };

  const calculateSoldPercentage = async (raffle) => {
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

      return (totalSold / raffle.totalNumbers) * 100;
    } catch (error) {
      console.error('Error calculating sold percentage:', error);
      return 0;
    }
  };

  const handleEdit = (raffle) => {
    setEditingRaffle(raffle);
    setShowEditModal(true);
  };

  const handleDelete = async (raffle) => {
    const soldPercentage = await calculateSoldPercentage(raffle);
    
    if (soldPercentage >= 50) {
      alert(`❌ No se puede eliminar este sorteo.\n\nYa se ha vendido el ${soldPercentage.toFixed(0)}% de los boletos.\n\nSolo puedes eliminar sorteos con menos del 50% de ventas.`);
      return;
    }

    if (!confirm(`¿Estás seguro de eliminar el sorteo "${raffle.name}"?\n\nEsta acción no se puede deshacer.`)) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'raffles', raffle.id));
      alert('✅ Sorteo eliminado exitosamente');
      loadRaffles();
    } catch (error) {
      console.error('Error deleting raffle:', error);
      alert('❌ Error al eliminar el sorteo');
    }
  };

  const handleMarkAsFinished = async (raffle) => {
    if (!confirm(`¿Marcar el sorteo "${raffle.name}" como finalizado?\n\nEsto lo moverá al historial.`)) {
      return;
    }

    try {
      await updateDoc(doc(db, 'raffles', raffle.id), {
        status: 'finished',
        finishedAt: new Date().toISOString()
      });
      alert('✅ Sorteo marcado como finalizado');
      loadRaffles();
    } catch (error) {
      console.error('Error finishing raffle:', error);
      alert('❌ Error al finalizar el sorteo');
    }
  };

  const filteredRaffles = raffles.filter(raffle => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'finished') return raffle.status === 'finished';
    return raffle.status !== 'finished';
  });

  const canEdit = (raffle) => {
    if (!raffle.endDate) return true;
    const endDate = new Date(raffle.endDate);
    return new Date() < endDate;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                Panel de Administración
              </h1>
              <p className="text-gray-600 text-sm mt-1">Gestiona tus sorteos</p>
            </div>
            <div className="flex items-center gap-3">
              {/* User Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                >
                  <FaUser />
                  <span className="hidden sm:inline">{auth.currentUser?.email}</span>
                </button>
                
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-10">
                    <button
                      onClick={() => {
                        setShowPasswordModal(true);
                        setShowUserMenu(false);
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2 text-gray-700"
                    >
                      <FaKey className="text-blue-500" />
                      Cambiar Contraseña
                    </button>
                    <hr className="my-2" />
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2 text-red-600"
                    >
                      <FaSignOutAlt />
                      Cerrar Sesión
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter and Create Button */}
        <div className="mb-6 flex flex-col sm:flex-row gap-3 sm:gap-4 sm:items-center sm:justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setFilterStatus('active')}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                filterStatus === 'active'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Activos
            </button>
            <button
              onClick={() => setFilterStatus('finished')}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                filterStatus === 'finished'
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Finalizados
            </button>
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                filterStatus === 'all'
                  ? 'bg-purple-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Todos
            </button>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition font-semibold shadow-lg"
          >
            <FaPlus />
            Crear Nuevo Sorteo
          </button>
        </div>

        {/* Raffles List */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <FaSpinner className="animate-spin text-4xl text-blue-500" />
          </div>
        ) : filteredRaffles.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <FaTrophy className="text-6xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              {filterStatus === 'finished' ? 'No hay sorteos finalizados' : 'No hay sorteos creados'}
            </h3>
            <p className="text-gray-500">
              {filterStatus === 'active' && 'Crea tu primer sorteo para comenzar'}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRaffles.map((raffle) => (
              <div
                key={raffle.id}
                className="bg-white rounded-lg shadow-md hover:shadow-xl transition p-4 sm:p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg sm:text-xl font-bold text-gray-800">{raffle.name}</h3>
                  {!canEdit(raffle) && (
                    <span className="px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full whitespace-nowrap ml-2">
                      Finalizado
                    </span>
                  )}
                </div>

                <p className="text-gray-600 mb-4 line-clamp-2">{raffle.description}</p>

                <div className="space-y-2 mb-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Precio:</span>
                    <span className="font-semibold">${raffle.price}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Números:</span>
                    <span className="font-semibold">{raffle.totalNumbers}</span>
                  </div>
                  {raffle.endDate && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Termina:</span>
                      <span className="font-semibold">
                        {new Date(raffle.endDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setSelectedRaffle(raffle)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-sm sm:text-base"
                  >
                    <FaEye />
                    <span className="hidden sm:inline">Ver</span>
                  </button>
                  {raffle.status !== 'finished' && (
                    <>
                      <button
                        onClick={() => handleEdit(raffle)}
                        className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
                        title="Editar sorteo"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleDelete(raffle)}
                        className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                        title="Eliminar sorteo"
                      >
                        <FaTrash />
                      </button>
                      <button
                        onClick={() => handleMarkAsFinished(raffle)}
                        className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                        title="Marcar como finalizado"
                      >
                        <FaCheck />
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => copyRaffleLink(raffle.id)}
                    className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                    title="Copiar link"
                  >
                    <FaLink />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modals */}
      {showCreateModal && (
        <CreateRaffleModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            loadRaffles();
          }}
        />
      )}

      {showEditModal && editingRaffle && (
        <EditRaffleModal
          raffle={editingRaffle}
          onClose={() => {
            setShowEditModal(false);
            setEditingRaffle(null);
          }}
          onSuccess={() => {
            setShowEditModal(false);
            setEditingRaffle(null);
            loadRaffles();
          }}
        />
      )}

      {selectedRaffle && (
        <RaffleDetails
          raffle={selectedRaffle}
          onClose={() => setSelectedRaffle(null)}
          onUpdate={loadRaffles}
        />
      )}

      {showPasswordModal && (
        <ChangePasswordModal
          onClose={() => setShowPasswordModal(false)}
        />
      )}
    </div>
  );
}

export default AdminPanel;
