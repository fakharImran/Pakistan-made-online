<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    // JazzCash Configuration
    private $jazzCashMerchantId;
    private $jazzCashPassword;
    private $jazzCashIntegritySalt;
    private $jazzCashEndpoint;

    // EasyPaisa Configuration
    private $easyPaisaStoreId;
    private $easyPaisaHashKey;
    private $easyPaisaEndpoint;

    public function __construct()
    {
        $this->jazzCashMerchantId = config('services.jazzcash.merchant_id');
        $this->jazzCashPassword = config('services.jazzcash.password');
        $this->jazzCashIntegritySalt = config('services.jazzcash.integrity_salt');
        $this->jazzCashEndpoint = config('services.jazzcash.endpoint');

        $this->easyPaisaStoreId = config('services.easypaisa.store_id');
        $this->easyPaisaHashKey = config('services.easypaisa.hash_key');
        $this->easyPaisaEndpoint = config('services.easypaisa.endpoint');
    }

    public function initiateJazzCash(Request $request, $orderNumber)
    {
        $order = Order::where('order_number', $orderNumber)->firstOrFail();

        if ($order->payment_status === 'paid') {
            return response()->json(['message' => 'Order already paid'], 400);
        }

        $dateTime = date('YmdHis');
        $expiryDateTime = date('YmdHis', strtotime('+1 hour'));
        $txnRefNo = 'T' . $dateTime . rand(1000, 9999);

        $data = [
            'pp_Version' => '1.1',
            'pp_TxnType' => 'MWALLET',
            'pp_Language' => 'EN',
            'pp_MerchantID' => $this->jazzCashMerchantId,
            'pp_Password' => $this->jazzCashPassword,
            'pp_TxnRefNo' => $txnRefNo,
            'pp_Amount' => $order->total * 100, // In paisa
            'pp_TxnCurrency' => 'PKR',
            'pp_TxnDateTime' => $dateTime,
            'pp_TxnExpiryDateTime' => $expiryDateTime,
            'pp_BillReference' => $order->order_number,
            'pp_Description' => 'PMO Order ' . $order->order_number,
            'pp_ReturnURL' => config('app.frontend_url') . '/payment/callback/jazzcash',
            'ppmpf_1' => $order->billing_phone,
        ];

        // Generate secure hash
        $hashString = $this->jazzCashIntegritySalt . '&';
        ksort($data);
        foreach ($data as $key => $value) {
            if ($value !== '') {
                $hashString .= $value . '&';
            }
        }
        $hashString = rtrim($hashString, '&');
        $data['pp_SecureHash'] = hash_hmac('sha256', $hashString, $this->jazzCashIntegritySalt);

        // Update payment record
        $order->payment->update([
            'transaction_id' => $txnRefNo,
            'gateway_response' => ['initiated' => $data],
        ]);

        return response()->json([
            'endpoint' => $this->jazzCashEndpoint,
            'data' => $data,
        ]);
    }

    public function initiateEasyPaisa(Request $request, $orderNumber)
    {
        $order = Order::where('order_number', $orderNumber)->firstOrFail();

        if ($order->payment_status === 'paid') {
            return response()->json(['message' => 'Order already paid'], 400);
        }

        $dateTime = date('YmdHis');
        $orderId = $order->order_number . '_' . time();

        $data = [
            'storeId' => $this->easyPaisaStoreId,
            'amount' => $order->total,
            'postBackURL' => config('app.frontend_url') . '/payment/callback/easypaisa',
            'orderRefNum' => $orderId,
            'expiryDate' => date('Ymd His', strtotime('+1 hour')),
            'autoRedirect' => 1,
            'paymentMethod' => 'MA_PAYMENT_METHOD',
            'emailAddr' => $order->billing_email,
            'mobileNum' => $order->billing_phone,
        ];

        // Generate hash
        $hashString = $this->easyPaisaStoreId . $data['amount'] . $data['orderRefNum'] . $this->easyPaisaHashKey;
        $data['merchantHashedReq'] = base64_encode(hash('sha256', $hashString, true));

        // Update payment record
        $order->payment->update([
            'transaction_id' => $orderId,
            'gateway_response' => ['initiated' => $data],
        ]);

        return response()->json([
            'endpoint' => $this->easyPaisaEndpoint,
            'data' => $data,
        ]);
    }

    public function jazzCashCallback(Request $request)
    {
        Log::info('JazzCash Callback', $request->all());

        $txnRefNo = $request->pp_TxnRefNo;
        $responseCode = $request->pp_ResponseCode;

        $payment = Payment::where('transaction_id', $txnRefNo)->first();

        if (!$payment) {
            return response()->json(['message' => 'Payment not found'], 404);
        }

        $payment->update([
            'gateway_response' => array_merge(
                $payment->gateway_response ?? [],
                ['callback' => $request->all()]
            ),
        ]);

        if ($responseCode === '000') {
            $payment->update(['status' => 'completed']);
            $payment->order->update(['payment_status' => 'paid', 'status' => 'confirmed']);

            return response()->json([
                'success' => true,
                'message' => 'Payment successful',
                'order_number' => $payment->order->order_number,
            ]);
        }

        $payment->update(['status' => 'failed']);

        return response()->json([
            'success' => false,
            'message' => 'Payment failed',
            'response_code' => $responseCode,
        ]);
    }

    public function easyPaisaCallback(Request $request)
    {
        Log::info('EasyPaisa Callback', $request->all());

        $orderRefNum = $request->orderRefNum;
        $responseCode = $request->status;

        $payment = Payment::where('transaction_id', $orderRefNum)->first();

        if (!$payment) {
            return response()->json(['message' => 'Payment not found'], 404);
        }

        $payment->update([
            'gateway_response' => array_merge(
                $payment->gateway_response ?? [],
                ['callback' => $request->all()]
            ),
        ]);

        if ($responseCode === '0000') {
            $payment->update(['status' => 'completed']);
            $payment->order->update(['payment_status' => 'paid', 'status' => 'confirmed']);

            return response()->json([
                'success' => true,
                'message' => 'Payment successful',
                'order_number' => $payment->order->order_number,
            ]);
        }

        $payment->update(['status' => 'failed']);

        return response()->json([
            'success' => false,
            'message' => 'Payment failed',
        ]);
    }

    public function checkStatus($orderNumber)
    {
        $order = Order::where('order_number', $orderNumber)->firstOrFail();

        return response()->json([
            'payment_status' => $order->payment_status,
            'order_status' => $order->status,
        ]);
    }
}
