function showLoading(duration = 3000) {
  const overlay = document.getElementById('loadingOverlay');
  overlay.classList.remove('hidden');
  const bar = overlay.querySelector('.loading-progress-bar');
  bar.style.animation = 'none';
  bar.offsetHeight;
  bar.style.animation = `progress ${duration}ms ease-in-out`;
  return new Promise(resolve => {
    setTimeout(() => {
      overlay.style.animation = 'fadeOut 0.3s ease';
      setTimeout(() => {
        overlay.classList.add('hidden');
        overlay.style.animation = '';
        resolve();
      }, 300);
    }, duration);
  });
}

function removeErrorMessage() {
  const err = document.querySelector('.error-note');
  if (err) err.remove();
}

function handlePaymentSuccess() {
  renderTicket(currentName, currentEmail);
  document.getElementById('stepPayment').classList.add('hidden');
  document.getElementById('stepTicket').classList.remove('hidden');
  removeErrorMessage();
  sendTicketEmail(currentName, currentEmail)
    .then(() => document.getElementById('successNote').innerHTML = '<i class="fas fa-circle-check"></i> Ticket envoyé à votre adresse.')
    .catch(() => document.getElementById('successNote').innerHTML = '<i class="fas fa-exclamation-triangle"></i> Ticket affiché. Téléchargez‑le.');
}

function handlePaymentFailure(msg) {
  const btn = document.getElementById('payNowBtn');
  btn.disabled = false;
  btn.innerHTML = `<i class="fas fa-lock"></i> Payer ${CONFIG.event.price} FCFA via FedaPay`;
  removeErrorMessage();
  const div = document.createElement('div');
  div.className = 'error-note';
  div.innerHTML = `
    <div><i class="fas fa-exclamation-triangle"></i> ${msg}</div>
    <div class="error-support"><i class="fas fa-headset"></i> Support : <a href="mailto:${CONFIG.supportEmail}">${CONFIG.supportEmail}</a></div>
  `;
  document.getElementById('payNowBtn').parentNode.insertBefore(div, document.getElementById('payNowBtn').nextSibling);
  div.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function initializePayment() {
  const btn = document.getElementById('payNowBtn');
  if (!currentName || !currentEmail) return;
  if (typeof FedaPay === 'undefined') {
    return handlePaymentFailure("Service de paiement indisponible. Veuillez réessayer plus tard.");
  }
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Paiement...';
  removeErrorMessage();
  try {
    FedaPay.init({
      public_key: CONFIG.fedaPay.publicKey,
      transaction: {
        amount: CONFIG.event.price,
        description: `Ticket ${CONFIG.event.name} — ${currentName}`
      },
      customer: {
        email: currentEmail,
        lastname: currentName
      },
      onComplete: function(resp) {
        if (resp && (resp.reason === "approved" || (resp.transaction && resp.transaction.status === "approved"))) {
          handlePaymentSuccess();
        } else {
          handlePaymentFailure("Le paiement n'a pas pu être confirmé. Veuillez réessayer.");
        }
      },
      onError: function() {
        handlePaymentFailure("Erreur technique lors du paiement. Veuillez réessayer.");
      }
    }).open();
  } catch (e) {
    btn.disabled = false;
    btn.innerHTML = `<i class="fas fa-lock"></i> Payer ${CONFIG.event.price} FCFA via FedaPay`;
    handlePaymentFailure("Impossible d'initialiser le paiement. Vérifiez votre connexion.");
  }
}