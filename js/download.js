function applyDownloadStyle() {
  document.getElementById('ticketContainer').classList.add('ticket-download');
}

function removeDownloadStyle() {
  document.getElementById('ticketContainer').classList.remove('ticket-download');
}

async function downloadTicketPDF() {
  const btn = document.getElementById('downloadPdfAction');
  const container = document.getElementById('ticketOuter');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> PDF...';
  applyDownloadStyle();

  try {
    await document.fonts.ready;
    const canvas = await html2canvas(container, { scale: 3, useCORS: true, backgroundColor: null, logging: false });
    removeDownloadStyle();
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: [69.85, 215.9]
    });
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 215.9, 69.85);
    pdf.save(`${currentBarcodeValue}.pdf`);
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-file-pdf"></i> PDF';
  } catch (err) {
    removeDownloadStyle();
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-file-pdf"></i> PDF';
    alert("Erreur PDF : " + err);
  }
}

async function downloadTicketImage() {
  const btn = document.getElementById('downloadImgAction');
  const container = document.getElementById('ticketOuter');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Image...';
  applyDownloadStyle();

  try {
    await document.fonts.ready;
    const canvas = await html2canvas(container, { scale: 3, useCORS: true, backgroundColor: null, logging: false });
    removeDownloadStyle();
    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = 816;
    finalCanvas.height = 264;
    finalCanvas.getContext('2d').drawImage(canvas, 0, 0, 816, 264);
    const a = document.createElement('a');
    a.download = `${currentBarcodeValue}.png`;
    a.href = finalCanvas.toDataURL('image/png');
    a.click();
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-image"></i> Image';
  } catch (err) {
    removeDownloadStyle();
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-image"></i> Image';
    alert("Erreur image : " + err);
  }
}