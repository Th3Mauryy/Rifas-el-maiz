function NumberSelector({ totalNumbers, soldNumbers, selectedNumbers, onNumberToggle }) {
  const numbers = Array.from({ length: totalNumbers }, (_, i) => i + 1);

  const getNumberStatus = (number) => {
    if (soldNumbers.includes(number)) return 'sold';
    if (selectedNumbers.includes(number)) return 'selected';
    return 'available';
  };

  const getNumberStyle = (status) => {
    switch (status) {
      case 'sold':
        return 'bg-gray-300 text-gray-500 cursor-not-allowed line-through';
      case 'selected':
        return 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg scale-105 ring-2 ring-green-400';
      case 'available':
        return 'bg-white hover:bg-blue-50 text-gray-800 hover:shadow-md hover:scale-105';
      default:
        return '';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-6">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-3 sm:mb-4">Selecciona tus números</h2>
      
      <div className="flex flex-wrap gap-2 sm:gap-3 mb-3 sm:mb-4 text-xs sm:text-sm">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="w-3 h-3 sm:w-4 sm:h-4 bg-white border-2 border-gray-300 rounded"></div>
          <span className="text-gray-600">Disponible</span>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="w-3 h-3 sm:w-4 sm:h-4 bg-gradient-to-r from-green-500 to-green-600 rounded"></div>
          <span className="text-gray-600">Seleccionado</span>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="w-3 h-3 sm:w-4 sm:h-4 bg-gray-300 rounded"></div>
          <span className="text-gray-600">Vendido</span>
        </div>
      </div>

      <div className="grid grid-cols-6 xs:grid-cols-7 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 xl:grid-cols-15 gap-1.5 sm:gap-2">
        {numbers.map((number) => {
          const status = getNumberStatus(number);
          return (
            <button
              key={number}
              onClick={() => onNumberToggle(number)}
              disabled={status === 'sold'}
              className={`
                aspect-square flex items-center justify-center
                rounded-lg font-bold text-xs sm:text-sm transition-all
                border-2 border-gray-200
                ${getNumberStyle(status)}
              `}
            >
              {number}
            </button>
          );
        })}
      </div>

      <div className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-600 text-center">
        Haz clic en los números para seleccionarlos
      </div>
    </div>
  );
}

export default NumberSelector;
