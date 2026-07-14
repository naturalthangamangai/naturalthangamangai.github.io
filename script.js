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
const copyUpiButton = document.getElementById("copyUpi");
const upiHint = document.getElementById("upiHint");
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
  const upiUrl = `upi://pay?pa=${upiIdValue}&pn=${businessName}&am=${amountValue}&cu=INR&tn=${transactionNote}`;
  const isAndroid = /Android/i.test(navigator.userAgent);
  if (!isAndroid) {
    return upiUrl;
  }

  const intentPackage = "com.google.android.apps.nbu.paisa.user";
  return `intent://pay?pa=${upiIdValue}&pn=${businessName}&am=${amountValue}&cu=INR&tn=${transactionNote}#Intent;scheme=upi;package=${intentPackage};end`;
}

function tryClipboardCopy(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }

  return new Promise((resolve, reject) => {
    const tempInput = document.createElement("textarea");
    tempInput.value = text;
    tempInput.setAttribute("readonly", "");
    tempInput.style.position = "absolute";
    tempInput.style.left = "-9999px";
    document.body.appendChild(tempInput);
    tempInput.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(tempInput);
    if (copied) {
      resolve();
    } else {
      reject(new Error("Copy failed"));
    }
  });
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

document.getElementById("generateBill").addEventListener("click", buildBill);

document.getElementById("printBill").addEventListener("click", () => window.print());

upiLink.addEventListener("click", (event) => {
  event.preventDefault();
  const total = getTotal();
  const url = makeUpiUrl(total);
  window.location.href = url;
});

copyUpiButton.addEventListener("click", async () => {
  const upiId = upiIdEl.textContent.trim();
  try {
    await tryClipboardCopy(upiId);
    upiHint.textContent = "UPI ID copied to clipboard.";
  } catch {
    upiHint.textContent = "Copy failed. Please long-press the UPI ID and copy it manually.";
  }
});

function refreshPaymentSection() {
  const total = getTotal();
  upiLink.href = makeUpiUrl(total);
  upiLink.setAttribute("target", "_self");
  upiHint.textContent = /Android/i.test(navigator.userAgent)
    ? "Android Chrome may open the configured UPI app directly. If not, use copy link."
    : "If your browser blocks direct opening, use copy link and paste it into your payment app.";
}

refreshPaymentSection();

updateTotals();
