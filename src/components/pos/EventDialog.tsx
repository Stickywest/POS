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
  const [daysCount, setDaysCount] = useState<number>(2);
  const [deposit, setDeposit] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'mpesa' | 'booking.com'>("cash");
  const [mpesaRef, setMpesaRef] = useState("");
  const { createOrder, loading } = useOrders();
  const { cashier } = useAuth();

  const resetForm = () => {
    setEventName("");
    setPeopleCount(20);
    setDaysCount(2);
    setDeposit("");
    setPaymentMethod("cash");
    setMpesaRef("");
  };

  const buildItems = () => {
    const id = (typeof crypto !== 'undefined' && 'randomUUID' in crypto) ? crypto.randomUUID() : `${Date.now()}-0000-4000-8000-000000000000`;
    const name = `Event Deposit - ${eventName || 'Special Event'} (${peopleCount} pax, ${daysCount} days)`;
    const price = parseFloat(deposit || '0');
    return [
      {
        id,
        name,
        price,
        quantity: 1,
        service_type: 'per_item' as const,
      },
    ];
  };

  const handleSubmit = async (print: boolean) => {
    const items = buildItems();
    if (!items[0].price || items[0].price <= 0) return;

    try {
      const order = await createOrder(items as any, paymentMethod, paymentMethod === 'mpesa' ? mpesaRef : undefined);

      if (print) {
        const orderNumber = order.order_number || `ORD-${order.id?.slice(0, 8)}`;
        const timestamp = new Date(order.created_at || Date.now()).toLocaleString('en-KE');
        const { printReceipt } = Receipt({
          items: items as any,
          orderNumber,
          cashierName: cashier?.name || 'Cashier',
          timestamp,
          paymentMethod,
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
          <DialogTitle>New Event Deposit</DialogTitle>
          <DialogDescription>
            Create a special event record with a one-time deposit. VAT is applied as normal.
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
            <Label htmlFor="days" className="text-right">Days</Label>
            <Input id="days" type="number" min={1} value={daysCount} onChange={(e) => setDaysCount(parseInt(e.target.value || '0', 10))} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="deposit" className="text-right">Deposit amount</Label>
            <Input id="deposit" type="number" min={0} step="0.01" value={deposit} onChange={(e) => setDeposit(e.target.value)} placeholder="e.g. 50000" className="col-span-3" />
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
          <Button onClick={() => handleSubmit(false)} disabled={loading || !deposit}>Collect deposit</Button>
          <Button onClick={() => handleSubmit(true)} disabled={loading || !deposit}>Collect & Print</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
