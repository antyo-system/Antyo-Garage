/**
 * Simple Express Backend untuk IA Garage Carwash
 * Menangani payment processing dengan Midtrans
 * 
 * Jalankan: node server/index.js atau npm start (dari folder server)
 * Server berjalan di: http://localhost:5000
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const midtransClient = require('midtrans-client');

// Load environment variables dari parent directory (.env di root project)
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Normalize and validate required environment variables
const midtransServerKey = process.env.MIDTRANS_SERVER_KEY?.trim();
const midtransClientKey = process.env.VITE_MIDTRANS_CLIENT_KEY?.trim();

if (!midtransServerKey) {
  console.error('❌ ERROR: MIDTRANS_SERVER_KEY not found in .env file');
  console.error('   Make sure .env file exists in the project root directory');
  process.exit(1);
}

if (!midtransClientKey) {
  console.error('⚠️ WARNING: VITE_MIDTRANS_CLIENT_KEY not found in .env file');
}

// Initialize Midtrans Snap Client
const isProduction = process.env.MIDTRANS_IS_PROD === 'true';

const snap = new midtransClient.Snap({
  isProduction: isProduction,
  serverKey: midtransServerKey,
  clientKey: midtransClientKey
});

// ============================================================================
// ENDPOINTS
// ============================================================================

/**
 * Health Check + Keys Debug
 * GET /
 */
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'IA Garage Carwash Payment Server',
    environment: isProduction ? '🔴 PRODUCTION' : '🟢 SANDBOX',
    midtransMode: isProduction ? 'production' : 'sandbox',
    timestamp: new Date().toISOString(),
    keys: {
      serverKey: midtransServerKey ? `${midtransServerKey.substring(0, 20)}...` : 'NOT FOUND',
      clientKey: midtransClientKey ? `${midtransClientKey.substring(0, 20)}...` : 'NOT FOUND'
    },
    security: {
      '3DS_Enabled': isProduction ? 'YES (Credit Card require 3D Secure)' : 'NO (Sandbox mode)'
    }
  });
});

/**
 * Create Transaction - untuk generate Snap Token
 * POST /api/create-transaction
 * 
 * Body:
 * {
 *   "orderId": "ORDER-001",
 *   "grossAmount": 50000,
 *   "items": [
 *     { "id": "service-1", "name": "Basic Wash", "price": 50000, "quantity": 1 }
 *   ],
 *   "customer": {
 *     "first_name": "Budi",
 *     "email": "budi@example.com",
 *     "phone": "081234567890"
 *   }
 * }
 * 
 * Response:
 * {
 *   "token": "...",
 *   "redirect_url": "https://app.sandbox.midtrans.com/snap/v2/..."
 * }
 */
app.post('/api/create-transaction', async (req, res) => {
  try {
    const { orderId, grossAmount, items, customer } = req.body;

    console.log('📝 Create transaction request:', {
      orderId,
      grossAmount,
      itemCount: items?.length,
      customerName: customer?.first_name
    });

    // Validasi input
    if (!orderId || !grossAmount || !items || !customer) {
      const missingFields = [];
      if (!orderId) missingFields.push('orderId');
      if (!grossAmount) missingFields.push('grossAmount');
      if (!items) missingFields.push('items');
      if (!customer) missingFields.push('customer');
      
      return res.status(400).json({
        success: false,
        error: `Missing required fields: ${missingFields.join(', ')}`
      });
    }

    // Validasi grossAmount
    if (typeof grossAmount !== 'number' || grossAmount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'grossAmount must be a positive number'
      });
    }

    // Validasi items array
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'items must be a non-empty array'
      });
    }

    // Parameter untuk Midtrans Snap
    const parameter = {
      transaction_details: {
        order_id: orderId,
        gross_amount: grossAmount
      },
      item_details: items.map(item => ({
        id: item.id || 'item',
        price: item.price,
        quantity: item.quantity || 1,
        name: item.name || 'Item'
      })),
      customer_details: {
        first_name: customer.first_name || customer.name || 'Customer',
        email: customer.email,
        phone: customer.phone
      }
    };

    // Enable 3D Secure hanya untuk PRODUCTION (untuk keamanan kartu kredit)
    if (isProduction) {
      parameter.credit_card = {
        secure: true,  // Enable 3D Secure di production
        installment: false
      };
    }
    };

    // Create transaction via Midtrans
    const transaction = await snap.createTransaction(parameter);

    console.log('✓ Transaction created successfully. Token:', transaction.token.substring(0, 20) + '...');

    res.json({
      success: true,
      token: transaction.token,
      redirect_url: transaction.redirect_url || null
    });
  } catch (error) {
    console.error('❌ Error creating transaction:');
    console.error('   Message:', error.message);
    console.error('   Status:', error.httpStatusCode);
    
    res.status(error.httpStatusCode || 500).json({
      success: false,
      error: error.message || 'Failed to create transaction',
      code: error.apiResponse?.code || 'UNKNOWN'
    });
  }
});

/**
 * Webhook Notification Handler - untuk menerima status transaksi dari Midtrans
 * POST /api/midtrans-notify
 */
app.post('/api/midtrans-notify', async (req, res) => {
  try {
    const notification = req.body;

    console.log('📨 Notifikasi dari Midtrans:');
    console.log('   Order ID:', notification.order_id);
    console.log('   Status:', notification.transaction_status);
    console.log('   Payment Type:', notification.payment_type);

    // Di sini Anda bisa:
    // 1. Simpan status transaksi ke database (Supabase)
    // 2. Update order status
    // 3. Send email confirmation ke customer
    // 4. Update payment status di booking record

    const orderId = notification.order_id;
    const transactionStatus = notification.transaction_status;

    // Status mapping
    if (transactionStatus === 'settlement') {
      console.log(`✓ Order ${orderId} - PAYMENT CONFIRMED`);
      // TODO: Update booking status to paid
    } else if (transactionStatus === 'pending') {
      console.log(`⏳ Order ${orderId} - PAYMENT PENDING`);
    } else if (transactionStatus === 'deny') {
      console.log(`❌ Order ${orderId} - PAYMENT DENIED`);
    } else if (transactionStatus === 'expire') {
      console.log(`⏱️ Order ${orderId} - PAYMENT EXPIRED`);
    } else if (transactionStatus === 'cancel') {
      console.log(`❌ Order ${orderId} - PAYMENT CANCELLED`);
    }

    // Return 200 OK to Midtrans
    res.status(200).json({ ok: true });
  } catch (error) {
    console.error('❌ Error processing notification:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Unhandled error:', err.message);
  res.status(500).json({ 
    success: false,
    error: err.message || 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Endpoint tidak ditemukan: ${req.method} ${req.path}`
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║  IA Garage Carwash Payment Server                          ║
║  Listening on: http://localhost:${PORT}                        ║
║  Midtrans Mode: ${process.env.MIDTRANS_IS_PROD === 'true' ? 'PRODUCTION' : 'SANDBOX'}                            ║
║  Server Key: ${process.env.MIDTRANS_SERVER_KEY ? '✓ Loaded' : '❌ NOT FOUND'}                      ║
╚════════════════════════════════════════════════════════════╝

Ready to process payments! 🚀
  `);
});

module.exports = app;
