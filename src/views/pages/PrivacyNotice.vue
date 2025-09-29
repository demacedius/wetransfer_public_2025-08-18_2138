<template>
    <div class="container mt-5">
        <h1>Notice sur l'utilisation des données</h1>
        <p>Dernière mise à jour : 30 août 2025</p>

        <h2>Objectif de l'outil</h2>
        <p>
            Cette application est un outil interne à Groupe EMC, destiné à la gestion de nos activités commerciales, de la prospection à la finalisation des ventes.
        </p>

        <h2>Données collectées</h2>
        <p>
            L'application collecte et traite les données nécessaires à son bon fonctionnement, notamment :
        </p>
        <ul>
            <li><strong>Données d'identification :</strong> Votre nom, prénom, et informations de compte utilisateur.</li>
            <li><strong>Données d'activité :</strong> Les informations que vous générez en utilisant l'outil, telles que les prospects créés, les ventes enregistrées, et les rendez-vous planifiés.</li>
            <li><strong>Données techniques :</strong> Pour des raisons de sécurité et de performance, nous pouvons enregistrer des informations comme votre adresse IP. Conformément aux bonnes pratiques, ces adresses IP seront anonymisées.</li>
        </ul>

        <h2>Utilisation des données</h2>
        <p>
            Les données collectées sont utilisées exclusivement pour les finalités suivantes :
        </p>
        <ul>
            <li>Le suivi de l'activité commerciale et des performances.</li>
            <li>La gestion des clients et des prospects.</li>
            <li>L'administration générale du personnel et des équipes.</li>
            <li>La maintenance et la sécurité de l'application.</li>
        </ul>

        <h2>Accès aux données</h2>
        <p>
            L'accès aux données est strictement limité en fonction de votre profil (A, B, Commercial). Chaque utilisateur ne peut voir que les informations nécessaires à l'accomplissement de ses tâches. Les administrateurs (Profil A+) ont un accès étendu pour des raisons de support et de gestion globale.
        </p>

        <h2>Vos droits</h2>
        <p>
            Conformément à la réglementation, vous disposez d'un droit d'accès et de rectification de vos données. Pour toute question relative à vos données personnelles, veuillez contacter le service administratif.
        </p>

    </div>
</template>

<script>
export default {
    name: 'PrivacyNotice',
    page: {
        title: 'Notice sur l\'utilisation des données',
        meta: [{
            name: 'description',
            content: 'Notice sur l\'utilisation des données pour l\'application interne.'
        }]
    }
}
</script>

<style scoped>
.container {
    padding: 2rem;
}
</style>
