// =====================================================================
// Partie de : ilyas
// Rôle du fichier : petites fonctions pour afficher les dates et les prix.
// =====================================================================

// "2026-12-15T08:30:00Z" -> "lun. 15 déc., 09:30"
export function formaterDate(dateIso) {
  const date = new Date(dateIso);
  return date.toLocaleString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Devise affichée (à changer si besoin)
const DEVISE = 'DH';

// 25 -> "25 DH" ; 0 -> "Gratuit"
export function formaterPrix(prix) {
  if (!prix || Number(prix) === 0) return 'Gratuit';
  return `${Number(prix)} ${DEVISE}`;
}
