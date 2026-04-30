/**
 * Template PDF - Générateur pour téléchargement
 */

function loadImagePDF(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Image non trouvée: ${src}`));
    img.src = src;
  });
}

function setButtonLoading(btn, isLoading) {
  if (isLoading) {
    btn.disabled = true;
    btn.dataset.originalHTML = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Génération...';
  }
}

function showButtonFeedback(btn, icon, text, duration = 2000) {
  const originalHTML = btn.dataset.originalHTML;
  btn.innerHTML = `<i class="fas fa-${icon}"></i> ${text}`;
  setTimeout(() => {
    btn.disabled = false;
    btn.innerHTML = originalHTML;
  }, duration);
}

async function downloadTicketPDF() {
  const btn = document.getElementById('downloadPdfAction');
  
  if (typeof window.jspdf === 'undefined') {
    alert('Bibliothèque PDF non chargée. Rafraîchissez la page.');
    return;
  }

  setButtonLoading(btn, true);

  try {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a5'
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // === ARRIÈRE-PLAN (image + couche semi-transparente) ===
    try {
      const bgImage = await loadImagePDF(CONFIG.assets.ticketBackground);
      pdf.addImage(bgImage, 'PNG', 0, 0, pageWidth, pageHeight);
    } catch (error) {
      console.warn('Image de fond non trouvée, fond noir utilisé');
      pdf.setFillColor(13, 11, 16);
      pdf.rect(0, 0, pageWidth, pageHeight, 'F');
    }
    
    // Couche semi-transparente pour une lisibilité parfaite
    pdf.setFillColor(13, 11, 16);
    pdf.setGState(new pdf.GState({ opacity: 0.7 }));
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');
    pdf.setGState(new pdf.GState({ opacity: 1 }));
    
    // Bandeau doré en haut
    pdf.setFillColor(232, 184, 75);
    pdf.rect(0, 0, pageWidth, 10, 'F');
    
    // === NOUVEAU : Titre FESTY GC dans le bandeau doré ===
    pdf.setTextColor(13, 11, 16);  // noir profond
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(18);
    pdf.text('FESTY GC', pageWidth / 2, 7, { align: 'center' });  // centré dans le bandeau
    
    // === SOUS-TITRE : CONFIRMATION DE RÉSERVATION (juste sous le bandeau) ===
    pdf.setTextColor(255, 255, 255);  // blanc pour contraster sur le fond sombre
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.text('CONFIRMATION DE RÉSERVATION', pageWidth / 2, 16, { align: 'center' });
    
    // Ligne séparatrice
    pdf.setDrawColor(232, 184, 75);
    pdf.setLineWidth(0.3);
    pdf.line(15, 22, pageWidth - 15, 22);
    
    // Carte d'informations (inchangée)
    pdf.setFillColor(26, 23, 32);
    pdf.roundedRect(12, 28, pageWidth - 24, 55, 3, 3, 'F');
    
    // Titulaire
    pdf.setTextColor(180, 180, 180);
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    pdf.text('TITULAIRE', 20, 38);
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.text(currentName.toUpperCase(), 20, 46);
    
    // Email
    pdf.setTextColor(180, 180, 180);
    pdf.setFontSize(8);
    pdf.text('EMAIL', 20, 56);
    pdf.setTextColor(200, 200, 200);
    pdf.setFontSize(10);
    pdf.text(currentEmail, 20, 63);
    
    // Date
    pdf.setTextColor(180, 180, 180);
    pdf.setFontSize(8);
    pdf.text('DATE', pageWidth / 2 + 10, 38);
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(11);
    pdf.text(CONFIG.event.date, pageWidth / 2 + 10, 46);
    
    // Heure
    pdf.setTextColor(180, 180, 180);
    pdf.setFontSize(8);
    pdf.text('HEURE', pageWidth / 2 + 10, 56);
    pdf.setTextColor(200, 200, 200);
    pdf.setFontSize(11);
    pdf.text(CONFIG.event.time, pageWidth / 2 + 10, 63);
    
    // Ligne
    pdf.setDrawColor(232, 184, 75);
    pdf.setLineWidth(0.2);
    pdf.line(15, 88, pageWidth - 15, 88);
    
    // Lieu
    pdf.setTextColor(180, 180, 180);
    pdf.setFontSize(8);
    pdf.text('LIEU', 20, 98);
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text(CONFIG.event.location, 20, 106);
    
    // Tarif
    pdf.setTextColor(180, 180, 180);
    pdf.setFontSize(8);
    pdf.text('TARIF', pageWidth / 2 + 10, 98);
    pdf.setTextColor(232, 184, 75);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.text(`${CONFIG.event.price} ${CONFIG.event.currency}`, pageWidth / 2 + 10, 106);
    
    // Ligne
    pdf.setDrawColor(232, 184, 75);
    pdf.setLineWidth(0.2);
    pdf.line(15, 118, pageWidth - 15, 118);
    
    // === CODE-BARRES (position au-dessus du pied de page) ===
    const footerLineY = 160;
    const barcodeCanvas = document.getElementById('barcodeCanvas');
    if (barcodeCanvas) {
      const barcodeImg = barcodeCanvas.toDataURL('image/png');
      const barcodeWidth = 90;
      const barcodeHeight = 20;
      const barcodeX = (pageWidth - barcodeWidth) / 2;            // centré
      const barcodeY = footerLineY - barcodeHeight - 5;           // au‑dessus de la ligne
      pdf.addImage(barcodeImg, 'PNG', barcodeX, barcodeY, barcodeWidth, barcodeHeight);
    }
    
    // Pied de page
    pdf.setDrawColor(232, 184, 75);
    pdf.setLineWidth(0.3);
    pdf.line(20, footerLineY, pageWidth - 20, footerLineY);
    
    pdf.setTextColor(200, 200, 200);
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Ce ticket est unique et sécurisé.', pageWidth / 2, footerLineY + 8, { align: 'center' });
    pdf.text('Présentez-le à l\'entrée de l\'événement.', pageWidth / 2, footerLineY + 14, { align: 'center' });
    
    pdf.save(`${currentBarcodeValue}.pdf`);
    showButtonFeedback(btn, 'circle-check', 'PDF Téléchargé !');
    console.log('✅ PDF téléchargé');

  } catch (error) {
    console.error('Erreur PDF:', error);
    btn.disabled = false;
    btn.innerHTML = btn.dataset.originalHTML || '<i class="fas fa-file-pdf"></i> PDF';
    alert('Erreur lors de la génération du PDF.');
  }
}

console.log('✅ Module PDF Template chargé');