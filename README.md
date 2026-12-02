# App template

Runable copies this Bun and Turborepo project into each new sandbox.

The root package commands are the external contract:

- `bun run dev` starts the web app.
- `bun run dev:desktop` and `bun run dev:mobile` start platform clients.
- `bun run build` builds every package.
- `bun run start` starts or restarts the production server.
- `bun run stop` stops the production server.
- `bun run lint` and `bun run typecheck` validate the project.
- The `db:generate`, `db:migrate`, and `db:push` commands manage the database.

Deployment tools depend on these command names. Their implementations may change, but the names must remain stable.

The web package owns the API, database, and shared web interface. The mobile package is an Expo client. The desktop package is an Electron shell around the web app. Services use the fixed ports defined in `__ports.cjs`, and the web health endpoint is `/api/health`.

Secrets belong in the root `.env` file. Browser values must use the `VITE_` prefix. Commands prefixed with `internal:` are for template maintenance.

## STK 3AFI — base Neon et administration

1. Dans l’environnement du projet, ajouter `NEON_DATABASE_URL` (chaîne de connexion PostgreSQL de Neon, TLS requis). Ne jamais la mettre dans une variable `VITE_*`. Sans cette variable, l’application affiche un aperçu local PostgreSQL (PGlite) ; ses données ne sont pas automatiquement transférées vers Neon.
2. Depuis `packages/web`, lancer `bun run db:migrate`. Redémarrer le site après toute modification de la connexion.
3. En local avec PGlite, mettre `STK_PROVISION_ADMIN=1` dans le `.env` racine et redémarrer le serveur. Sur `/admin`, choisir « Créer le premier compte local » puis renseigner un nom, un e-mail et un mot de passe d’au moins 12 caractères. Cette option disparaît une fois le premier admin créé. L’inscription reste bloquée en production et avec Neon.
4. Pour autoriser un compte Google, configurer l’authentification gérée (`VITE_RUNABLE_AUTH_ISSUER` et `VITE_APPLICATION_ID`) et `STK_GOOGLE_ADMIN_EMAIL`, puis redémarrer le serveur. Ouvrir `/admin`. La publication des membres est volontaire ; seuls le nom et le pupitre sont publics. Le formulaire de contact alimente la boîte Messages du tableau de bord (aucun e-mail automatique). Paramètres & sauvegarde permet de télécharger un export JSON privé, sans les identifiants. Ce fichier n’est ni une restauration automatique ni une sauvegarde complète de la base Neon.

Photos : fichiers fournis pour STK 3AFI, optimisés au format WebP.

Pour donner accès à un autre compte Google sans mot de passe, ce compte doit d’abord avoir une session sur le site. Un administrateur connecté peut ensuite l’ajouter depuis la rubrique Administrateurs. Seul un compte lié via la connexion gérée, dont l’adresse est vérifiée et correspond à la valeur `STK_GOOGLE_ADMIN_EMAIL`, obtient l’accès de bootstrap. Pour retirer cet accès, supprimer la variable et redémarrer.
