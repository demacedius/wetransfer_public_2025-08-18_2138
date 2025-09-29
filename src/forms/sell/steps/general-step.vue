<template>
    <div class="general-form-wrapper">
        <div class="form-field">
            <label class="field-label">Société*</label>
            <select class="field-input" v-model="chosenCompany" @change="updateCompany()">
                <option :value="company.id" v-for="company in companies" :key="company.id">{{ company.name }}</option>
            </select>
        </div>

        <div class="form-field">
            <label class="field-label">Source*</label>
            <select class="field-input" v-model="sell.source">
                <option :value="source" v-for="source in SellService.sourcesList" :key="source.id">{{ source }}</option>
            </select>
        </div>

        <div class="form-field" v-if="sell.source == 'R1'">
            <label class="field-label">Nom du Télépro</label>
            <input
                v-model="sell.telesalesperson"
                type="text"
                name="telesalesperson"
                class="field-input"
            />
        </div>

        <div class="form-field" v-if="sell.source == 'VA'">
            <label class="field-label">Nom du commercial</label>
            <input
                v-model="sell.salesman"
                type="text"
                name="salesman"
                class="field-input"
            />
        </div>

        <div class="form-field">
            <div class="checkbox-wrapper">
                <input v-model="isBinomal" type="checkbox" class="checkbox-input" id="isBinomal">
                <label class="checkbox-label" for="isBinomal">
                    {{ sell.source === 'VA' ? 'Vente multi-commerciaux' : 'Vente en binôme' }}
                </label>
            </div>
        </div>

        <!-- Support multi-commerciaux pour toutes les sources -->
        <div class="form-field" v-if="isBinomal">
            <label class="field-label">
                {{ sell.source === 'VA' ? 'Commerciaux additionnels' : 'Commerciaux en binôme' }}
            </label>
            <div class="commercials-tags">
                <b-form-tags
                    v-model="additionalSellersNames"
                    placeholder="Aucun commercial sélectionné"
                    no-outer-focus
                    class="mb-2"
                >
                    <template v-slot="{ tags, disabled, addTag, removeTag }">
                        <ul v-if="tags.length > 0" class="list-inline d-inline-block mb-2">
                            <li v-for="tag in tags" :key="tag" class="list-inline-item">
                                <b-form-tag
                                    @remove="removeTag(tag)"
                                    :title="tag"
                                    :disabled="disabled"
                                    variant="primary"
                                >{{ tag }}</b-form-tag>
                            </li>
                        </ul>
                        <b-dropdown size="sm" variant="outline-secondary" block menu-class="w-100">
                            <template #button-content>
                                <i class="mdi mdi-plus me-1"></i> Ajouter un commercial
                            </template>
                            <b-dropdown-item-button
                                v-for="user in availableUsers"
                                :key="user.id"
                                @click="addSeller(user, addTag)"
                            >
                                {{ user.firstname }} {{ user.lastname }}
                            </b-dropdown-item-button>
                        </b-dropdown>
                    </template>
                </b-form-tags>
            </div>
        </div>

        <div class="form-field">
            <label class="field-label">Date des travaux au plus tard*</label>
            <input
                type="date"
                v-model="sell.workDate"
                class="field-input"
            />
        </div>

        <div class="form-field">
            <label class="field-label">Techniciens</label>
            <input
                v-model="sell.workers"
                type="text"
                name="workers"
                class="field-input"
                placeholder=""
            />
        </div>
    </div>
</template>

<script>
    import api from '@/api/api';
    import Utilities from '@/services/utilities';
    import SellService from '@/services/sell.service';

    export default {
        name: 'GeneralForm',
        data() {
            return {
                SellService,
                companies: [],
                chosenCompany: null,
                isBinomal: false,
                users: [],
                chosenAdditionnalSeller: null,
                additionalSellersNames: [],
                additionalSellersIds: []
            }
        },
        props: ['sell'],
        mounted() {
            this.loadCompanies();
            this.loadUsers();
        },
        methods: {
            loadCompanies() {
                api
                    .get('/companies')
                    .then(
                        (response) => {
                            if (response && response.status == 200) {
                                this.companies = response.data;
                                this.chosenCompany = this.companies[0].id;
                                this.sell.company = '/api/companies/' + this.chosenCompany;
                            }
                        },
                        () => {
                            Utilities.errormsg();
                        }
                    )
            },
            loadUsers() {
                api
                    .get('/additionnal-users')
                    .then(
                        (response) => {
                            if (response && response.status == 200) {
                                console.log('Réponse API additionnal-users:', response.data);
                                if (response.data.length > 0) {
                                    console.log('Premier utilisateur structure:', response.data[0]);
                                    console.log('Premier utilisateur enabled:', response.data[0].enabled, typeof response.data[0].enabled);
                                }
                                // L'API filtre déjà sur enabled=true, pas besoin de refiltrer
                                this.users = response.data;
                                console.log('Utilisateurs chargés:', this.users);
                            }
                        },
                        (error) => {
                            console.error('Erreur lors du chargement des utilisateurs:', error);
                            Utilities.errormsg();
                        }
                    )
            },
            updateCompany() {
                this.sell.company = '/api/companies/' + this.chosenCompany;
            },
            updateAdditionnalSeller() {
                this.sell.additionnalSeller = '/api/users/' + this.chosenAdditionnalSeller;
            },
            addSeller(user, addTag) {
                const fullName = `${user.firstname} ${user.lastname}`;
                if (!this.additionalSellersNames.includes(fullName)) {
                    addTag(fullName);
                    this.additionalSellersIds.push(user.id);
                    
                    // Pour toutes les sources, utiliser additionalSellers
                    this.sell.additionalSellers = this.additionalSellersIds;
                    
                    // Pour rétrocompatibilité avec système binôme existant
                    if (this.sell.source !== 'VA' && this.additionalSellersIds.length === 1) {
                        this.sell.additionnalSeller = '/api/users/' + this.additionalSellersIds[0];
                    }
                }
            }
        },
        watch: {
            additionalSellersNames(newNames) {
                // Synchroniser les IDs avec les noms affichés
                this.additionalSellersIds = [];
                newNames.forEach(name => {
                    const user = this.users.find(u => `${u.firstname} ${u.lastname}` === name);
                    if (user) {
                        this.additionalSellersIds.push(user.id);
                    }
                });
                
                // Mettre à jour les données de vente
                this.sell.additionalSellers = this.additionalSellersIds;
                
                // Rétrocompatibilité binôme
                if (this.sell.source !== 'VA' && this.additionalSellersIds.length === 1) {
                    this.sell.additionnalSeller = '/api/users/' + this.additionalSellersIds[0];
                } else if (this.sell.source !== 'VA' && this.additionalSellersIds.length === 0) {
                    this.sell.additionnalSeller = null;
                }
            }
        },
        computed: {
            availableUsers() {
                // Filtrer les utilisateurs déjà sélectionnés
                console.log('availableUsers - this.users:', this.users);
                console.log('availableUsers - additionalSellersNames:', this.additionalSellersNames);
                const available = this.users.filter(user => {
                    const fullName = `${user.firstname} ${user.lastname}`;
                    return !this.additionalSellersNames.includes(fullName);
                });
                console.log('availableUsers - résultat final:', available);
                return available;
            }
        }
    }
</script>

<style lang="scss" scoped>
    ::v-deep #work-date .col-md-9 {
        padding-left: 5px;
    }
    
    // EMX Groupe General Form - Reference Screenshot Layout (2 columns)
    .general-form-wrapper {
        padding: 1rem 2rem;
        max-width: 800px;
        margin: 0 auto;
    }
    
    .form-field {
        display: flex;
        align-items: center;
        margin-bottom: 1.75rem;
        gap: 2rem;
        min-height: 50px;
        
        &:last-child {
            margin-bottom: 0;
        }
        
        &:first-child {
            margin-top: 1rem;
        }
    }
    
    .field-label {
        flex: 0 0 200px;
        font-weight: 500;
        color: #495057;
        font-size: 1rem;
        text-align: left;
        margin: 0;
    }
    
    .field-input {
        flex: 1;
        padding: 0.75rem 1rem;
        font-size: 1rem;
        border: 1px solid #ced4da;
        border-radius: 0.375rem;
        background-color: white;
        transition: all 0.2s ease;
        
        &:focus {
            outline: none;
            border-color: #4A6CF7;
            box-shadow: 0 0 0 0.2rem rgba(74, 108, 247, 0.1);
        }
        
        &::placeholder {
            color: #6c757d;
        }
    }
    
    .checkbox-wrapper {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        
        .checkbox-input {
            width: 18px;
            height: 18px;
            margin: 0;
        }
        
        .checkbox-label {
            margin: 0;
            font-size: 1rem;
            color: #495057;
            cursor: pointer;
        }
    }
    
    .commercials-tags {
        flex: 1;
        
        .b-form-tags {
            border: 1px solid #ced4da;
            border-radius: 0.375rem;
            padding: 0.5rem;
        }
    }
    
    ::v-deep .b-form-tags .list-inline {
        line-height: 1.8;
    }
    
    ::v-deep .b-form-tags .list-inline-item {
        margin-bottom: 0.5rem;
    }
    
    ::v-deep .b-form-tags .badge.b-form-tag.d-inline-flex {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0.375rem 0.75rem;
    }
    
    ::v-deep .b-form-tags .badge.b-form-tag .b-form-tag-content {
        margin-right: 6px;
    }
    
    ::v-deep .b-form-tags .badge.b-form-tag .b-form-tag-remove {
        color: white;
        opacity: 0.8;
        margin-left: 0;
    }
    
    ::v-deep .b-form-tags .badge.b-form-tag .b-form-tag-remove:hover {
        opacity: 1;
    }
</style>