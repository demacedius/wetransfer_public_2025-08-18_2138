<template>
    <b-modal id="modal-update" :title="modalTitle" hide-footer size="lg" centered>
        <div class="card-body pt-0">
            <form class="needs-validation" novalidate>
                <div class="row">
                    <div class="col-lg-6">
                        <div class="mb-3">
                            <label for="firstname">Prénom*</label>
                            <input
                                v-model="customerToUpdate.firstname"
                                type="text"
                                class="form-control"
                                id="firstname"
                                placeholder="Ex : Dupont"
                            />
                        </div>
                    </div>
                    <div class="col-lg-6">
                        <div class="mb-3">
                            <label for="lastname">Nom*</label>
                            <input
                                v-model="customerToUpdate.lastname"
                                type="text"
                                class="form-control"
                                id="lastname"
                                placeholder="Ex : Marie"
                            />
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-lg-12">
                        <div class="mb-3">
                            <label for="address">Adresse*</label>
                            <input
                                v-model="customerToUpdate.address"
                                type="text"
                                class="form-control"
                                id="address"
                                placeholder="Ex : 5 rue de Paradis"
                                @input="extractClientCode"
                            />
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-lg-6">
                        <div class="mb-3">
                            <label for="postcode">Code postal*</label>
                            <input
                                v-model="customerToUpdate.postcode"
                                v-mask="'#####'"
                                type="text"
                                class="form-control"
                                id="postcode"
                                placeholder="Ex : 75001"
                                @input="extractClientCode"
                            />
                        </div>
                    </div>
                    <div class="col-lg-6">
                        <div class="mb-3">
                            <label for="city">Ville*</label>
                            <input
                                v-model="customerToUpdate.city"
                                type="text"
                                class="form-control"
                                id="city"
                                placeholder="Ex : Paris"
                            />
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-lg-6">
                        <div class="mb-3">
                            <label for="phone">Téléphone fixe</label>
                            <input
                                v-model="customerToUpdate.phone"
                                type="text"
                                class="form-control"
                                id="phone"
                                placeholder="Ex : 01 00 00 00 00"
                                maxlength="14"
                            />
                        </div>
                    </div>
                    <div class="col-lg-6">
                        <div class="mb-3">
                            <label for="mobile">Téléphone portable</label>
                            <input
                                v-model="customerToUpdate.mobile"
                                type="text"
                                class="form-control"
                                id="mobile"
                                placeholder="Ex : 06 00 00 00 00"
                                maxlength="14"
                            />
                        </div>
                    </div>
                </div>

                <!-- Informations de contact supplémentaires -->
                <div class="row mt-2">
                    <div class="col-lg-6">
                        <div class="mb-3">
                            <label for="second-mobile">Deuxième téléphone portable</label>
                            <input
                                v-model="customerToUpdate.secondMobile"
                                type="text"
                                class="form-control"
                                id="second-mobile"
                                placeholder="Ex : 07 00 00 00 00"
                                maxlength="14"
                            />
                        </div>
                    </div>
                    <div class="col-lg-6">
                        <div class="mb-3">
                            <label for="client-code">Code client (archivage)</label>
                            <input
                                v-model="customerToUpdate.clientCode"
                                type="text"
                                class="form-control"
                                id="client-code"
                                placeholder="Auto-généré depuis l'adresse"
                                readonly
                            />
                            <small class="form-text text-muted">
                                <i class="mdi mdi-information-outline me-1"></i>
                                Ce code se génère automatiquement à partir du code postal de l'adresse
                            </small>
                        </div>
                    </div>
                </div>
                
                <!-- Adresses email -->
                <div class="row mt-2">
                    <div class="col-lg-6">
                        <div class="mb-3">
                            <label for="email">Email*</label>
                            <input
                                v-model="customerToUpdate.email"
                                type="email"
                                class="form-control"
                                id="email"
                                placeholder="Entrer un email"
                            />
                        </div>
                    </div>
                    <div class="col-lg-6">
                        <div class="mb-3">
                            <label for="second-email">Deuxième adresse email</label>
                            <input
                                v-model="customerToUpdate.secondEmail"
                                type="email"
                                class="form-control"
                                id="second-email"
                                placeholder="Ex : backup@email.com"
                            />
                        </div>
                    </div>
                </div>
                
                <!-- Statut client (admin uniquement, et pas pour les prospects) -->
                <div class="row mt-3" v-if="(showAdmin || showSuperSales) && customerToUpdate.status !== 'Prospect'">
                    <div class="col-lg-6">
                        <div class="mb-3">
                            <label for="status">Statut*</label>
                            <select
                                id="status"
                                v-model="customerToUpdate.status"
                                class="form-control"
                            >
                                <option v-for="status in CustomerService.statusList" :value="status.label" :key="status.label">{{ status.label }}</option>
                            </select>
                        </div>
                    </div>
                    <div class="col-lg-6">
                        <!-- Colonne vide pour l'alignement -->
                    </div>
                </div>
                <div class="row mt-4">
                    <div class="col-lg-12">
                        <div class="text-right">
                            <button :disabled="processing" @click.prevent="editCustomer()" class="btn save-button">
                                <i class="mdi mdi-content-save me-2"></i>
                                Enregistrer
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    </b-modal>
</template>

<script>
    import Swal from "sweetalert2";
    import api from '@/api/api';
    import Utilities from "@/services/utilities";
    import CustomerService from "@/services/customer.service";

    export default {
        name: 'EditCustomer',
        data() {
            return {
                CustomerService,
                errors: [],
                modalTitle: '',
                customerToUpdate: null,
                processing: false
            }
        },
        props: ['customer', 'showAdmin', 'showSuperSales'],
        created() {
            this.customerToUpdate = {...this.customer};
            delete this.customerToUpdate.id;

            this.modalTitle = 'Modifier une fiche client';
        },
        watch: {
            customer(el) {
                this.customerToUpdate = {...el};
                delete this.customerToUpdate.id;
            }
        },
        methods: {
            customerValid() {
                this.errors = [];

                if (!this.customerToUpdate.lastname) {
                    this.errors.push('Le nom est obligatoire');
                }

                if (!this.customerToUpdate.firstname) {
                    this.errors.push('Le prénom est obligatoire');
                }

                if (!this.customerToUpdate.address) {
                    this.errors.push('L\'adresse est obligatoire');
                }

                if (!this.customerToUpdate.postcode) {
                    this.errors.push('Le code postal est obligatoire');
                }

                if (!this.customerToUpdate.city) {
                    this.errors.push('La ville est obligatoire');
                }

                if (!this.customerToUpdate.phone && !this.customerToUpdate.mobile) {
                    this.errors.push('Au moins un numéro de téléphone est obligatoire');
                }

                // Validation REGEX pour les emails
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (this.customerToUpdate.email && !emailRegex.test(this.customerToUpdate.email)) {
                    this.errors.push('L\'email principal n\'est pas valide');
                }
                if (this.customerToUpdate.secondEmail && !emailRegex.test(this.customerToUpdate.secondEmail)) {
                    this.errors.push('Le deuxième email n\'est pas valide');
                }

                // Validation REGEX pour les numéros de téléphone (10 chiffres, espaces autorisés)
                const phoneRegex = /^[\d\s]+$/;
                const validatePhoneDigits = (phone) => {
                    // Retirer les espaces et vérifier qu'il reste exactement 10 chiffres
                    const digitsOnly = phone.replace(/\s/g, '');
                    return /^\d{10}$/.test(digitsOnly);
                };

                if (this.customerToUpdate.phone) {
                    if (!phoneRegex.test(this.customerToUpdate.phone) || !validatePhoneDigits(this.customerToUpdate.phone)) {
                        this.errors.push('Le téléphone fixe doit contenir exactement 10 chiffres');
                    }
                }
                if (this.customerToUpdate.mobile) {
                    if (!phoneRegex.test(this.customerToUpdate.mobile) || !validatePhoneDigits(this.customerToUpdate.mobile)) {
                        this.errors.push('Le téléphone portable doit contenir exactement 10 chiffres');
                    }
                }
                if (this.customerToUpdate.secondMobile) {
                    if (!phoneRegex.test(this.customerToUpdate.secondMobile) || !validatePhoneDigits(this.customerToUpdate.secondMobile)) {
                        this.errors.push('Le deuxième téléphone portable doit contenir exactement 10 chiffres');
                    }
                }

                if (this.errors.length == 0) {
                    return true;
                } else {
                    Swal.fire("Erreur", this.errors[0], "error");
                    return false;
                }
            },
            editCustomer: function () {
                if (this.customerValid()) {
                    if (this.processing === true) {
                        return;
                    }
                    
                    this.processing = true;

                    api
                        .patch('/customers/' + this.customer.id, this.customerToUpdate, {
                            headers: {
                                'Content-Type': 'application/merge-patch+json'
                            }
                        })
                        .then(
                            (response) => {
                                if (response && response.status == 200) {
                                    Utilities.successmsg("Le client a bien été modifié !");
                                    this.$emit('customer-updated');
                                    this.processing = false;
                                }
                            },
                            () => {
                                Utilities.errormsg();
                                this.processing = false;
                            }
                        )
                }
            },
            extractClientCode() {
                // Regex pour extraire le code postal français (5 chiffres)
                let extractedCode = null;

                // Essayer d'extraire de l'adresse d'abord
                if (this.customerToUpdate.address) {
                    const postalCodeMatch = this.customerToUpdate.address.match(/\b(\d{5})\b/);
                    if (postalCodeMatch) {
                        extractedCode = postalCodeMatch[1];
                    }
                }

                // Si pas trouvé dans l'adresse, utiliser le champ postcode comme fallback
                if (!extractedCode && this.customerToUpdate.postcode && /^\d{5}$/.test(this.customerToUpdate.postcode)) {
                    extractedCode = this.customerToUpdate.postcode;
                }

                this.customerToUpdate.clientCode = extractedCode || '';
            }
        }
    }
</script>

<style scoped lang="scss">
.save-button {
    background-color: #28a745;
    border-color: #28a745;
    color: white;
    padding: 0.75rem 2rem;
    font-weight: 500;
    border-radius: 0.375rem;

    &:hover {
        background-color: #218838;
        border-color: #1e7e34;
        color: white;
    }

    &:focus {
        background-color: #218838;
        border-color: #1e7e34;
        color: white;
        box-shadow: 0 0 0 0.2rem rgba(40, 167, 69, 0.25);
    }

    &:disabled {
        background-color: #94d3a2;
        border-color: #94d3a2;
        opacity: 0.65;
        cursor: not-allowed;
    }
}
</style>