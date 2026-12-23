/* Répond « non » aux demandes de cookies des pages ouvertes dans l'app. N'accepte jamais rien : si un site n'offre
   que « accepter » ou « payer », sa fenêtre reste affichée et c'est au lecteur de choisir. */
(()=>{if(window.__rifiuta)return;window.__rifiuta=1;
const inizio=Date.now(),fatto={},visto=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
const tutti=(s,d)=>[...(d||document).querySelectorAll(s)].filter(visto),testo=e=>(e.innerText||e.value||e.getAttribute('aria-label')||'').replace(/\s+/g,' ').trim();
const NO=/^(rifiut[ao]( e continua| e chiudi| tutt[oi]| tutti i cookie| cookie)?|non accett(o|are)|non acconsento|nega( tutti)?|continua senza accettare|prosegui senza accettare|solo (i )?(cookie )?(necessari|tecnici)|tout refuser|refuser( tout)?|je refuse|continuer sans accepter|reject( all)?|decline( all)?|do not consent|disagree)\b[\s→>×x.]*$/i;
const PAGA=/abbon|sottoscri|paga|premium|s'abonner|subscribe|€/i;
const clic=(k,e)=>{if(fatto[k]>3)return false;fatto[k]=(fatto[k]||0)+1;e.click();return true};
const negare=d=>tutti('button,a,[role=button],input[type=button],input[type=submit]',d).find(e=>{const t=testo(e);return t.length<45&&NO.test(t)&&!PAGA.test(t)});
/* Une étape par passage : chaque clic laisse à la fenêtre le temps de réagir. */
const passo=()=>{let r,e;
 if(e=tutti('.flx-sticky-close')[0])return clic('fascia',e); // bandeau publicitaire vide : son propre bouton ×
 if(r=tutti('.cl-consent-popup.cl-consent-visible')[0]){const off=tutti('[data-role="alloff"]',r);if(off.length&&!fatto.clOff){off.forEach(x=>x.click());fatto.clOff=1;return true}
  if(e=negare(r))return clic('clNo2',e);if(fatto.clOff&&(e=tutti('[data-role="b_save"]',r)[0]||tutti('[data-role="b_save"]')[0]))return clic('clSalva',e)}
 if(r=tutti('#cl-consent,.cl-consent')[0]){if(e=negare(r)||tutti('[data-role="b_decline"],[data-role="b_reject"]',r)[0])return clic('clNo',e);if(e=tutti('[data-role="b_options"]',r)[0])return clic('clOpz',e)}
 if(r=tutti('#qc-cmp2-ui')[0]){if(e=document.querySelector('#disagree-btn'))return e.disabled?false:clic('qcNo',e);if(e=negare(r))return clic('qcNo',e);
  if(tutti('.qc-cmp2-consent-info',r)[0]){tutti('.qc-cmp2-toggle-switch>button[aria-checked="true"]',r).forEach(x=>x.click());if(e=tutti('button',r).find(x=>/salva ed esci|save & exit|enregistrer/i.test(testo(x))))return clic('qcSalva',e)}
  const b=tutti('.qc-cmp2-summary-buttons button[mode="secondary"]',r).filter(x=>!PAGA.test(testo(x)));if(b[0])return clic('qcOpz',b[1]||b[0])}
 if(r=tutti('.fc-consent-root .fc-dialog-container')[0]){if(e=tutti('.fc-cta-do-not-consent',r)[0]||negare(r))return clic('fcNo',e);
  if(e=tutti('.fc-confirm-choices',r)[0]){r.querySelectorAll('.fc-preference-consent:checked,.fc-preference-legitimate-interest:checked').forEach(x=>x.click());return clic('fcSalva',e)}if(e=tutti('.fc-cta-manage-options',r)[0])return clic('fcOpz',e)}
 for(r of tutti('[id*="cookie" i],[class*="cookie" i],[id*="consent" i],[class*="consent" i],[role="dialog"],[aria-modal="true"]')){if(r===document.body||r===document.documentElement||!/cookie|consens|consent|partner/i.test(r.textContent.slice(0,4000)))continue;if(e=negare(r))return clic('altro',e)}
 return false};
const giro=()=>{let x=false;try{x=passo()}catch(e){}if(Date.now()-inizio<25e3)setTimeout(giro,x?700:350)};giro()})();
