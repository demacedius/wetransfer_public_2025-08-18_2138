<template>
    <div class="col-xl-12">
        <div class="row">
            <div class="col-md-6 col-xl-3" v-for="company in companyStats" :key="company.id">
                <div class="card">
                    <div class="card-body">
                        <h4 class="mb-1 mt-1" :style="{ color: getCompanyColor(company.name) }">{{ company.name }}</h4>
                        <p class="text-muted mb-0">CA R1 + REF: <span class="font-weight-bold">{{ company.currentMonth.caR1Ref | formatNumber }} €</span></p>
                        <p class="text-muted mb-0">CA VA: <span class="font-weight-bold">{{ company.currentMonth.caVA | formatNumber }} €</span></p>
                        <ProgressText :value="company.progressCaR1Ref" label="CA R1 + REF vs last month" />
                        <ProgressText :value="company.progressCaVA" label="CA VA vs last month" />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import api from '../../api/api';
import Utilities from '../../services/utilities';
import ProgressText from '../../components/progress-text';

export default {
    components: {
        ProgressText
    },
    data() {
        return {
            companyStats: [],
            companyColors: {
                'FP': '#0000FF', // Blue
                '3M': '#008000', // Green
                'PH': '#800000', // Bordeau
                'MP': '#87CEEB'  // Blue Ciel
            }
        };
    },
    mounted() {
        this.fetchCompanyStats();
    },
    methods: {
        fetchCompanyStats() {
            api.get('/company_stats')
                .then(response => {
                    if (response && response.status === 200) {
                        this.companyStats = response.data;
                    } else {
                        Utilities.errormsg();
                    }
                })
                .catch(error => {
                    console.error("Error fetching company stats:", error);
                    Utilities.errormsg();
                });
        },
        getCompanyColor(companyName) {
            return this.companyColors[companyName] || '#000000'; // Default to black if color not found
        }
    },
    filters: {
        formatNumber(value) {
            if (typeof value !== 'number') {
                return value;
            }
            return value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
        }
    }
};
</script>
