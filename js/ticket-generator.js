let currentName = '', currentEmail = '', currentBarcodeValue = '';

function renderTicket(name, email) {
  currentBarcodeValue = `FESTY-GC-${name.toUpperCase().replace(/\s+/g, '-')}`;
  document.getElementById('ticketHolderName').textContent = name.toUpperCase();
  document.getElementById('ticketEmail').textContent = email;
  JsBarcode('#barcodeCanvas', currentBarcodeValue, {
    format: 'CODE128',
    width: 1.8,
    height: 45,
    displayValue: false,
    margin: 0,
    background: 'transparent',
    lineColor: '#E8B84B'
  });
}

async function sendTicketEmail(name, email) {
  const code = currentBarcodeValue;
  const b64 = await new Promise(resolve => {
    const cvs = document.createElement('canvas');
    JsBarcode(cvs, code, {
      format: 'CODE128',
      width: 2,
      height: 60,
      displayValue: false,
      margin: 10,
      background: '#ffffff',
      lineColor: '#000000'
    });
    setTimeout(() => resolve(cvs.toDataURL('image/png')), 150);
  });

  return emailjs.send(CONFIG.emailJS.serviceID, CONFIG.emailJS.templateID, {
    to_name: name,
    to_email: email,
    name,
    email,
    ticket_code: code,
    event: CONFIG.event.name,
    lieu: CONFIG.event.location,
    date: CONFIG.event.date,
    heure: CONFIG.event.time,
    type: CONFIG.event.type,
    restauration: CONFIG.event.restauration,
    tarif: `${CONFIG.event.price} ${CONFIG.event.currency}`,
    barcode_image: b64
  });
}