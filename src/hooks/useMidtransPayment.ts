/**
 * Custom Hook untuk Midtrans Payment Processing
 * Digunakan di booking/payment components
 */

import { useState } from 'react';

interface PaymentItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface PaymentCustomer {
  first_name: string;
  email: string;
  phone: string;
}

interface UseMidtransPaymentProps {
  serverUrl?: string;
}

interface SnapWindow extends Window {
  snap: {
    pay: (token: string, callbacks: {
      onSuccess?: (result: any) => void;
      onPending?: (result: any) => void;
      onError?: (result: any) => void;
      onClose?: () => void;
    }) => void;
  };
}

export function useMidtransPayment({ serverUrl = '' }: UseMidtransPaymentProps = {}) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createTransaction = async (
    orderId: string,
    grossAmount: number,
    items: PaymentItem[],
    customer: PaymentCustomer
  ) => {
    setIsLoading(true);
    setError(null);

    try {
      // Step 1: Request Snap Token dari backend
      const apiUrl = serverUrl ? `${serverUrl}/api/create-transaction` : '/api/create-transaction';
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          orderId,
          grossAmount,
          items,
          customer
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create transaction');
      }

      const data = await response.json();
      const token = data.token;

      if (!token) {
        throw new Error('No token received from server');
      }

      // Step 2: Buka Midtrans Snap popup
      return new Promise<{ status: string; data: any }>((resolve, reject) => {
        // Wait for Midtrans Snap script to be available
        const checkSnapAvailable = (retries = 50) => {
          const snapWindow = window as unknown as SnapWindow;
          
          if (typeof snapWindow.snap !== 'undefined') {
            // Snap is ready, call payment
            snapWindow.snap.pay(token, {
              onSuccess: (result: any) => {
                console.log('✓ Payment Success:', result);
                setError(null);
                setIsLoading(false);
                resolve({ status: 'success', data: result });
              },
              onPending: (result: any) => {
                console.log('⏳ Payment Pending:', result);
                setError(null);
                setIsLoading(false);
                resolve({ status: 'pending', data: result });
              },
              onError: (result: any) => {
                console.log('❌ Payment Error:', result);
                const errorMsg = result?.error_description || 'Payment failed';
                setError(errorMsg);
                setIsLoading(false);
                reject(new Error(errorMsg));
              },
              onClose: () => {
                console.log('⚠️ Payment dialog closed by user');
                const errorMsg = 'Payment dialog closed by user';
                setError(errorMsg);
                setIsLoading(false);
                reject(new Error(errorMsg));
              }
            });
            return;
          }
          
          if (retries > 0) {
            // Wait 100ms and try again
            setTimeout(() => checkSnapAvailable(retries - 1), 100);
          } else {
            // Snap not loaded after 5 seconds
            setError('Midtrans Snap script not loaded. Please refresh the page and try again.');
            setIsLoading(false);
            reject(new Error('Midtrans Snap script not loaded'));
          }
        };
        
        checkSnapAvailable();
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      setIsLoading(false);
      throw err;
    }
  };

  return {
    createTransaction,
    isLoading,
    error,
    clearError: () => setError(null)
  };
}
