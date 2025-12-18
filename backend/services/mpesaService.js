const axios = require('axios');
const crypto = require('crypto');

class MpesaService {
  constructor() {
    this.consumerKey = process.env.MPESA_CONSUMER_KEY;
    this.consumerSecret = process.env.MPESA_CONSUMER_SECRET;
    this.businessShortCode = process.env.MPESA_BUSINESS_SHORTCODE;
    this.passkey = process.env.MPESA_PASSKEY;
    this.baseURL = process.env.NODE_ENV === 'production' 
      ? 'https://api.safaricom.co.ke'
      : 'https://sandbox.safaricom.co.ke';
  }

  async getAccessToken() {
    try {
      const auth = Buffer.from(`${this.consumerKey}:${this.consumerSecret}`).toString('base64');
      
      const response = await axios.get(
        `${this.baseURL}/oauth/v1/generate?grant_type=client_credentials`,
        {
          headers: {
            Authorization: `Basic ${auth}`
          }
        }
      );

      return response.data.access_token;
    } catch (error) {
      console.error('Error getting M-Pesa access token:', error.response?.data || error.message);
      throw new Error('Failed to get M-Pesa access token');
    }
  }

  generateTimestamp() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    
    return `${year}${month}${day}${hours}${minutes}${seconds}`;
  }

  generatePassword(businessShortCode, passkey, timestamp) {
    const stringToEncode = businessShortCode + passkey + timestamp;
    return Buffer.from(stringToEncode).toString('base64');
  }

  async stkPush(phone, amount, accountReference, transactionDesc) {
    try {
      const accessToken = await this.getAccessToken();
      const timestamp = this.generateTimestamp();
      const password = this.generatePassword(this.businessShortCode, this.passkey, timestamp);

      // Format phone number (remove leading 0 or +254, add 254)
      let formattedPhone = phone.replace(/^0/, '254').replace(/^\+254/, '254');
      if (!formattedPhone.startsWith('254')) {
        formattedPhone = '254' + formattedPhone;
      }

      const requestBody = {
        BusinessShortCode: this.businessShortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: amount,
        PartyA: formattedPhone,
        PartyB: this.businessShortCode,
        PhoneNumber: formattedPhone,
        CallBackURL: `${process.env.BACKEND_URL}/api/payments/mpesa-callback`,
        AccountReference: accountReference,
        TransactionDesc: transactionDesc
      };

      const response = await axios.post(
        `${this.baseURL}/mpesa/stkpush/v1/processrequest`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        data: response.data,
        request: {
          phone: formattedPhone,
          amount,
          accountReference,
          transactionDesc
        }
      };
    } catch (error) {
      console.error('STK Push error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data || error.message,
        message: 'Failed to initiate M-Pesa payment'
      };
    }
  }

  async validateCallback(data) {
    try {
      const resultCode = data.Body.stkCallback.ResultCode;
      const resultDesc = data.Body.stkCallback.ResultDesc;
      
      if (resultCode === 0) {
        const callbackMetadata = data.Body.stkCallback.CallbackMetadata;
        const items = callbackMetadata.Item;
        
        const paymentData = {};
        items.forEach(item => {
          paymentData[item.Name] = item.Value;
        });

        return {
          success: true,
          data: {
            amount: paymentData.Amount,
            receiptNumber: paymentData.MpesaReceiptNumber,
            transactionDate: paymentData.TransactionDate,
            phoneNumber: paymentData.PhoneNumber
          }
        };
      } else {
        return {
          success: false,
          error: resultDesc,
          code: resultCode
        };
      }
    } catch (error) {
      return {
        success: false,
        error: 'Invalid callback data'
      };
    }
  }

  async queryTransactionStatus(checkoutRequestID) {
    try {
      const accessToken = await this.getAccessToken();
      const timestamp = this.generateTimestamp();
      const password = this.generatePassword(this.businessShortCode, this.passkey, timestamp);

      const requestBody = {
        BusinessShortCode: this.businessShortCode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestID
      };

      const response = await axios.post(
        `${this.baseURL}/mpesa/stkpushquery/v1/query`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Transaction query error:', error.response?.data || error.message);
      throw new Error('Failed to query transaction status');
    }
  }
}

module.exports = new MpesaService();