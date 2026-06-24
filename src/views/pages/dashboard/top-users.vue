<template>
<div class="col-xl-12 top-users-component">
    <div class="card">
        <div class="card-body">
            <h4 class="card-title mb-4">Top des commerciaux</h4>

            <div>
                <div class="table-responsive top-users-scroll">
                    <table class="table table-borderless table-centered table-nowrap mb-1 ">
                        <thead>
                            <tr>
                                <th>
                                    Rang
                                </th>
                                <th>
                                    Nom
                                </th>
                                <th class="text-end">
                                    CA R1
                                </th>
                                <th class="text-end">
                                    CA REF
                                </th>
                                <th class="text-end">
                                    CA VA
                                </th>
                                <th class="text-end">
                                    R1
                                </th>
                                <th class="text-end">
                                    Binôme
                                </th>
                                <th class="text-end">
                                    REF
                                </th>
                                <th class="text-end">
                                    VA
                                </th>
                                <th class="text-end">
                                    Tx entrée
                                </th>
                                <th class="text-end">
                                    Transf.
                                </th>
                                <th class="text-end">
                                    Annul.
                                </th>
                                <th class="text-end">
                                    Nb Vente
                                </th>
                                <th class="text-end">
                                    <i class="fa fa-shopping-cart me-1"></i> moyen
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(item, index) in users" :key="index">
                                <td>
                                    <h6 class="font-size-15 fw-normal">{{ index +  1}}</h6>
                                </td>
                                <td>
                                    <h6 class="font-size-15 fw-normal">{{ item.firstname }} {{ item.lastname }}</h6>
                                </td>
                                <td class="text-muted fw-semibold text-end">
                                    {{ item.revenueR1 | price }}
                                </td>
                                <td class="text-muted fw-semibold text-end">
                                    {{ item.revenueREF | price }}
                                </td>
                                <td class="text-muted fw-semibold text-end">
                                    {{ item.revenueVA | price }}
                                </td>
                                <td class="text-muted fw-semibold text-end">
                                    {{ Math.floor(item.countR1) }}
                                </td>
                                <td class="text-muted fw-semibold text-end">
                                    {{ item.countR1 % 1 !== 0 ? 0.5 : 0 }}
                                </td>
                                <td class="text-muted fw-semibold text-end">
                                    {{ item.countREF }}
                                </td>
                                <td class="text-muted fw-semibold text-end">
                                    {{ item.countVA || 0 }}
                                </td>
                                <td class="text-muted fw-semibold text-end">
                                    {{ item.entryRate | percent }}
                                </td>
                                <td class="text-muted fw-semibold text-end">
                                    {{ item.transformationRate | percent }}
                                </td>
                                <td class="text-muted fw-semibold text-end">
                                    {{ item.cancelPercent | percent }}
                                </td>
                                <td class="text-muted fw-semibold text-end">
                                    {{ item.totalSalesCount }}
                                </td>
                                <td class="text-muted fw-semibold text-end">
                                    {{ item.averageCart | price }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            
        </div>
    </div>
</div>
</template>

<script>
    import api from '@/api/api';
    import Utilities from "@/services/utilities";
    
    /**
     * Top-users component
     */
    export default {
        props: ['showSuperAdmin', 'showAdmin', 'showSuperSales', 'showProfilB'],
        data() {
            return {
                users: [],
                totals: null
            };
        },
        mounted() {
            this.loadStats();
        },
        methods: {
            loadStats() {
                    // Utiliser l'endpoint spécifique pour Profile B
                    if (this.showProfilB) {
                        api
                            .get('/profil-b/users/stats')
                            .then(
                                (response) => {
                                    if (response && response.status == 200) {
                                        this.users = response.data.users;
                                        this.totals = response.data.totals;
                                        this.users.forEach(user => {
                                            if (user.debug) {
                                                console.log(`Debug pour ${user.firstname} ${user.lastname}:`, user.debug);
                                            }
                                        });
                                    } else {
                                        Utilities.errormsg();
                                    }
                                },
                                () => {
                                    Utilities.errormsg();
                                }
                            );
                    } else {
                        const params = {};

                        // Pour profil A+ (ROLE_SUPER_ADMIN), inclure tous les commerciaux même ceux pas sur le terrain
                        if (this.showSuperAdmin) {
                            params.includeAll = true;
                        }

                        api
                            .get('/users/stats', { params })
                            .then(
                                (response) => {
                                    if (response && response.status == 200) {
                                        // Nouvelle structure avec users et totals
                                        if (response.data.users) {
                                            this.users = response.data.users;
                                            this.totals = response.data.totals;
                                            this.users.forEach(user => {
                                                if (user.debug) {
                                                    console.log(`Debug pour ${user.firstname} ${user.lastname}:`, user.debug);
                                                }
                                            });
                                        } else {
                                            // Fallback pour l'ancienne structure
                                            this.users = response.data;
                                        }
                                    } else {
                                        Utilities.errormsg();
                                    }
                                },
                                () => {
                                    Utilities.errormsg();
                                }
                            );
                    }
                },
        }
    };
</script>

<style>
.top-users-component .top-users-scroll {
    max-height: 220px !important;
    overflow-y: auto !important;
    overflow-x: auto !important;
}

.top-users-component .top-users-scroll table {
    width: 100% !important;
    table-layout: fixed !important;
}

.top-users-component .top-users-scroll table thead {
    position: sticky !important;
    top: 0 !important;
    background-color: #fff !important;
    z-index: 10 !important;
}

.top-users-component .top-users-scroll table th,
.top-users-component .top-users-scroll table td {
    white-space: nowrap !important;
    padding: 0.35rem 0.25rem !important;
    font-size: 0.75rem !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
}

/* Colonnes avec largeur optimisée (2 colonnes au lieu de 3) */
.top-users-component .top-users-scroll table th:nth-child(1),
.top-users-component .top-users-scroll table td:nth-child(1) {
    width: 4% !important;
    padding: 0.35rem 0.15rem !important;
}

.top-users-component .top-users-scroll table th:nth-child(2),
.top-users-component .top-users-scroll table td:nth-child(2) {
    width: 13% !important;
}

/* Réduire la taille de police des noms */
.top-users-component .top-users-scroll table td:nth-child(2) h6 {
    font-size: 0.7rem !important;
}

/* Colonnes CA et métriques - répartir l'espace gagné */
.top-users-component .top-users-scroll table th:nth-child(n+3),
.top-users-component .top-users-scroll table td:nth-child(n+3) {
    width: 6.7% !important;
}

/* Optimisation pour 1440px */
@media (max-width: 1440px) {
    .top-users-component .top-users-scroll table th,
    .top-users-component .top-users-scroll table td {
        font-size: 0.75rem !important;
        padding: 0.3rem 0.25rem !important;
    }

    .top-users-component .top-users-scroll .avatar-xs {
        width: 1.3rem !important;
        height: 1.3rem !important;
        font-size: 0.65rem !important;
    }

    .top-users-component .top-users-scroll .avatar-xs img {
        width: 1.3rem !important;
        height: 1.3rem !important;
    }

    .top-users-component .top-users-scroll table th:nth-child(3),
    .top-users-component .top-users-scroll table td:nth-child(3) {
        min-width: 100px !important;
    }
}

/* Optimisation pour tablettes */
@media (max-width: 1200px) {
    .top-users-component .top-users-scroll table th,
    .top-users-component .top-users-scroll table td {
        font-size: 0.8rem !important;
        padding: 0.35rem !important;
    }
}

/* Optimisation mobile - scroll horizontal autorisé si nécessaire */
@media (max-width: 768px) {
    .top-users-component .card-body {
        padding: 0.75rem !important;
    }

    .top-users-component .top-users-scroll {
        max-height: 400px;
        overflow-x: auto;
    }

    .top-users-component .top-users-scroll table {
        min-width: max-content;
    }

    .top-users-component .top-users-scroll table th,
    .top-users-component .top-users-scroll table td {
        font-size: 0.7rem !important;
        padding: 0.25rem 0.35rem !important;
    }

    .top-users-component .top-users-scroll .avatar-xs {
        width: 1.2rem !important;
        height: 1.2rem !important;
        font-size: 0.55rem !important;
    }

    .top-users-component .top-users-scroll .avatar-xs img {
        width: 1.2rem !important;
        height: 1.2rem !important;
    }

    .top-users-component .font-size-15 {
        font-size: 0.75rem !important;
    }
}

/* Optimisation très petit écran */
@media (max-width: 576px) {
    .top-users-component .card-title {
        font-size: 1rem !important;
    }

    .top-users-component .top-users-scroll table th,
    .top-users-component .top-users-scroll table td {
        font-size: 0.7rem !important;
        padding: 0.25rem 0.4rem !important;
    }
}
</style>