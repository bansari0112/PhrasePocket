// Simple dataset (you can expand anytime)
window.PP_LANGUAGES = [
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "hi", name: "Hindi" }
];

window.PP_CATEGORIES = [
  { id: "greetings", name: "Greetings", icon: "👋" },
  { id: "food", name: "Food", icon: "🍽️" },
  { id: "emergency", name: "Emergency", icon: "🚨" },
  { id: "shopping", name: "Shopping", icon: "🛍️" },
  { id: "transport", name: "Transport", icon: "🚕" },
  { id: "hotel", name: "Hotel", icon: "🏨" }
];

window.PP_PHRASES = [
  { id:"p1", category:"greetings", english:"Hello", note:"Friendly greeting.",
    t:{ es:"Hola", fr:"Bonjour", de:"Hallo", hi:"नमस्ते" } },
  { id:"p2", category:"greetings", english:"Thank you", note:"Polite and essential.",
    t:{ es:"Gracias", fr:"Merci", de:"Danke", hi:"धन्यवाद" } },
  { id:"p3", category:"food", english:"I am vegetarian", note:"Useful at restaurants.",
    t:{ es:"Soy vegetariano/a", fr:"Je suis végétarien(ne)", de:"Ich bin Vegetarier(in)", hi:"मैं शाकाहारी हूँ" } },
  { id:"p4", category:"food", english:"Water, please", note:"Simple and common.",
    t:{ es:"Agua, por favor", fr:"De l’eau, s’il vous plaît", de:"Wasser, bitte", hi:"पानी, कृपया" } },
  { id:"p5", category:"emergency", english:"Help!", note:"Use in emergencies.",
    t:{ es:"¡Ayuda!", fr:"À l’aide !", de:"Hilfe!", hi:"मदद!" } },
  { id:"p6", category:"emergency", english:"I need a doctor", note:"Medical emergency.",
    t:{ es:"Necesito un médico", fr:"J’ai besoin d’un médecin", de:"Ich brauche einen Arzt", hi:"मुझे डॉक्टर चाहिए" } },
  { id:"p7", category:"shopping", english:"How much is this?", note:"Shopping phrase.",
    t:{ es:"¿Cuánto cuesta esto?", fr:"C’est combien ?", de:"Wie viel kostet das?", hi:"यह कितने का है?" } },
  { id:"p8", category:"shopping", english:"Where is the pharmacy?", note:"Finding essentials.",
    t:{ es:"¿Dónde está la farmacia?", fr:"Où est la pharmacie ?", de:"Wo ist die Apotheke?", hi:"फ़ार्मेसी कहाँ है?" } },
  { id:"p9", category:"transport", english:"Where is the station?", note:"Transport help.",
    t:{ es:"¿Dónde está la estación?", fr:"Où est la gare ?", de:"Wo ist der Bahnhof?", hi:"स्टेशन कहाँ है?" } },
  { id:"p10", category:"hotel", english:"I have a reservation", note:"At check-in.",
    t:{ es:"Tengo una reserva", fr:"J’ai une réservation", de:"Ich habe eine Reservierung", hi:"मेरी बुकिंग है" } },
  { id:"p11", category:"hotel", english:"Wi-Fi password?", note:"Common request.",
    t:{ es:"¿La contraseña del Wi-Fi?", fr:"Le mot de passe Wi-Fi ?", de:"WLAN-Passwort?", hi:"वाई-फाई पासवर्ड?" } },
  { id:"p12", category:"transport", english:"One ticket, please", note:"Buying tickets.",
    t:{ es:"Un billete, por favor", fr:"Un billet, s’il vous plaît", de:"Eine Fahrkarte, bitte", hi:"एक टिकट, कृपया" } }
];
