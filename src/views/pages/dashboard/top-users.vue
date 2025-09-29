<template>
<div class="col-xl-12">
    <div class="card">
        <div class="card-body">
            <h4 class="card-title mb-4">Top des commerciaux</h4>

            <div>
                <div class="table-responsive">
                    <table class="table table-borderless table-centered table-nowrap mb-1 ">
                        <thead>
                            <tr>
                                <th>
                                    Rang
                                </th>
                                <th colspan="2">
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
                                    R1 Binôme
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
                                <td style="width: 20px;">
                                    <div class="avatar-xs d-inline-block me-2">
                                        <img v-if="item.profilePicture" :src="item.profilePicture" alt="" class="rounded-circle avatar-xs">
                                        <span v-else class="avatar-title rounded-circle">{{ item.firstname.charAt(0) }}{{ item.lastname.charAt(0) }}</span>
                                    </div>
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