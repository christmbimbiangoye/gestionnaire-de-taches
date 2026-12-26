# Schema d'architecture (version simple)
- L'ecran (React) envoie les demandes au serveur (Laravel) avec le badge de connexion.
- Le serveur verifie l'identite et les droits, puis lit ou ecrit dans le cahier (MySQL).
- Personne ne peut voir ni modifier les taches d'un autre.
