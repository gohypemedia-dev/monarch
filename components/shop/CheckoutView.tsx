"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banknote, CreditCard, Landmark, Lock, Send, ShieldCheck, ShoppingBag, Smartphone, UserRound, type LucideIcon } from "lucide-react";
import { useCart } from "../cart/CartProvider";
import { saveOrder, useAccount, type SavedOrder } from "../account/useAccount";
import { PAY_METHODS, ROLES, SHIPPING, priceCart, type PayMethod, type ShippingMethod } from "@/data/shop";
import { EMPTY_CUSTOMER, INDIAN_STATES, validateCustomer, type Customer, type CustomerErrors } from "@/data/checkout";
import { BRAND } from "@/data/spices";

const PAY_ICONS: Record<PayMethod, LucideIcon> = { upi: Smartphone, card: CreditCard, netbanking: Landmark, cod: Banknote, bank: Landmark };

const CUSTOMER_KEY = "mf-checkout-customer";
export const LAST_ORDER_KEY = "mf-last-order";

type RazorpaySuccess = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayInstance = { open: () => void; on: (event: string, handler: (response: { error?: { description?: string } }) => void) => void };
type RazorpayConstructor = new (options: Record<string, unknown>) => RazorpayInstance;

let checkoutScript: Promise<void> | null = null;
function loadRazorpay(): Promise<void> {
  if ((window as unknown as { Razorpay?: RazorpayConstructor }).Razorpay) return Promise.resolve();
  checkoutScript ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      checkoutScript = null;
      reject(new Error("Payment window could not load"));
    };
    document.head.appendChild(script);
  });
  return checkoutScript;
}

const FIELD = "w-full h-12 px-4 rounded-[var(--radius-sm)] border bg-white text-[15px] text-[#30241e] placeholder:text-[#a89a8c] focus:outline-none focus:border-[#B65A3C] focus:ring-1 focus:ring-[#B65A3C]";

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-[var(--radius-lg)] bg-white border border-[#dedad3] p-5 shadow-[var(--shadow-card)] sm:p-7">
      <legend className="sr-only">{title}</legend>
      <h2 className="font-serif text-2xl text-[#1f1a16] mb-5">{title}</h2>
      {children}
    </fieldset>
  );
}

export default function CheckoutView() {
  const cart = useCart();
  const { role, money } = cart;
  const buyer = ROLES[role];
  const account = useAccount();
  const router = useRouter();
  const [customer, setCustomer] = useState<Customer>(EMPTY_CUSTOMER);
  const [errors, setErrors] = useState<CustomerErrors>({});
  const [method, setMethod] = useState<ShippingMethod>("standard");
  const [payment, setPayment] = useState<PayMethod>(buyer.pay[0]);
  const [status, setStatus] = useState<"idle" | "working">("idle");
  const [message, setMessage] = useState("");

  // Phones: a sticky pay bar while the summary's own button is off screen.
  const submitRef = useRef<HTMLButtonElement>(null);
  const alertRef = useRef<HTMLParagraphElement>(null);
  const [showBar, setShowBar] = useState(false);
  useEffect(() => {
    const node = submitRef.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setShowBar(!entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, [cart.ready]);
  // A problem reported after paying from the sticky bar scrolls into view.
  useEffect(() => {
    if (message) alertRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [message]);

  useEffect(() => setPayment(ROLES[role].pay[0]), [role]);

  // Remember delivery details on this device for the next order.
  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(CUSTOMER_KEY) ?? "null");
      if (saved && typeof saved === "object") setCustomer({ ...EMPTY_CUSTOMER, ...saved });
    } catch {
      /* Ignore unreadable saved details. */
    }
  }, []);

  // Fill in the signed-in phone or email if the field is empty.
  useEffect(() => {
    const user = account.user;
    if (!user) return;
    setCustomer(current =>
      user.channel === "email"
        ? current.email ? current : { ...current, email: user.id }
        : current.phone ? current : { ...current, phone: user.id.replace(/^\+91/, "") },
    );
  }, [account.user]);

  const totals = priceCart(role, cart.items, method);
  const exporter = role === "exporter";
  const online = !buyer.quote && PAY_METHODS[payment].online;

  const update = (key: keyof Customer) => (event: { target: { value: string } }) => {
    setCustomer(current => ({ ...current, [key]: event.target.value }));
    if (errors[key]) setErrors(current => ({ ...current, [key]: undefined }));
  };

  function finish(order: SavedOrder) {
    saveOrder(order);
    try {
      window.sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
    } catch {
      /* The confirmation page falls back to a generic message. */
    }
    cart.clear();
    router.push("/order/success");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    const check = validateCustomer(customer, role);
    setErrors(check.errors);
    if (Object.keys(check.errors).length > 0) {
      document.getElementById(`checkout-${Object.keys(check.errors)[0]}`)?.focus();
      return;
    }
    try {
      window.localStorage.setItem(CUSTOMER_KEY, JSON.stringify(check.customer));
    } catch {
      /* Saving details is optional. */
    }

    const payload = { role, items: cart.items, shipping: method, payment, customer: check.customer };
    const summary = { name: check.customer.name, email: check.customer.email, city: check.customer.city };
    setStatus("working");

    // Cash on delivery, bank transfer and export quotations.
    if (!online) {
      try {
        const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        const data = await response.json();
        if (!response.ok) {
          if (data.fields) setErrors(data.fields);
          throw new Error(data.error || "We couldn't place your order.");
        }
        finish({
          receipt: data.receipt,
          date: new Date().toISOString(),
          role,
          status: buyer.quote ? "quote" : "placed",
          payment: buyer.quote ? "quote" : payment,
          method,
          totals: data.totals,
          next: data.next,
          customer: summary,
        });
      } catch (error) {
        setStatus("idle");
        setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
      }
      return;
    }

    // UPI, card and net banking through Razorpay.
    try {
      const [response] = await Promise.all([
        fetch("/api/checkout/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }),
        loadRazorpay(),
      ]);
      const order = await response.json();
      if (!response.ok) {
        if (order.fields) setErrors(order.fields);
        throw new Error(order.error || "We couldn't start the payment.");
      }

      const Razorpay = (window as unknown as { Razorpay: RazorpayConstructor }).Razorpay;
      const checkout = new Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: BRAND.name,
        description: `Order ${order.receipt}`,
        image: `${window.location.origin}${BRAND.crest}`,
        prefill: { name: check.customer.name, email: check.customer.email, contact: `+91${check.customer.phone}`, method: payment === "netbanking" ? "netbanking" : payment },
        notes: { receipt: order.receipt },
        theme: { color: "#B65A3C" },
        modal: {
          ondismiss: () => {
            setStatus("idle");
            setMessage("Payment was cancelled. Your cart is saved, so you can try again.");
          },
        },
        handler: async (result: RazorpaySuccess) => {
          const verify = await fetch("/api/checkout/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(result) });
          const verified = await verify.json().catch(() => ({ ok: false }));
          if (!verify.ok || !verified.ok) {
            setStatus("idle");
            setMessage(`We received a payment response but couldn't verify it. Please contact ${BRAND.email} with payment ID ${result.razorpay_payment_id}.`);
            return;
          }
          finish({
            receipt: order.receipt,
            date: new Date().toISOString(),
            role,
            status: "paid",
            payment,
            paymentId: result.razorpay_payment_id,
            method,
            totals: order.totals,
            customer: summary,
          });
        },
      });
      checkout.on("payment.failed", response => {
        setMessage(response.error?.description ? `Payment failed: ${response.error.description}` : "Payment failed. Please try another method.");
      });
      checkout.open();
    } catch (error) {
      setStatus("idle");
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  }

  if (cart.ready && totals.lines.length === 0) {
    return (
      <section className="section-space">
        <div className="site-container text-center max-w-[520px]">
          <span className="inline-grid place-items-center w-16 h-16 rounded-full bg-[#B65A3C]/8 text-[#B65A3C]"><ShoppingBag size={26} /></span>
          <h1 className="section-title mt-5">Your {buyer.quote ? "quote" : "cart"} is <em>empty.</em></h1>
          <p className="section-lead mx-auto">Add a few spices and come back to check out.</p>
          <Link href="/shop" className="mt-6 inline-flex px-6 py-3 rounded-[var(--radius)] bg-[#B65A3C] hover:bg-[#8E432B] text-white text-sm font-semibold transition-colors">Shop all spices</Link>
        </div>
      </section>
    );
  }

  const field = (key: keyof Customer, label: string, props: Record<string, unknown> = {}) => (
    <label className="block">
      <span className="block text-[13px] font-semibold text-[#30241e] mb-1.5">{label}</span>
      <input
        id={`checkout-${key}`}
        value={customer[key]}
        onChange={update(key)}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `checkout-${key}-error` : undefined}
        className={`${FIELD} ${errors[key] ? "border-[#b42318]" : "border-[#d9d4cc]"}`}
        {...props}
      />
      {errors[key] && <span id={`checkout-${key}-error`} className="block mt-1 text-xs text-[#b42318]">{errors[key]}</span>}
    </label>
  );

  const submitLabel = status === "working"
    ? online ? "Opening secure payment…" : "Sending…"
    : buyer.quote ? "Request quotation"
    : online ? `Pay ${money(totals.total)}`
    : payment === "cod" ? `Place order · pay ${money(totals.total)} on delivery`
    : "Place order";

  return (
    <section className="pt-8 sm:pt-12 pb-[var(--section-space)]">
      <div className="site-container">
        <h1 className="section-title">{buyer.quote ? "Request a quotation" : "Checkout"}</h1>

        <form id="checkout-form" onSubmit={submit} noValidate className="mt-8 sm:mt-10 grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-8 lg:gap-14 items-start">
          <div className="space-y-6">
            {!account.loading && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] bg-[#fdfcfa] border border-[#dedad3] px-5 py-4 text-sm">
                <span className="inline-flex items-center gap-2 text-[#5d5148]">
                  <UserRound size={17} className="text-[#B65A3C]" />
                  {account.user ? <>Signed in as <strong className="text-[#30241e]">{account.user.id}</strong></> : "Have an account? Sign in to fill in your details."}
                </span>
                {!account.user && <Link href="/account" className="font-semibold text-[#B65A3C] hover:underline underline-offset-4">Sign in</Link>}
              </div>
            )}

            <Card title="Contact">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">{field("name", "Full name", { autoComplete: "name" })}</div>
                {field("phone", exporter ? "Phone with country code" : "Mobile number", { autoComplete: exporter ? "tel" : "tel-national", inputMode: "tel", placeholder: exporter ? "+971 50 123 4567" : "10-digit mobile" })}
                {field("email", "Email", { type: "email", autoComplete: "email", placeholder: "For your receipt" })}
                {role !== "customer" && <div className={role === "exporter" ? "sm:col-span-2" : ""}>{field("company", exporter ? "Company" : "Business name", { autoComplete: "organization" })}</div>}
                {(role === "retailer" || role === "wholesaler") && field("gstin", "GSTIN (optional)", { placeholder: "For a GST invoice", maxLength: 15 })}
              </div>
            </Card>

            <Card title={exporter ? "Destination" : "Delivery address"}>
              {exporter ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {field("country", "Country", { autoComplete: "country-name" })}
                  {field("city", "City or port of discharge", { autoComplete: "address-level2" })}
                  <div className="sm:col-span-2">{field("address1", "Company address (optional)", { autoComplete: "street-address" })}</div>
                  <label className="block sm:col-span-2">
                    <span className="block text-[13px] font-semibold text-[#30241e] mb-1.5">Requirements (optional)</span>
                    <textarea id="checkout-notes" value={customer.notes} onChange={update("notes")} rows={4} placeholder="Incoterms, labelling, certificates, target delivery date…" className="w-full px-4 py-3 rounded-[var(--radius-sm)] border border-[#d9d4cc] bg-white text-[15px] text-[#30241e] placeholder:text-[#a89a8c] focus:outline-none focus:border-[#B65A3C] focus:ring-1 focus:ring-[#B65A3C]" />
                  </label>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">{field("address1", "House no., building, street", { autoComplete: "address-line1" })}</div>
                  <div className="sm:col-span-2">{field("address2", "Area, landmark (optional)", { autoComplete: "address-line2" })}</div>
                  {field("city", "City", { autoComplete: "address-level2" })}
                  {field("pincode", "PIN code", { autoComplete: "postal-code", inputMode: "numeric", maxLength: 6 })}
                  <label className="block sm:col-span-2">
                    <span className="block text-[13px] font-semibold text-[#30241e] mb-1.5">State</span>
                    <select id="checkout-state" value={customer.state} onChange={update("state")} autoComplete="address-level1" aria-invalid={Boolean(errors.state)} className={`${FIELD} cursor-pointer ${errors.state ? "border-[#b42318]" : "border-[#d9d4cc]"}`}>
                      <option value="">Choose your state</option>
                      {INDIAN_STATES.map(state => <option key={state} value={state}>{state}</option>)}
                    </select>
                    {errors.state && <span className="block mt-1 text-xs text-[#b42318]">{errors.state}</span>}
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="block text-[13px] font-semibold text-[#30241e] mb-1.5">Delivery instructions (optional)</span>
                    <input id="checkout-notes" value={customer.notes} onChange={update("notes")} className={`${FIELD} border-[#d9d4cc]`} placeholder="Gate code, preferred time…" />
                  </label>
                </div>
              )}
            </Card>

            {role === "customer" && (
              <Card title="Delivery">
                <div className="grid sm:grid-cols-2 gap-3">
                  {(Object.keys(SHIPPING) as ShippingMethod[]).map(key => {
                    const rule = SHIPPING[key];
                    const fee = priceCart(role, cart.items, key).shipping;
                    return (
                      <label key={key} className={`flex items-start gap-3 rounded-[var(--radius)] border p-4 cursor-pointer transition-colors ${method === key ? "border-[#B65A3C] bg-[#faf4ec]" : "border-[#d9d4cc] hover:border-[#B65A3C]/50"}`}>
                        <input type="radio" name="shipping" value={key} checked={method === key} onChange={() => setMethod(key)} className="mt-1 accent-[#B65A3C]" />
                        <span className="flex-1">
                          <span className="flex justify-between gap-2 text-sm font-semibold text-[#30241e]">{rule.label}<span className="tabular-nums lining-nums">{fee === 0 ? "Free" : money(fee)}</span></span>
                          <span className="block text-xs text-[#75675d] mt-0.5">{rule.eta}{rule.freeOver ? ` · free over ${money(rule.freeOver)}` : ""}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </Card>
            )}

            {!buyer.quote && (
              <Card title="Payment">
                <div className="grid sm:grid-cols-2 gap-3">
                  {buyer.pay.map(key => {
                    const Icon = PAY_ICONS[key];
                    return (
                      <label key={key} className={`flex items-start gap-3 rounded-[var(--radius)] border p-4 cursor-pointer transition-colors ${payment === key ? "border-[#B65A3C] bg-[#faf4ec]" : "border-[#d9d4cc] hover:border-[#B65A3C]/50"}`}>
                        <input type="radio" name="payment" value={key} checked={payment === key} onChange={() => setPayment(key)} className="mt-1 accent-[#B65A3C]" />
                        <span className="flex-1 min-w-0">
                          <span className="block text-sm font-semibold text-[#30241e]">{PAY_METHODS[key].label}</span>
                          <span className="block text-xs text-[#75675d] mt-0.5">{PAY_METHODS[key].sub}</span>
                        </span>
                        <Icon className={`w-5 h-5 shrink-0 ${payment === key ? "text-[#B65A3C]" : "text-[#a3958a]"}`} strokeWidth={1.6} aria-hidden="true" />
                      </label>
                    );
                  })}
                </div>
                {online && (
                  <p className="mt-4 flex items-start gap-2 text-xs text-[#75675d]">
                    <ShieldCheck className="w-4 h-4 shrink-0 text-[#2f7a46]" strokeWidth={1.8} aria-hidden="true" />
                    You enter your {payment === "upi" ? "UPI details" : payment === "card" ? "card details" : "bank login"} on Razorpay&apos;s secure payment window. We never see or store them.
                  </p>
                )}
              </Card>
            )}
          </div>

          {/* Summary */}
          <aside className="lg:sticky lg:top-32 rounded-[var(--radius-lg)] bg-white border border-[#e6e1d9] shadow-[var(--shadow-card)] p-5 sm:p-7" aria-label="Order summary">
            <h2 className="font-serif text-2xl text-[#1f1a16]">Your {buyer.quote ? "quote" : "order"}</h2>
            <ul className="mt-4 divide-y divide-[#e7e4e0]">
              {totals.lines.map(line => (
                <li key={line.key} className="flex gap-3 py-3">
                  <span className="relative shrink-0 w-14 h-14 rounded-[var(--radius)] bg-white border border-[#e6e3de]">
                    <Image src={line.image} alt="" fill sizes="56px" className="object-contain p-1" />
                    <span className="absolute -top-2 -right-2 min-w-5 h-5 px-1 grid place-items-center rounded-full bg-[#B65A3C] text-white text-[11px] font-semibold tabular-nums lining-nums">{line.qty}</span>
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-semibold text-[#30241e] truncate">{line.name}</span>
                    <span className="block text-xs text-[#75675d]">{line.variant}{line.discount ? ` · −${Math.round(line.discount * 100)}%` : ""}</span>
                  </span>
                  <span className="text-sm tabular-nums lining-nums text-[#30241e]">{money(line.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 pt-4 border-t border-[#dedad3] space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-[#5d5148]">Items</dt><dd className="tabular-nums lining-nums">{money(totals.subtotal)}</dd></div>
              {role === "customer" ? (
                <div className="flex justify-between"><dt className="text-[#5d5148]">Delivery</dt><dd className="tabular-nums lining-nums">{totals.shipping === 0 ? "Free" : money(totals.shipping)}</dd></div>
              ) : (
                <div className="flex justify-between"><dt className="text-[#5d5148]">Total weight</dt><dd className="tabular-nums lining-nums">{Math.round(totals.kg * 100) / 100} kg</dd></div>
              )}
              <div className="flex justify-between items-baseline pt-3 border-t border-[#dedad3]">
                <dt className="font-semibold text-[#30241e]">{buyer.quote ? "Indicative total" : "Total"}</dt>
                <dd className="font-serif text-3xl text-[#1f1a16] tabular-nums lining-nums">{money(totals.total)}</dd>
              </div>
              <p className="text-xs text-[#75675d]">
                {role === "customer" ? "Inclusive of all taxes." : buyer.quote ? "Final price, freight and terms are confirmed in your quotation." : "Trade prices before GST. Freight is confirmed with your invoice."}
                {cart.currency !== "INR" && !buyer.quote ? " Payments are charged in Indian rupees." : ""}
              </p>
            </dl>

            {totals.belowMinimum && <p className="mt-4 rounded-[var(--radius)] bg-[#fdf0ef] border border-[#f1d4d4] px-4 py-3 text-sm text-[#8a1c13]">Some items are below their minimum order. Adjust them in your cart.</p>}
            {message && <p ref={alertRef} role="alert" className="mt-4 rounded-[var(--radius)] bg-[#fdf0ef] border border-[#f1d4d4] px-4 py-3 text-sm text-[#8a1c13]">{message}</p>}

            <button
              ref={submitRef}
              type="submit"
              disabled={status === "working" || !cart.ready || totals.belowMinimum}
              className="mt-5 w-full min-h-14 px-4 inline-flex items-center justify-center gap-2 rounded-[var(--radius)] bg-[#B65A3C] hover:bg-[#8E432B] disabled:opacity-60 disabled:cursor-not-allowed text-white text-base font-semibold transition-colors cursor-pointer"
            >
              {online ? <Lock size={17} /> : <Send size={17} />}
              {submitLabel}
            </button>
            <p className="mt-3 text-center text-xs text-[#75675d]">
              {online ? "UPI, cards, net banking and wallets via Razorpay." : buyer.quote ? "Our export team replies with a quotation and next steps." : PAY_METHODS[payment].sub + "."}
            </p>
          </aside>
        </form>
      </div>

      {/* Sticky pay bar on phones */}
      <div
        className={`lg:hidden fixed inset-x-0 bottom-0 z-[65] flex items-center gap-3 px-4 pt-3 safe-bottom bg-[#fdfcfa]/95 backdrop-blur-md border-t border-[#dedad3] shadow-[0_-12px_30px_-18px_rgba(40,12,6,0.35)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${showBar ? "translate-y-0" : "translate-y-[110%]"}`}
        aria-hidden={!showBar || undefined}
      >
        <span className="flex-1 min-w-0">
          <span className="block text-[11px] text-[#8b7a6c]">{buyer.quote ? "Indicative total" : "Total"}</span>
          <span className="block font-serif text-2xl leading-none text-[#1f1a16] tabular-nums lining-nums">{money(totals.total)}</span>
        </span>
        <button
          type="submit"
          form="checkout-form"
          tabIndex={showBar ? 0 : -1}
          disabled={status === "working" || !cart.ready || totals.belowMinimum}
          className="h-12 px-5 inline-flex items-center justify-center gap-2 rounded-[var(--radius)] bg-[#B65A3C] disabled:opacity-60 text-white text-[15px] font-semibold cursor-pointer whitespace-nowrap"
        >
          {online ? <Lock size={16} /> : <Send size={16} />}
          {status === "working" ? "Please wait…" : buyer.quote ? "Request quote" : online ? "Pay now" : "Place order"}
        </button>
      </div>
    </section>
  );
}
