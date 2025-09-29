<template>
    <div class="col-xl-12">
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
            <div class="row-md-4 col-xl-3">
                <div class="card">
                    <div class="card-body">
                        <div class="row h-100 align-items-center">
                            <div class="row-6 text-center border-right">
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
                            <div class="row-6 text-center">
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

                    if (statsResponse && statsResponse.status == 200) {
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

<style scoped>
.card {
    margin-bottom: 1rem;
    border: 1px solid rgba(0,0,0,.075);
}

.card-body {
    padding: 1rem;
}

.card-body p {
    font-size: 0.875rem;
}

.card-body h4 {
    font-size: 1.25rem;
    font-weight: 600;
}

.font-size-11 {
    font-size: 11px !important;
}

.font-size-12 {
    font-size: 12px !important;
}

.font-size-13 {
    font-size: 13px !important;
}

.font-size-14 {
    font-size: 14px !important;
}

.border-right {
    border-right: 1px solid #e9ecef !important;
    padding-right: 8px;
    margin-right: 8px;
}

.card-body .row .col-6 h4 {
    font-size: 1.05rem;
    font-weight: 600;
}

.panier-content {
    min-height: 48px;
    display: flex;
    flex-direction: column;
    justify-content: center;
}

.card {
    margin-bottom: 1rem;
    border: 1px solid rgba(0,0,0,.075);
}

@media (max-width: 768px) {
    .col-md-4 {
        margin-bottom: 0.5rem;
    }
}
</style>