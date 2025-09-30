# Projet Evaluation Angular
Projet Spring Boot pour l'évaluation Angular

## Objectifs
Créer une application Angular et créer une interface graphique responsive pour ce backend.

### Fonctionnalités attendues :
* Afficher les dernières images paginées
* Afficher les images d'un user spécifique
* Afficher une image spécifique et ses commentaires
* Formulaire d'inscription et d'authentification
* Poster une image
* Poster un commentaire
* Liker une image et afficher le nombre de like et le status (déjà likée ou non)

### Bonus
Réactiver le CSRF dans le SecurityConfig et faire en sorte côté front de récupéré le token CSRF et de l'envoyer pour chaque méthode de modification

## Dépendances utilisées
* Spring Security pour l'authentification
* Spring Data JPA pour l'ORM
* Thumbnailator pour la création de miniature

## Diagramme d'entités
```plantuml
class User {
    id: Integer
    email: String
    displayName: String
    password: String
    role: String
}

class Picture {
    id: Integer
    image: String
    description: String
    title: String
    createdAt: LocalDateTime
}

class Comment {
    id: Integer
    content: String
    createdAt: LocalDateTime
}

User "*" -- "*" Picture: likes
User "1" -- "*" Picture: author
User "1" -- "*" Comment: author
Picture "1" -- "*" Comment: comments
```

## Spécificité de l'API
* La documentation Swagger/OpenAPI est disponible sur l'url http://localhost:8080/swagger-ui
* Le dossier [api-test](api-test/) contient les différentes requêtes pour tester l'API avec le client Bruno
* Le projet est configuré pour remettre la base de données à zéro à chaque lancement avec un fichier [data.sql](src/main/resources/data.sql) contenant des données de tests importées automatiquement
* Des users de test sont importés automatiquement avec comme mot de passe "1234"

### Authentification 
Cette API utilise une authentification de type HTTP Basic, donc basées sur des cookies de session.

Concrétement ça signifie qu'on peut s'authentifier sur n'importe quelle route mais la route /api/account est désignée pour ça. Il faudra envoyer une requête en GET avec un header `Authorization` qui aura comme valeur `'Basic ' +btoa(email+':'+password)`

Il faudra également configurer le HttpClient pour qu'il reçoive et envoie les cookies en lui passant la propriété `withCredentials` à `true`

Pour se déconnecter, il faudra faire une requête POST vers la route "/api/logout"

Le CSRF a été désactivé dans un soucis de simplicité d'utilisation.

### Upload
L'upload d'image se passe sur la route "/api/picture/upload", cette route attend un multipart form data avec une propriété `image` contenant le fichier et renverra le nom du fichier uploadé sur le serveur.

Il faudra donc commencer par upload l'image pour récupéré le nom du fichier et l'assigner au POST avant de l'envoyer vers le serveur.

Les fichiers uploadés sont stockés dans le dossier resources/static du target, ce qui est une mauvaise pratique mais simplifie la configuration et le lancement du projet.

