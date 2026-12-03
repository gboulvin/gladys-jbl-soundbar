# JBL Soundbar

Barres de son JBL : pilotez volume, sourdine, entrées, mode sonore et marche/arrêt depuis Gladys, via votre réseau local.

## Installation

Dans Gladys, ouvrez **Intégrations**, puis le store d'intégrations externes. Cherchez **JBL Soundbar**, cliquez sur **Installer** et attendez le démarrage du conteneur.

## Configuration

Renseignez l'onglet **Configuration** :

- **Adresse IP de la barre de son** : adresse locale de la barre (réservez-la dans votre routeur). Elle doit être sur le même réseau que Gladys.
- **Certificat et clé client (PEM)** : la barre ne répond qu'aux clients présentant le certificat de l'application JBL One. L'intégration ne le fournit pas : utilisez le vôtre (l'[intégration Home Assistant](https://github.com/MrBearPresident/JBL_Soundbar) documente son origine). Les retours à la ligne peuvent s'écrire `\n`.
- **Intervalle de rafraîchissement** : fréquence de lecture de la barre (une minute minimum).

Utilisez ensuite **Tester la connexion**.

> L'intégration est **uniquement locale** (HTTPS et UPnP sur votre réseau) : aucun compte cloud. La barre est injoignable en veille profonde.

## Utilisation

L'appareil **JBL Soundbar** propose un curseur de volume, un interrupteur de sourdine et un bouton marche/arrêt. La barre n'a qu'une touche _bascule_ et ne signale pas son état : le bouton l'éteint ou la rallume.

## Scènes et tableaux de bord

- **Déclencheurs** : _Volume modifié_ (variable `volume`) et _Barre de son en ligne ou hors ligne_ (variable `online`).
- **Actions** : régler le volume, choisir une entrée (HDMI, TV, Bluetooth), choisir un mode sonore (smart, bass, Atmos, arrière) et basculer marche/arrêt.
- **Widget** _Télécommande barre de son_ : volume en direct, adresse configurée, boutons marche/arrêt, volume et entrée TV.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-jbl-soundbar/issues).
