/**
 * Générateur de PDF pour l'email
 * Crée un PDF avec les mêmes informations que l'email envoyé
 * Avec image d'arrière-plan depuis les assets
 */

/**
 * Génère un PDF avec les informations de réservation
 * Mêmes données que le template EmailJS
 * @param {string} name - Nom du titulaire
 * @param {string} email - Email du titulaire
 * @param {string} ticketNumber - Numéro du ticket
 * @returns {Promise<Blob>} - Le PDF en tant que blob
 */
async function generateConfirmationPDF(name, email, ticketNumber) {
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a5'
  });

  const pageWidth = pdf.internal.pageSize.getWidth();   // 148 mm
  const pageHeight = pdf.internal.pageSize.getHeight();  // 210 mm
  
  // ============================================
  // IMAGE D'ARRIÈRE-PLAN
  // ============================================
  try {
    const bgImage = await loadImage('assets/ticket-bg.png');
    pdf.addImage(bgImage, 'PNG', 0, 0, pageWidth, pageHeight);
  } catch (error) {
    console.warn('⚠️ Image d\'arrière-plan non trouvée, utilisation du fond noir par défaut');
    pdf.setFillColor(13, 11, 16);
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');
  }
  
  // ============================================
  // COUCHE SEMI-TRANSPARENTE POUR LA LISIBILITÉ
  // ============================================
  pdf.setFillColor(13, 11, 16);
  pdf.setGState(new pdf.GState({ opacity: 0.7 }));
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');
  pdf.setGState(new pdf.GState({ opacity: 1 }));
  
  // ============================================
  // BANDEAU DORÉ EN HAUT
  // ============================================
  pdf.setFillColor(232, 184, 75);
  pdf.rect(0, 0, pageWidth, 8, 'F');
  
  // ============================================
  // EN-TÊTE
  // ============================================
  pdf.setTextColor(232, 184, 75);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(16);
  pdf.text('FESTY GC', pageWidth / 2, 25, { align: 'center' });
  
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text('CONFIRMATION DE RÉSERVATION', pageWidth / 2, 33, { align: 'center' });
  
  // ============================================
  // LIGNE SÉPARATRICE
  // ============================================
  pdf.setDrawColor(232, 184, 75);
  pdf.setLineWidth(0.3);
  pdf.line(20, 38, pageWidth - 20, 38);
  
  // ============================================
  // CARTE D'INFORMATION (fond semi-transparent)
  // ============================================
  pdf.setFillColor(26, 23, 32);
  pdf.setGState(new pdf.GState({ opacity: 0.8 }));
  pdf.roundedRect(15, 45, pageWidth - 30, 80, 3, 3, 'F');
  pdf.setGState(new pdf.GState({ opacity: 1 }));
  
  // ============================================
  // INFORMATION DU TITULAIRE
  // ============================================
  pdf.setTextColor(180, 180, 180);
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.text('TITULAIRE', 25, 57);
  
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.text(name.toUpperCase(), 25, 64);
  
  // Email
  pdf.setTextColor(180, 180, 180);
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.text('EMAIL', 25, 74);
  
  pdf.setTextColor(200, 200, 200);
  pdf.setFontSize(10);
  pdf.text(email, 25, 81);
  
  // ============================================
  // DÉTAILS DE L'ÉVÉNEMENT
  // ============================================
  pdf.setTextColor(180, 180, 180);
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.text('ÉVÉNEMENT', 25, 93);
  
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.text('FESTY GC 2026', 25, 100);
  
  // Date
  pdf.setTextColor(180, 180, 180);
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.text('DATE', 25, 110);
  
  pdf.setTextColor(200, 200, 200);
  pdf.setFontSize(10);
  pdf.text('25 Mai 2026 - 19h00', 25, 117);
  
  // ============================================
  // LIGNE SÉPARATRICE
  // ============================================
  pdf.setDrawColor(232, 184, 75);
  pdf.setLineWidth(0.2);
  pdf.line(15, 132, pageWidth - 15, 132);
  
  // ============================================
  // INFORMATIONS DU TICKET
  // ============================================
  pdf.setTextColor(180, 180, 180);
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.text('NUMÉRO DE TICKET', 25, 144);
  
  pdf.setTextColor(232, 184, 75);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(14);
  pdf.text(ticketNumber, 25, 152);
  
  // Prix
  pdf.setTextColor(180, 180, 180);
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.text('TARIF', 25, 164);
  
  pdf.setTextColor(46, 204, 113);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.text('3000 FCFA', 25, 171);
  
  // ============================================
  // CODE-BARRES - SANS LE TEXTE DU NUMÉRO
  // ============================================
  const footerLineY = 188;
  
  const barcodeCanvas = document.getElementById('barcodeCanvas');
  if (barcodeCanvas) {
    const barcodeImg = barcodeCanvas.toDataURL('image/png');
    const barcodeWidth = 60;
    const barcodeHeight = 14;
    const barcodeX = pageWidth - barcodeWidth - 15;
    
    const marginBeforeFooter = 8;
    const barcodeY = footerLineY - barcodeHeight - marginBeforeFooter;
    
    pdf.addImage(barcodeImg, 'PNG', barcodeX, barcodeY, barcodeWidth, barcodeHeight);
    
    // SUPPRIMÉ : Plus de texte FESTY-GC-XXXXXX sous le code-barres
  }
  
  // ============================================
  // MESSAGE DE CONFIRMATION (PIED DE PAGE)
  // ============================================
  pdf.setDrawColor(232, 184, 75);
  pdf.setLineWidth(0.3);
  pdf.line(20, footerLineY, pageWidth - 20, footerLineY);
  
  pdf.setTextColor(200, 200, 200);
  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Ce ticket est unique et sécurisé.', pageWidth / 2, footerLineY + 8, { align: 'center' });
  pdf.text('Présentez-le à l\'entrée de l\'événement.', pageWidth / 2, footerLineY + 13, { align: 'center' });
  
  return pdf.output('blob');
}

/**
 * Charge une image depuis un chemin et retourne une promesse
 * @param {string} src - Chemin de l'image
 * @returns {Promise<HTMLImageElement>}
 */
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Impossible de charger l'image: ${src}`));
    img.src = src;
  });
}

console.log('✅ Module Email PDF Generator chargé');