<template>
    <div class="col-xl-12 stat-widget-component">
        <div class="row">
            <div class="col-md-4 col-xl-3">
                <div class="card">
                    <div class="card-body">
                        <div>
                            <h4 class="mb-1 mt-1">
                                <span data-plugin="counterup">
                                    <countTo :startVal="0" :endVal="stats.revenue.current" :duration="2000" decimal="," separator=" "></countTo>
                                </span>
                                €
                            </h4>
                            <p class="text-muted mb-0">Chiffre d'affaires (R1 + REF)</p>
                        </div>
                        <ProgressText :value="stats.revenue.progress" />
                    </div>
                </div>
            </div>
            <div class="col-md-4 col-xl-3">
                <div class="card">
                    <div class="card-body">
                        <div>
                            <h4 class="mb-1 mt-1">
                                <span data-plugin="counterup">
                                    <countTo :startVal="0" :endVal="stats.revenueVA ? stats.revenueVA.current : 0" :duration="2000" decimal="," separator=" "></countTo>
                                </span>
                                €
                            </h4>
                            <p class="text-muted mb-0">Chiffre d'affaires (VA)</p>
                        </div>
                        <ProgressText :value="stats.revenueVA.progress" />
                    </div>
                </div>
            </div>
            <div class="col-md-4 col-xl-3">
                <div class="card">
                    <div class="card-body">
                        <div>
                            <h4 class="mb-1 mt-1">
                                <span data-plugin="counterup">
                                    <countTo :startVal="0" :endVal="stats.salesCount.current" :duration="2000" decimal="," separator=" "></countTo>
                                </span>
                            </h4>
                            <p class="text-muted mb-0" v-if="stats.salesCount.current > 1">Ventes</p>
                            <p class="text-muted mb-0" v-else>Vente</p>
                        </div>
                        <ProgressText :value="stats.salesCount.progress" />
                    </div>
                </div>
            </div>

            <div class="col-md-4 col-xl-3">
                <div class="card">
                    <div class="card-body">
                        <div>
                            <h4 class="mb-1 mt-1">
                                <span data-plugin="counterup">
                                    <countTo :startVal="0" :endVal="stats.customersTotal.current" :duration="2000" decimal="," separator=" "></countTo>
                                </span>
                            </h4>
                            <p class="text-muted mb-0" v-if="stats.customersTotal.current > 1">Nouveaux clients</p>
                            <p class="text-muted mb-0" v-else>Nouveau client</p>
                        </div>
                        <ProgressText :value="stats.customersTotal.progress" />
                    </div>
                </div>
            </div>
        </div>
        
        <div class="row">
            <div class="col-md-4 col-xl-3">
                <div class="card">
                    <div class="card-body">
                        <div>
                            <h4 class="mb-1 mt-1">
                                <span data-plugin="counterup">
                                    <countTo :startVal="0" :endVal="stats.cancelPercent.current" :duration="2000" decimal="," separator=" "></countTo>
                                </span>%
                            </h4>
                            <p class="text-muted mb-0">Taux d'annulation</p>
                        </div>
                        <ProgressText :value="stats.cancelPercent.progress" />
                    </div>
                </div>
            </div>
            <div class="col-md-4 col-xl-3">
                <div class="card">
                    <div class="card-body panier-moyen-card">
                        <div class="row align-items-center">
                            <div class="col-6 text-center border-right">
                                <div class="panier-content">
                                    <h4 class="mb-1 mt-1">
                                        <span data-plugin="counterup">
                                            <countTo :startVal="0" :endVal="stats.averageCart.current" :duration="2000" decimal="," separator=" "></countTo>
                                        </span>€
                                    </h4>
                                    <p class="text-muted mb-0 font-size-13">Panier moyen</p>
                                </div>
                                <ProgressText :value="stats.averageCart.progress" />
                            </div>
                            <div class="col-6 text-center">
                                <div class="panier-content">
                                    <h4 class="mb-1 mt-1">
                                        <span data-plugin="counterup">
                                            <countTo :startVal="0" :endVal="stats.averageCartVA ? stats.averageCartVA.current : 0" :duration="2000" decimal="," separator=" "></countTo>
                                        </span>€
                                    </h4>
                                    <p class="text-muted mb-0 font-size-13">Panier moyen VA</p>
                                </div>
                                <ProgressText :value="stats.averageCartVA ? stats.averageCartVA.progress : 0" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="col-md-4 col-xl-3">
                <div class="card">
                    <div class="card-body">
                        <div>
                            <h4 class="mb-1 mt-1">
                                <span data-plugin="counterup">
                                    <countTo :startVal="0" :endVal="stats.transformationRate.current" :duration="2000" decimal="," separator=" "></countTo>
                                </span>%
                            </h4>
                            <p class="text-muted mb-0">Taux de transformation</p>
                        </div>
                        <ProgressText :value="stats.transformationRate.progress" />
                    </div>
                </div>
            </div>

            <div class="col-md-4 col-xl-3">
                <div class="card">
                    <div class="card-body">
                        <div>
                            <h4 class="mb-1 mt-1">
                                <span data-plugin="counterup">
                                    <countTo :startVal="0" :endVal="stats.entryRate.current" :duration="2000" decimal="," separator=" "></countTo>
                                </span>%
                            </h4>
                            <p class="text-muted mb-0">Taux d'entrée</p>
                        </div>
                        <ProgressText :value="stats.entryRate.progress" />
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Statistiques par entité (FP, 3M, PH, MP) pour profil A+ uniquement -->
        <div class="row mt-2" v-if="stats.entityStats && !showProfilB">
            <div class="col-12">
                <h5 class="mb-2">Statistiques par Entité</h5>
            </div>
            <div class="col-md-6 col-xl-3" v-for="entity in entities" :key="entity.code">
                <div class="card" :style="{ 
                    borderTop: `3px solid ${entity.color}`,
                    backgroundColor: entity.color + '08'
                }">
                    <div class="card-body p-3">
                        <div class="mb-2">
                            <h6 class="mb-0 font-size-14">{{ entity.name }}</h6>
                        </div>
                        <div class="row">
                            <div class="col-6">
                                <p class="text-muted mb-0 font-size-11">CA R1+REF</p>
                                <h6 class="font-size-13 mb-0">{{ formatPrice(entity.caTotal) }}</h6>
                            </div>
                            <div class="col-6">
                                <p class="text-muted mb-0 font-size-11">CA VA</p>
                                <h6 class="font-size-13 mb-0">{{ formatPrice(entity.caVA) }}</h6>
                            </div>
                        </div>
                        <div class="mt-2 pt-1 border-top text-center">
                            <small :class="entity.change >= 0 ? 'text-success' : 'text-danger'" class="font-size-11">
                                <i :class="entity.change >= 0 ? 'mdi mdi-arrow-up' : 'mdi mdi-arrow-down'"></i>
                                {{ Math.abs(entity.change).toFixed(1) }}% vs mois
                            </small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
    import countTo from "vue-count-to";
    import api from '../../api/api';
    import Utilities from "../../services/utilities";
    import ProgressText from "../../components/progress-text";
    
    /**
     * Stat component
     */
    export default {
        components: {
            countTo,
            ProgressText
        },
        props: ['showProfilB'],
        data() {
            return {
                stats: {
                    "salesCount": {
                        "current": 0,
                        "progress": 0
                    },
                    "transformationRate": {
                        "current": 0,
                        "progress": 0
                    },
                    "entryRate": {
                        "current": 0,
                        "progress": 0
                    },
                    "revenue": {
                        "current": 0,
                        "progress": 0
                    },
                    "revenueVA": {
                        "current": 0,
                        "progress": 0
                    },
                    "cancelPercent": {
                        "current": 0,
                        "progress": 0
                    },
                    "averageCart": {
                        "current": 0,
                        "progress": 0
                    },
                    "averageCartVA": {
                        "current": 0,
                        "progress": 0
                    },
                    "customersTotal": {
                        "current": 0,
                        "progress": 0
                    },
                    "entityStats": null
                },
                entities: [
                    {
                        code: 'FP',
                        name: 'France Patrimoine',
                        color: '#0066CC',
                        caTotal: 0,
                        caVA: 0,
                        change: 0
                    },
                    {
                        code: '3M',
                        name: '3M',
                        color: '#28A745',
                        caTotal: 0,
                        caVA: 0,
                        change: 0
                    },
                    {
                        code: 'PH',
                        name: 'Prev\'home environnement',
                        color: '#8B1A1A',
                        caTotal: 0,
                        caVA: 0,
                        change: 0
                    },
                    {
                        code: 'MP',
                        name: 'Mon Patrimoine',
                        color: '#87CEEB',
                        caTotal: 0,
                        caVA: 0,
                        change: 0
                    }
                ]
            };
        },
        mounted() {
            console.log('🚀 Composant Stat monté, Profile B:', this.showProfilB);
            this.loadStats();
        },
        methods: {
            loadStats() {
                // Utiliser l'endpoint spécifique pour Profile B
                const endpoint = this.showProfilB ? '/profil-b-stats' : '/stats';
                const params = this.showProfilB ? {} : { year: 2024, debug: true };

                api.get(endpoint, { params })
                .then((statsResponse) => {
                    console.log('🔍 Statistiques API:', statsResponse.data);
                    console.log('🔍 Profile B Mode:', this.showProfilB);

                    if (statsResponse && statsResponse.status == 200 && typeof statsResponse.data === 'object' && statsResponse.data !== null) {
                        // Utiliser directement les statistiques corrigées de l'API
                        for (const key in statsResponse.data) {
                            if (Object.prototype.hasOwnProperty.call(statsResponse.data, key)) {
                                if (this.stats[key] && typeof this.stats[key] === 'object' && statsResponse.data[key] && typeof statsResponse.data[key] === 'object') {
                                    Object.assign(this.stats[key], statsResponse.data[key]);
                                } else {
                                    this.stats[key] = statsResponse.data[key];
                                }
                            }
                        }

                        // Traiter les statistiques par entité si disponibles
                        if (statsResponse.data.entityStats) {
                            this.stats.entityStats = statsResponse.data.entityStats;
                            this.entities = this.entities.map(entity => {
                                const entityData = statsResponse.data.entityStats[entity.code] || {};
                                return {
                                    ...entity,
                                    caTotal: entityData.caTotal || 0,
                                    caVA: entityData.caVA || 0,
                                    change: entityData.change || 0
                                };
                            });
                        }

                        console.log('📊 Statistiques finales assignées:', this.stats);
                    } else {
                        console.error('API request failed or returned invalid data.', statsResponse);
                        Utilities.errormsg();
                    }
                }).catch(error => {
                    console.error('Erreur lors du chargement des statistiques:', error);
                    console.log('🔍 Détails de l\'erreur:', error.response);
                    if (error.response && error.response.data) {
                        console.log('🔍 Données de la réponse d\'erreur:', error.response.data);
                    }
                    Utilities.errormsg();
                });
            },
            formatPrice(value) {
                if (!value) return '0 €';
                return new Intl.NumberFormat('fr-FR', {
                    style: 'currency',
                    currency: 'EUR',
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 3
                }).format(value);
            },
        }
    }
</script>

<style>
/* Styles de base - non scoped pour les media queries */
.stat-widget-component .row {
    display: flex !important;
}

.stat-widget-component .row > [class*='col-'] {
    display: flex !important;
    flex-direction: column !important;
}

.stat-widget-component .card {
    margin-bottom: 1rem !important;
    border: 1px solid rgba(0,0,0,.075) !important;
    flex: 1 !important;
    display: flex !important;
    flex-direction: column !important;
}

.stat-widget-component .card-body {
    padding: 1rem !important;
    flex: 1 !important;
    display: flex !important;
    flex-direction: column !important;
}

/* La carte panier moyen utilise flex-direction row pour afficher horizontalement */
.stat-widget-component .card-body.panier-moyen-card {
    flex-direction: row !important;
}

.stat-widget-component .card-body p {
    font-size: 0.875rem !important;
}

.stat-widget-component .card-body h4 {
    font-size: 1.25rem !important;
    font-weight: 600 !important;
}

.stat-widget-component .font-size-11 {
    font-size: 11px !important;
}

.stat-widget-component .font-size-12 {
    font-size: 12px !important;
}

.stat-widget-component .font-size-13 {
    font-size: 13px !important;
}

.stat-widget-component .font-size-14 {
    font-size: 14px !important;
}

.stat-widget-component .border-right {
    border-right: 1px solid #e9ecef !important;
    padding-right: 8px !important;
    margin-right: 8px !important;
}

/* FORCE l'affichage horizontal de la carte panier moyen */
.stat-widget-component .card-body > .row {
    display: flex !important;
    flex-wrap: nowrap !important;
    flex: 1 !important;
    align-items: stretch !important;
    margin: 0 !important;
    width: 100% !important;
}

.stat-widget-component .card-body > .row .col-6 {
    flex: 0 0 50% !important;
    max-width: 50% !important;
    display: flex !important;
    flex-direction: column !important;
    justify-content: center !important;
    padding-left: 0.5rem !important;
    padding-right: 0.5rem !important;
}

.stat-widget-component .card-body > .row .col-6 h4 {
    font-size: 1.05rem !important;
    font-weight: 600 !important;
}

.stat-widget-component .panier-content {
    min-height: 48px !important;
    display: flex !important;
    flex-direction: column !important;
    justify-content: center !important;
}

/* Responsive pour éviter le scroll horizontal */
@media (max-width: 1440px) {
    .stat-widget-component .card-body h4 {
        font-size: 1.1rem !important;
    }

    .stat-widget-component .card-body p {
        font-size: 0.8rem !important;
    }

    .stat-widget-component .font-size-13 {
        font-size: 11.5px !important;
    }

    .stat-widget-component .card-body .row .col-6 h4 {
        font-size: 1rem !important;
    }
}

@media (max-width: 1200px) {
    .stat-widget-component .card-body {
        padding: 0.75rem !important;
    }

    .stat-widget-component .card-body h4 {
        font-size: 1rem !important;
    }

    .stat-widget-component .card-body p {
        font-size: 0.75rem !important;
    }
}

@media (max-width: 768px) {
    .stat-widget-component .col-md-4 {
        margin-bottom: 0.5rem;
    }

    .stat-widget-component .card-body h4 {
        font-size: 1.25rem !important;
    }

    .stat-widget-component .card-body p {
        font-size: 0.875rem !important;
    }
}

@media (max-width: 576px) {
    .stat-widget-component .border-right {
        border-right: none !important;
        border-bottom: 1px solid #e9ecef !important;
        padding-right: 0;
        padding-bottom: 8px;
        margin-right: 0;
        margin-bottom: 8px;
    }

    .stat-widget-component .card-body .row .col-6 {
        flex: 0 0 100% !important;
        max-width: 100% !important;
    }
}

/* Forcer l'affichage horizontal de la carte panier moyen au-dessus de 576px */
@media (min-width: 577px) {
    .stat-widget-component .card-body > .row {
        flex-wrap: nowrap !important;
    }

    .stat-widget-component .card-body > .row .col-6 {
        flex: 0 0 50% !important;
        max-width: 50% !important;
    }
}
</style>