# À discrétion

Un jeu incrémental original en français pour ordinateur et mobile.

Ouvrez le jeu dans un navigateur récent. La partie reste sur l’appareil. Le menu Sauvegarde permet de la transférer. Après une première visite complète en ligne, la réouverture hors connexion nécessite un navigateur autorisant les service workers et la conservation des données du site.

Les sources et tests contiennent des révélations. Pour préserver la découverte, jouez d’abord.

## Exécution locale

Avec Node.js 22 ou plus récent, lancer `npm run build` puis `python -m http.server 8080 --bind 127.0.0.1` et ouvrir `http://localhost:8080/docs/`. GitHub Pages sert le dossier /docs de la branche main.

Les commandes `npm test` et `npm run sim` exécutent les contrôles du moteur et les parcours déterministes. Pour le contrôle visuel automatisé, installer Playwright pour Python et Chromium dans /usr/bin, démarrer le serveur ci-dessus puis lancer `python tests/browser.py`. Aucun paquet tiers n’est nécessaire au jeu.
