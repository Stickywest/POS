import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useOrders } from "@/hooks/useOrders";
import { Receipt } from "@/components/pos/Receipt";
import { useAuth } from "@/contexts/AuthContext";

interface EventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EventDialog({ open, onOpenChange }: EventDialogProps) {
  const [eventName, setEventName] = useState("");
  const [peopleCount, setPeopleCount] = useState<number>(20);
  const [totalAmount, setTotalAmount] = useState<string>("");
  const [amountPaid, setAmountPaid] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'mpesa' | 'booking.com'>("cash");
  const [mpesaRef, setMpesaRef] = useState("");
  const { createOrder, loading } = useOrders();
  const { cashier } = useAuth();

  const resetForm = () => {
    setEventName("");
    setPeopleCount(20);
    setTotalAmount("");
    setAmountPaid("");
    setPaymentMethod("cash");
    setMpesaRef("");
  };

  const buildItems = () => {
    const id = (typeof crypto !== 'undefined' && 'randomUUID' in crypto) ? crypto.randomUUID() : `${Date.now()}-0000-4000-8000-000000000000`;
    const name = `Event Payment - ${eventName || 'Special Event'} (${peopleCount} pax; Total ${totalAmount || '0'})`;
    const price = parseFloat(amountPaid || '0');
    return [
      {
        id,
        name,
        price,
        quantity: 1,
        service_type: 'custom' as const,
      },
    ];
  };

  const handleSubmit = async (print: boolean) => {
    const items = buildItems();
    if (!items[0].price || items[0].price <= 0) return;

    try {
      const order = await createOrder(items as any, paymentMethod, paymentMethod === 'mpesa' ? mpesaRef : undefined, { pricesIncludeTax: true });

      if (print) {
        const orderNumber = order.order_number || `ORD-${order.id?.slice(0, 8)}`;
        const timestamp = new Date(order.created_at || Date.now()).toLocaleString('en-KE');
        const { printReceipt } = Receipt({
          items: items as any,
          orderNumber,
          cashierName: cashier?.name || 'Cashier',
          timestamp,
          paymentMethod,
          pricesIncludeTax: true,
        });
        printReceipt();
      }

      resetForm();
      onOpenChange(false);
    } catch (e) {
      // errors handled in hook toast
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) resetForm(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Event Payment</DialogTitle>
          <DialogDescription>
            Record an event payment with normal VAT. You can print a receipt after saving.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="eventName" className="text-right">Event name</Label>
            <Input id="eventName" value={eventName} onChange={(e) => setEventName(e.target.value)} placeholder="e.g. Tent Meeting" className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="people" className="text-right">People</Label>
            <Input id="people" type="number" min={1} value={peopleCount} onChange={(e) => setPeopleCount(parseInt(e.target.value || '0', 10))} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="totalAmount" className="text-right">Total amount</Label>
            <Input id="totalAmount" type="number" min={0} step="0.01" value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} placeholder="e.g. 100000" className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="amountPaid" className="text-right">Amount paid</Label>
            <Input id="amountPaid" type="number" min={0} step="0.01" value={amountPaid} onChange={(e) => setAmountPaid(e.target.value)} placeholder="e.g. 50000" className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">Payment</Label>
            <div className="col-span-3">
              <Select value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="mpesa">M-Pesa</SelectItem>
                  <SelectItem value="booking.com">Booking.com</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {paymentMethod === 'mpesa' && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="mpesa" className="text-right">M-Pesa Ref</Label>
              <Input id="mpesa" value={mpesaRef} onChange={(e) => setMpesaRef(e.target.value)} placeholder="e.g. QFG123ABC" className="col-span-3" />
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>Cancel</Button>
          <Button onClick={() => handleSubmit(false)} disabled={loading || !amountPaid}>Record payment</Button>
          <Button onClick={() => handleSubmit(true)} disabled={loading || !amountPaid}>Record & Print</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
