const CONFIG = {
  event: {
    name: 'FESTY GC 2026',
    date: '23 Mai 2026',
    time: '19h00',
    opening: '18h30',
    location: 'Hotel la Madeleine, Lokossa',
    type: 'Salle de fête avec DJ',
    restauration: 'Buffet gratuit offert',
    price: 2625,
    currency: 'FCFA'
  },
  emailJS: {
    publicKey: 'EPv4uQ-07o7jvbIDE',
    serviceID: 'service_ljozok4',
    templateID: 'template_7nnhdbr'
  },
  fedaPay: {
    publicKey: 'pk_live_PnaLjnojFALVQz_SK7w_VZZW'
  },
  supportEmail: 'festygc24@gmail.com',
  developerEmails: ['jeaneudesavocegamou@gmail.com', 'agbomenougodwill21@gmail.com'],
  ticket: {
    prefix: 'FESTY-GC'
  }
};

emailjs.init(CONFIG.emailJS.publicKey);