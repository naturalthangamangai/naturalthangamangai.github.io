const pricePerPack = 249;

const quantityInput = document.getElementById("quantity");
const customerNameInput = document.getElementById("customerName");
const customerPhoneInput = document.getElementById("customerPhone");
const customerAddressInput = document.getElementById("customerAddress");
const totalPrice = document.getElementById("totalPrice");
const upiIdEl = document.getElementById("upiId");
const paymentBox = document.getElementById("paymentBox");
const payableAmount = document.getElementById("payableAmount");
const upiLink = document.getElementById("upiLink");
const billSection = document.getElementById("billSection");
const billContent = document.getElementById("billContent");

function money(value) {
  return `₹${value.toLocaleString("en-IN")}`;
}

function getQuantity() {
  return Math.max(1, Number(quantityInput.value || 1));
}

function getTotal() {
  return getQuantity() * pricePerPack;
}

function updateTotals() {
  const total = getTotal();
  totalPrice.textContent = money(total);
  payableAmount.textContent = money(total);
}

function getPaymentValues() {
  return {
    upiIdValue: upiIdEl.textContent.trim(),
    amountValue: getTotal().toFixed(2),
    businessName: encodeURIComponent("Website Payment"),
    transactionNote: encodeURIComponent("Order Payment"),
  };
}

function makeUpiUrl(total) {
  const { upiIdValue, amountValue, businessName, transactionNote } = getPaymentValues();
  return `upi://pay?pa=${upiIdValue}&pn=${businessName}&am=${amountValue}&cu=INR&tn=${transactionNote}`;
}

function buildBill() {
  const total = getTotal();
  const name = customerNameInput.value.trim() || "Customer";
  const phone = customerPhoneInput.value.trim() || "Not provided";
  const address = customerAddressInput.value.trim() || "Not provided";
  const orderNo = `TM-${Date.now().toString().slice(-8)}`;
  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  billContent.innerHTML = `
    <div class="bill-summary">
      <div><strong>Bill No:</strong> ${orderNo}</div>
      <div><strong>Date:</strong> ${today}</div>
      <div><strong>Customer:</strong> ${name}</div>
      <div><strong>Phone:</strong> ${phone}</div>
    </div>
    <div class="bill-summary">
      <strong>Delivery Address</strong>
      <div>${address.replace(/\n/g, "<br />")}</div>
    </div>
    <div class="bill-summary">
      <div class="bill-line"><span>Thanga Mangai Ayurvedic Face Wash & Bath Powder</span><span>${getQuantity()} x ${money(pricePerPack)}</span></div>
      <div class="bill-line bill-total"><span>Total</span><span>${money(total)}</span></div>
      <div class="bill-line"><span>UPI ID</span><span>${upiIdEl.textContent.trim()}</span></div>
      <div class="bill-line"><span>Status</span><span>Pending Payment</span></div>
    </div>
  `;

  billSection.hidden = false;
  billSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

document.getElementById("scrollToPurchase").addEventListener("click", () => {
  document.getElementById("purchase").scrollIntoView({ behavior: "smooth", block: "start" });
});

quantityInput.addEventListener("input", updateTotals);

document.getElementById("generatePayment").addEventListener("click", () => {
  const total = getTotal();
  const url = makeUpiUrl(total);
  upiLink.href = url;
  paymentBox.hidden = false;
  paymentBox.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.getElementById("generateBill").addEventListener("click", buildBill);

document.getElementById("printBill").addEventListener("click", () => window.print());

document.addEventListener("DOMContentLoaded", () => {
  const total = getTotal();
  upiLink.href = makeUpiUrl(total);
  paymentBox.hidden = false;
});

updateTotals();
