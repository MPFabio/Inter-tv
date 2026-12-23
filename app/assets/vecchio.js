// Écrit en JavaScript ancien exprès : si le reste n'a pas pu démarrer, le moteur web du téléphone est trop vieux.
setTimeout(function () {
  if (window.__partita) return;
  document.getElementById('vue').innerHTML = '<p>Il motore web del telefono è troppo vecchio. Apri il Play Store, aggiorna «Android System WebView» (o Chrome), poi riapri questa app.</p>';
}, 1500);
