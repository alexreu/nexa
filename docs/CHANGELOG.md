# Changelog

Format [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).

## [Unreleased]

### Ajouté

- 2026-12-27 : test Playwright de non-débordement de la modale de compte, de 320 à 430 px, en connexion et en inscription (branche `fix/auth-dialog-mobile-overflow`).
- 2026-12-27 : test Playwright de défilement de la modale de compte à 375 × 667 et 320 × 568 (branche `fix/auth-dialog-mobile-overflow`).
- 2026-12-27 : test Playwright du titre de la modale de démonstration, de 320 à 430 px (branche `fix/demo-dialog-title`).

### Modifié

- 2026-12-27 : adresse de la démo en ligne dans le README (branche `fix/demo-dialog-title`).

### Corrigé

- 2026-12-27 : la modale de connexion et d'inscription ne déborde plus de 320 à 414 px. La colonne de la modale ne s'élargit plus avec son contenu et le libellé du bouton SSO passe à la ligne (branche `fix/auth-dialog-mobile-overflow`).
- 2026-12-27 : les modales (compte et démonstration) défilent quand l'écran est trop court, au lieu d'être coupées en haut et en bas (branche `fix/auth-dialog-mobile-overflow`).
- 2026-12-27 : le titre des modales ne passe plus sous la croix de fermeture sur mobile (branche `fix/demo-dialog-title`).
