import emailjs from '@emailjs/browser';

// Configure EmailJS from environment variables
const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID_WINNER = import.meta.env.VITE_EMAILJS_TEMPLATE_WINNER;
const EMAILJS_TEMPLATE_ID_APPROVED = import.meta.env.VITE_EMAILJS_TEMPLATE_APPROVED;
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

// Initialize EmailJS
emailjs.init(EMAILJS_PUBLIC_KEY);

/**
 * Send email notification to winner
 */
export const sendWinnerEmail = async (winnerData) => {
  try {
    const templateParams = {
      to_email: winnerData.email,
      name: winnerData.name,
      raffle: winnerData.raffleName,
      number: winnerData.winningNumber,
      whatsapp: winnerData.contactWhatsapp || '523123108241'
    };

    const response = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID_WINNER,
      templateParams
    );

    console.log('Winner email sent successfully:', response);
    return { success: true, response };
  } catch (error) {
    console.error('Error sending winner email:', error);
    return { success: false, error };
  }
};

/**
 * Send email notification when payment is approved
 */
export const sendPaymentApprovedEmail = async (reservationData) => {
  try {
    console.log('📧 Datos para envío de email:', reservationData);
    
    const templateParams = {
      to_email: reservationData.email,
      name: reservationData.name,
      raffle: reservationData.raffleName,
      numbers: reservationData.numbers.join(', '),
      amount: reservationData.totalAmount,
      link: `${window.location.origin}/sorteo/${reservationData.raffleId}`
    };

    console.log('📤 Parámetros del template:', templateParams);
    console.log('🔧 Service ID:', EMAILJS_SERVICE_ID);
    console.log('🔧 Template ID:', EMAILJS_TEMPLATE_ID_APPROVED);

    const response = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID_APPROVED,
      templateParams
    );

    console.log('✅ Approval email sent successfully:', response);
    return { success: true, response };
  } catch (error) {
    console.error('❌ Error sending approval email:', error);
    return { success: false, error };
  }
};

/**
 * Check if EmailJS is configured
 */
export const isEmailConfigured = () => {
  return (
    EMAILJS_SERVICE_ID !== 'service_sorteos' &&
    EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY'
  );
};
