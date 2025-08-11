import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Minus, Plus, Trash2, CreditCard, Printer } from "lucide-react";
import { ServiceItemType } from "./ServiceItem";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
export interface CartItem extends ServiceItemType {
  quantity: number;
}

interface CartProps {
  items: CartItem[];
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemoveItem: (id: string) => void;
  onCheckout: () => Promise<void> | void;
  onPrintReceipt: () => Promise<void> | void;
  paymentMethod: 'cash' | 'mpesa' | 'booking.com';
  onPaymentMethodChange: (value: 'cash' | 'mpesa' | 'booking.com') => void;
  mpesaRefCode?: string;
  onMpesaRefCodeChange?: (value: string) => void;
  loading?: boolean;
}

export function Cart({ items, onUpdateQuantity, onRemoveItem, onCheckout, onPrintReceipt, paymentMethod, onPaymentMethodChange, mpesaRefCode, onMpesaRefCodeChange, loading = false }: CartProps) {
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.16; // 16% VAT
  const total = subtotal + tax;

  return (
    <Card className="h-full min-h-0 flex flex-col">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">Order Summary</h2>
      </div>
      
      <div className="flex-1 overflow-auto p-4 space-y-3">
        {items.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <p>No items in cart</p>
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
              <div className="flex-1">
                <h4 className="font-medium text-sm">{item.name}</h4>
                <p className="text-sm text-muted-foreground">
                  KSh {item.price.toFixed(2)} 
                  {item.service_type ? ` per ${item.service_type.replace('per_', '')}` : ' each'}
                </p>
                {item.type && (
                  <p className="text-xs text-muted-foreground capitalize">{item.type}</p>
                )}
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onUpdateQuantity(item.id, Math.max(0, item.quantity - 1))}
                  className="h-8 w-8 p-0"
                >
                  <Minus className="h-3 w-3" />
                </Button>
                
                <span className="w-8 text-center font-medium">{item.quantity}</span>
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                  className="h-8 w-8 p-0"
                >
                  <Plus className="h-3 w-3" />
                </Button>
                
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => onRemoveItem(item.id)}
                  className="h-8 w-8 p-0 ml-2"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
              
              <div className="text-right min-w-[60px]">
                <p className="font-semibold">KSh {(item.price * item.quantity).toFixed(2)}</p>
              </div>
            </div>
          ))
        )}
      </div>
      
      {items.length > 0 && (
        <div className="p-4 border-t space-y-3 sticky bottom-0 bg-card z-10">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>KSh {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>VAT (16%):</span>
              <span>KSh {tax.toFixed(2)}</span>
            </div>
            <Separator />
            <div className="flex justify-between font-semibold text-lg">
              <span>Total:</span>
              <span className="text-primary">KSh {total.toFixed(2)}</span>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="payment-method">Payment method</Label>
              <Select value={paymentMethod} onValueChange={onPaymentMethodChange}>
                <SelectTrigger id="payment-method">
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="mpesa">M-Pesa</SelectItem>
                  <SelectItem value="booking.com">Booking.com</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {paymentMethod === 'mpesa' && (
              <div className="space-y-1">
                <Label htmlFor="mpesa-ref">M-Pesa reference code</Label>
                <Input
                  id="mpesa-ref"
                  placeholder="e.g. QFV123ABC4"
                  value={mpesaRefCode || ''}
                  onChange={(e) => onMpesaRefCodeChange?.(e.target.value)}
                />
              </div>
            )}

            <Button 
              onClick={onCheckout} 
              className="w-full" 
              size="lg"
              disabled={loading}
            >
              <CreditCard className="mr-2 h-5 w-5" />
              {loading ? "Processing..." : "Process Payment"}
            </Button>
            
            <Button 
              onClick={onPrintReceipt} 
              variant="outline" 
              className="w-full"
            >
              <Printer className="mr-2 h-4 w-4" />
              Print Receipt
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}