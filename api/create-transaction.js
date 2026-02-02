/**
 * Vercel Serverless Function: Create Midtrans Transaction
 * POST /api/create-transaction
 */

const midtransClient = require('midtrans-client');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { orderId, grossAmount, items, customer } = req.body || {};

    if (!orderId || !grossAmount || !items || !customer) {
      return res.status(400).json({
        error: 'Missing required fields: orderId, grossAmount, items, customer'
      });
    }

    const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
    const clientKey = process.env.VITE_MIDTRANS_CLIENT_KEY?.trim();

    if (!serverKey) {
      return res.status(500).json({ error: 'Missing MIDTRANS_SERVER_KEY' });
    }

    const snap = new midtransClient.Snap({
      isProduction: process.env.MIDTRANS_IS_PROD === 'true',
      serverKey,
      clientKey
    });

    const parameter = {
      transaction_details: {
        order_id: orderId,
        gross_amount: grossAmount
      },
      item_details: items.map((item) => ({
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

    const transaction = await snap.createTransaction(parameter);

    return res.status(200).json({
      success: true,
      token: transaction.token,
      redirect_url: transaction.redirect_url || null
    });
  } catch (error) {
    return res.status(error.httpStatusCode || 500).json({
      success: false,
      error: error.message || 'Failed to create transaction'
    });
  }
};
