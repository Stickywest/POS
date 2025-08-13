import { CartItem } from "./Cart";

interface ReceiptProps {
  items: CartItem[];
  orderNumber: string;
  cashierName: string;
  timestamp: string;
  paymentMethod: 'cash' | 'mpesa' | 'booking.com';
  pricesIncludeTax?: boolean;
}

export function Receipt({ items, orderNumber, cashierName, timestamp, paymentMethod, pricesIncludeTax = true }: ReceiptProps) {
  const sum = items.reduce((s, item) => s + (item.price * item.quantity), 0);
  
  // VAT Calculation
  const subtotal = sum / 1.16;
  const tax = sum - subtotal;
  const total = sum;

  const paymentLabel = paymentMethod === 'mpesa' ? 'M-Pesa' : (paymentMethod === 'booking.com' ? 'Booking.com' : 'Cash');

  const printReceipt = () => {
    const printWindow = window.open('', '', 'height=600,width=400');
    if (!printWindow) return;

    // QR Code with thank you message
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=Thank+You!+Welcome+Back+Again!&margin=0`;

    const receiptHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt - ${orderNumber}</title>
        <style>
          body { 
            font-family: 'Courier New', monospace; 
            max-width: 300px; 
            margin: 0 auto; 
            padding: 10px;
            font-size: 12px;
            line-height: 1.4;
          }
          .header { text-align: center; margin-bottom: 20px; }
          .receipt-title { font-size: 18px; font-weight: bold; }
          .restaurant-name { font-size: 16px; font-weight: bold; margin: 5px 0; }
          .item-row { display: flex; justify-content: space-between; margin: 2px 0; }
          .total-row { 
            display: flex; 
            justify-content: space-between; 
            font-weight: bold; 
            border-top: 1px dashed #000; 
            padding-top: 5px; 
            margin-top: 10px; 
          }
          .footer { text-align: center; margin-top: 20px; font-size: 10px; }
          hr { border: none; border-top: 1px dashed #000; margin: 10px 0; }
          .qr-code { 
            margin: 10px auto; 
            width: 80px; 
            height: 80px; 
            display: block;
          }
          .qr-caption {
            font-size: 10px;
            margin-top: 4px;
          }
          @media print {
            body { margin: 0; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="restaurant-name">WATAMU BREEZE LIMITED</div>
          <div>Watamu, Kenya</div>
          <div>Tel: +254 708919215</div>
          <div class="receipt-title">RECEIPT</div>
        </div>
        
        <div>
          <div>Order #: ${orderNumber}</div>
          <div>Date: ${timestamp}</div>
          <div>Cashier: ${cashierName}</div>
          <div>Payment: ${paymentLabel}</div>
        </div>
        
        <hr>
        
        <div>
          ${items.map(item => `
            <div class="item-row">
              <span>${item.name} x${item.quantity}</span>
              <span>KSh ${(item.price * item.quantity).toFixed(2)}</span>
            </div>
            <div style="font-size: 10px; color: #666;">
              @ KSh ${item.price.toFixed(2)} ${item.service_type ? 'per ' + item.service_type.replace('per_', '') : 'each'} (VAT included)
            </div>
          `).join('')}
        </div>
        
        <hr>
        
        <div class="item-row">
          <span>Subtotal (excl. VAT):</span>
          <span>KSh ${subtotal.toFixed(2)}</span>
        </div>
        <div class="item-row">
          <span>VAT (16%):</span>
          <span>KSh ${tax.toFixed(2)}</span>
        </div>
        <div class="total-row">
          <span>TOTAL (VAT inclusive):</span>
          <span>KSh ${total.toFixed(2)}</span>
        </div>
        
        <div class="footer">
          <img src="${qrCodeUrl}" class="qr-code" alt="Thank You QR Code" />
          <div class="qr-caption">Scan for a thank you message!</div>
          <div>We appreciate your stay with us!</div>
          <div>Looking forward to hosting you again</div>
          <div style="margin-top: 10px;">www.jarikawatuamu.com</div>
          <div style="margin-top: 8px;">Powered by Akiliedge Solutions</div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(receiptHTML);
    printWindow.document.close();
    printWindow.print();
    printWindow.close();
  };

  return { printReceipt };
}