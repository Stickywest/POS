import { CartItem } from "./Cart";

interface ReceiptProps {
  items: CartItem[];
  orderNumber: string;
  cashierName: string;
  timestamp: string;
  paymentMethod: 'cash' | 'mpesa' | 'booking.com';
  pricesIncludeTax?: boolean;
}

export function Receipt({ items, orderNumber, cashierName, timestamp, paymentMethod, pricesIncludeTax = false }: ReceiptProps) {
  const sum = items.reduce((s, item) => s + (item.price * item.quantity), 0);
  const subtotal = pricesIncludeTax ? sum / 1.16 : sum;
  const tax = pricesIncludeTax ? sum - subtotal : subtotal * 0.16;
  const total = pricesIncludeTax ? sum : subtotal + tax;
  const paymentLabel = paymentMethod === 'mpesa' ? 'M-Pesa' : (paymentMethod === 'booking.com' ? 'Booking.com' : 'Cash');

  const printReceipt = () => {
    const printWindow = window.open('', '', 'height=600,width=400');
    if (!printWindow) return;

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
              @ KSh ${item.price.toFixed(2)} ${item.service_type ? 'per ' + item.service_type.replace('per_', '') : 'each'}
            </div>
          `).join('')}
        </div>
        
        <hr>
        
        <div class="item-row">
          <span>Subtotal:</span>
          <span>KSh ${subtotal.toFixed(2)}</span>
        </div>
        <div class="item-row">
          <span>VAT (16%):</span>
          <span>KSh ${tax.toFixed(2)}</span>
        </div>
        <div class="total-row">
          <span>TOTAL:</span>
          <span>KSh ${total.toFixed(2)}</span>
        </div>
        
        <div class="footer">
          <div>Thank you for dining with us!</div>
          <div>Visit us again soon</div>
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