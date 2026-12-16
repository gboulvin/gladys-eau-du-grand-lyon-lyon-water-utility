# Eau du Grand Lyon

Consommation d'eau des abonnés de la Métropole de Lyon (cloud, France uniquement). Les données viennent de l'espace client Eau du Grand Lyon et sont journalières.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique d'intégrations externes.
2. Cherchez **Eau du Grand Lyon** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

Saisissez l'e-mail et le mot de passe de votre espace client, puis cliquez sur **Tester la connexion**. Facultatif : un seuil d'alerte journalier en litres (0 = désactivé) et l'intervalle de rafraîchissement. Le mot de passe est conservé par Gladys et envoyé uniquement au portail.

## Utilisation

L'appareil **Eau du Grand Lyon** a deux capteurs : le volume du dernier jour lu (litres) et l'index du compteur (m³). Le portail publie une valeur par jour : les données ne sont pas en temps réel.

## Scènes et tableaux de bord

**Déclencheurs** : _Nouvelle consommation journalière_ (une fois par nouveau jour) et _Forte consommation_ (le jour dépasse votre seuil, fuite possible). **Action** : _Actualiser la consommation_ (renvoie le jour et les litres). **Widget** : _Consommation d'eau_, avec le volume du jour, l'index, l'état de la connexion et un bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur [GitHub](https://github.com/gboulvin/gladys-eau-du-grand-lyon-lyon-water-utility/issues).
