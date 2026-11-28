import { useRef, useState } from "react";
import { orderTotal } from "./orderTotal.js";
import { validateOrder } from "./validateOrder.js";

export const STEPS = ["datos", "pago", "resumen"];
export const EMPTY_FORM = { name: "", email: "", phone: "", address: "", method: "card" };

// Fields validated by each step. "resumen" has none and does not advance.
const STEP_FIELDS = {
  datos: ["name", "email", "phone", "address"],
  pago: ["payment"],
};

export function useCheckout({ lines, catalog, createOrder }) {
  const [step, setStep] = useState("datos");
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  // Synchronous guard: state updates are batched, so `submitting` alone would
  // let two clicks in the same tick both reach createOrder.
  const inFlight = useRef(false);

  const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }));

  const next = () => {
    const fields = STEP_FIELDS[step];
    if (!fields) return false;

    const found = validateOrder(
      {
        customer: { name: form.name, email: form.email, phone: form.phone, address: form.address },
        lines,
        payment: { method: form.method },
      },
      catalog
    );
    const stepErrors = {};
    for (const item of found) if (fields.includes(item.field)) stepErrors[item.field] = item.code;

    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return false;
    }

    setErrors({});
    setStep(STEPS[STEPS.indexOf(step) + 1]);
    return true;
  };

  const back = () => {
    setErrors({});
    setStep((current) => STEPS[Math.max(STEPS.indexOf(current) - 1, 0)]);
  };

  const submit = async () => {
    if (step !== "resumen" || inFlight.current) return null;
    inFlight.current = true;
    setSubmitting(true);
    setError(null);

    const payload = {
      customer: { name: form.name, email: form.email, phone: form.phone, address: form.address },
      lines: lines.map(({ productId, qty, price }) => ({ productId, qty, price })),
      payment: { method: form.method },
      total: orderTotal(lines, catalog).total,
    };

    try {
      const created = await createOrder(payload);
      setOrder(created);
      setStep("confirmado");
      return created;
    } catch (err) {
      setError(err);
      return null;
    } finally {
      setSubmitting(false);
      inFlight.current = false;
    }
  };

  const reset = () => {
    setStep("datos");
    setForm(EMPTY_FORM);
    setErrors({});
    setSubmitting(false);
    setOrder(null);
    setError(null);
    inFlight.current = false;
  };

  return { step, form, errors, submitting, order, error, setField, next, back, submit, reset };
}
