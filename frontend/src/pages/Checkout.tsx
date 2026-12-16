import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { CheckCircle2, Info } from "lucide-react";
import { toast } from "sonner";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/api";
import {
  formatCardNumber,
  formatExpiry,
  isValidCardNumber,
  isValidCvc,
  isValidExpiry,
} from "@/lib/card";
import { formatDate, formatPrice } from "@/lib/format";
import type { Expo, TicketType } from "@/types/expo";

type CardErrors = {
  name?: string;
  number?: string;
  expiry?: string;
  cvc?: string;
};

// Pretend the payment provider needs a moment to answer.
const FAKE_PAYMENT_DELAY = 1500;

function Checkout() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const ticketTypeId = params.get("ticketType");
  const date = params.get("date");

  const [expo, setExpo] = useState<Expo | null>(null);
  const [ticketType, setTicketType] = useState<TicketType | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [errors, setErrors] = useState<CardErrors>({});
  const [isPaying, setIsPaying] = useState(false);
  const [isPaid, setIsPaid] = useState(false);

  useEffect(() => {
    async function load() {
      if (!ticketTypeId || !date) {
        navigate("/dashboard/expos", { replace: true });
        return;
      }

      try {
        const type = await apiRequest<TicketType>(
          `/ticket-types/${ticketTypeId}`,
        );
        const expoData = await apiRequest<Expo>(`/expos/${type.expo_id}`);

        setTicketType(type);
        setExpo(expoData);
      } catch {
        toast.error("This order could not be loaded.");
        navigate("/dashboard/expos", { replace: true });
      } finally {
        setIsLoading(false);
      }
    }

    load();
  }, [ticketTypeId, date, navigate]);

  function validate(): CardErrors {
    const found: CardErrors = {};

    if (name.trim().length < 3) found.name = "Enter the name on the card.";
    if (!isValidCardNumber(number))
      found.number = "Enter a valid 16-digit card number.";
    if (!isValidExpiry(expiry))
      found.expiry = "Use MM/YY and a date in the future.";
    if (!isValidCvc(cvc)) found.cvc = "Enter the 3-digit code.";

    return found;
  }

  async function handlePay(event: FormEvent) {
    event.preventDefault();

    const found = validate();
    setErrors(found);

    if (Object.keys(found).length > 0 || !ticketType || !date) return;

    setIsPaying(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, FAKE_PAYMENT_DELAY));

      // Only the ticket is sent to the server. The card details stay in this page.
      await apiRequest("/tickets/purchase", {
        method: "POST",
        body: { ticket_type_id: ticketType.id, date_from: `${date}T09:00:00` },
      });

      setName("");
      setNumber("");
      setExpiry("");
      setCvc("");
      setIsPaid(true);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The payment failed.",
      );
    } finally {
      setIsPaying(false);
    }
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <p>Loading order...</p>
      </DashboardLayout>
    );
  }

  if (!ticketType || !expo || !date) return null;

  if (isPaid) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-md space-y-4 rounded-xl border bg-background p-8 text-center">
          <CheckCircle2 className="mx-auto size-12 text-green-600" />
          <h1 className="text-2xl font-bold">Payment successful</h1>
          <p className="text-muted-foreground">
            Your {ticketType.name} ticket for {expo.title} is ready. Valid from{" "}
            {formatDate(date)}.
          </p>
          <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-center">
            <Button
              nativeButton={false}
              render={<Link to="/dashboard/tickets" />}
            >
              View my tickets
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link to="/dashboard/expos" />}
            >
              Back to exhibitions
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <h1 className="text-2xl font-bold">Checkout</h1>

        <div className="flex gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <Info className="mt-0.5 size-4 shrink-0" />
          <p>
            This is a demo checkout. No real payment is made, so do not enter a
            real card. Use the test card <strong>4242 4242 4242 4242</strong>,
            any future date and any 3 digits.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-5">
          <form
            onSubmit={handlePay}
            noValidate
            className="space-y-4 rounded-xl border bg-background p-6 md:col-span-3"
          >
            <h2 className="text-lg font-semibold">Payment details</h2>

            <div className="space-y-2">
              <Label htmlFor="cardName">Name on card</Label>
              <Input
                id="cardName"
                autoComplete="off"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="cardNumber">Card number</Label>
              <Input
                id="cardNumber"
                inputMode="numeric"
                autoComplete="off"
                placeholder="4242 4242 4242 4242"
                value={number}
                onChange={(event) =>
                  setNumber(formatCardNumber(event.target.value))
                }
              />
              {errors.number && (
                <p className="text-sm text-destructive">{errors.number}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cardExpiry">Expiry</Label>
                <Input
                  id="cardExpiry"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="MM/YY"
                  value={expiry}
                  onChange={(event) =>
                    setExpiry(formatExpiry(event.target.value))
                  }
                />
                {errors.expiry && (
                  <p className="text-sm text-destructive">{errors.expiry}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="cardCvc">CVC</Label>
                <Input
                  id="cardCvc"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="123"
                  maxLength={3}
                  value={cvc}
                  onChange={(event) =>
                    setCvc(event.target.value.replace(/\D/g, ""))
                  }
                />
                {errors.cvc && (
                  <p className="text-sm text-destructive">{errors.cvc}</p>
                )}
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isPaying}>
              {isPaying
                ? "Processing payment..."
                : `Pay ${formatPrice(ticketType.price)}`}
            </Button>
          </form>

          <aside className="space-y-3 self-start rounded-xl border bg-background p-6 md:col-span-2">
            <h2 className="text-lg font-semibold">Order summary</h2>

            <div>
              <p className="font-medium">{expo.title}</p>
              <p className="text-sm text-muted-foreground">{ticketType.name}</p>
            </div>

            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Valid from</span>
                <span>{formatDate(date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Valid for</span>
                <span>
                  {ticketType.valid_days_count}{" "}
                  {ticketType.valid_days_count === 1 ? "day" : "days"}
                </span>
              </div>
            </div>

            <div className="flex justify-between border-t pt-3 font-semibold">
              <span>Total</span>
              <span>{formatPrice(ticketType.price)}</span>
            </div>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Checkout;
