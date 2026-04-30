function validateForm() {
  const name = document.getElementById('fullName').value.trim();
  const email = document.getElementById('emailAddress').value.trim();

  if (!name) return alert("Veuillez entrer votre nom complet.");
  if (!email || !email.includes("@")) return alert("Veuillez entrer un email valide.");

  currentName = name;
  currentEmail = email;
  document.getElementById('displayUserName').textContent = name;
  removeErrorMessage();

  const btn = document.getElementById('validateInfoBtn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Vérification...';

  showLoading(3000).then(() => {
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-arrow-right"></i> Continuer';

    if (CONFIG.developerEmails.includes(email.toLowerCase())) {
      document.getElementById('stepForm').classList.add('hidden');
      handlePaymentSuccess();
    } else {
      document.getElementById('stepForm').classList.add('hidden');
      document.getElementById('stepPayment').classList.remove('hidden');
    }
  });
}

function goBackToForm() {
  document.getElementById('stepForm').classList.remove('hidden');
  document.getElementById('stepPayment').classList.add('hidden');
  document.getElementById('stepTicket').classList.add('hidden');
  document.getElementById('fullName').value = '';
  document.getElementById('emailAddress').value = '';
  removeErrorMessage();
}

function init() {
  document.getElementById('validateInfoBtn').addEventListener('click', validateForm);
  document.getElementById('payNowBtn').addEventListener('click', initializePayment);
  document.getElementById('backToFormBtn').addEventListener('click', goBackToForm);
  document.getElementById('downloadPdfAction').addEventListener('click', downloadTicketPDF);
  document.getElementById('downloadImgAction').addEventListener('click', downloadTicketImage);

  document.getElementById('fullName').addEventListener('keypress', e => {
    if (e.key === 'Enter') document.getElementById('emailAddress').focus();
  });
  document.getElementById('emailAddress').addEventListener('keypress', e => {
    if (e.key === 'Enter') validateForm();
  });
}

document.addEventListener('DOMContentLoaded', init);