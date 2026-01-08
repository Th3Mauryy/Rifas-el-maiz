import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { app } from '../firebase';

let messaging = null;

// Initialize Firebase Cloud Messaging
try {
  messaging = getMessaging(app);
} catch (error) {
  console.log('Firebase Messaging not available:', error);
}

/**
 * Request notification permission and get FCM token
 */
export const requestNotificationPermission = async () => {
  try {
    if (!messaging) {
      console.log('Firebase Messaging not initialized');
      return null;
    }

    // Check if notifications are supported
    if (!('Notification' in window)) {
      console.log('This browser does not support notifications');
      return null;
    }

    // Request permission
    const permission = await Notification.requestPermission();
    
    if (permission === 'granted') {
      console.log('Notification permission granted');
      
      // Get FCM token
      // You need to replace this with your VAPID key from Firebase Console
      // Go to: Firebase Console > Project Settings > Cloud Messaging > Web Push certificates
      const token = await getToken(messaging, {
        vapidKey: 'YOUR_VAPID_KEY_HERE'
      });
      
      if (token) {
        console.log('FCM Token:', token);
        // You can save this token to your database to send notifications later
        return token;
      } else {
        console.log('No registration token available');
        return null;
      }
    } else {
      console.log('Notification permission denied');
      return null;
    }
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return null;
  }
};

/**
 * Listen for foreground messages
 */
export const onMessageListener = () => {
  if (!messaging) {
    return Promise.reject('Firebase Messaging not initialized');
  }

  return new Promise((resolve) => {
    onMessage(messaging, (payload) => {
      console.log('Message received:', payload);
      resolve(payload);
    });
  });
};

/**
 * Show browser notification
 */
export const showNotification = (title, options) => {
  if ('Notification' in window && Notification.permission === 'granted') {
    return new Notification(title, options);
  }
  return null;
};

/**
 * Send notification when payment is approved (admin action)
 */
export const notifyPaymentApproved = (reservationData) => {
  showNotification('¡Pago Aprobado!', {
    body: `Tu pago para el sorteo "${reservationData.raffleName}" ha sido aprobado`,
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    vibrate: [200, 100, 200],
    tag: 'payment-approved'
  });
};

/**
 * Send notification when user wins (from roulette)
 */
export const notifyWinner = (winnerData) => {
  showNotification('🎉 ¡Felicidades, Ganaste!', {
    body: `Has ganado el sorteo "${winnerData.raffleName}" con el número ${winnerData.winningNumber}`,
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    vibrate: [200, 100, 200, 100, 200],
    tag: 'winner-notification',
    requireInteraction: true
  });
};
