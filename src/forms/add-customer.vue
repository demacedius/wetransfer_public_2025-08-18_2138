<template>
    <div class="card-body">
        <form>
            <div class="row">
                <div class="col-lg-6">
                    <div class="mb-3">
                        <label for="firstname">Prénom*</label>
                        <input
                            v-model="customer.firstname"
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
                            v-model="customer.lastname"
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
                            v-model="customer.address"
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
                            v-model="customer.postcode"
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
                            v-model="customer.city"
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
                            v-model="customer.phone"
                            type="text"
                            class="form-control"
                            id="phone"
                            placeholder="Ex : 01 00 00 00 00"
                            maxlength="14"
                            @blur="validatePhone"
                        />
                        <b-alert v-if="showPhoneAlert" variant="warning" show class="mt-2">
                            <i class="mdi mdi-alert-outline me-2"></i>
                            Il est recommandé de saisir un numéro de téléphone fixe
                        </b-alert>
                    </div>
                </div>
                <div class="col-lg-6">
                    <div class="mb-3">
                        <label for="mobile">Téléphone portable</label>
                        <input
                            v-model="customer.mobile"
                            type="text"
                            class="form-control"
                            id="mobile"
                            placeholder="Ex : 06 00 00 00 00"
                            maxlength="14"
                            @blur="validateMobile"
                        />
                        <b-alert v-if="showMobileAlert" variant="warning" show class="mt-2">
                            <i class="mdi mdi-alert-outline me-2"></i>
                            Il est recommandé de saisir un numéro de téléphone portable
                        </b-alert>
                    </div>
                </div>
            </div>
            <!-- Deuxième ligne de téléphones -->
            <div class="row">
                <div class="col-lg-6">
                    <div class="mb-3">
                        <label for="second-mobile">Deuxième téléphone portable</label>
                        <input
                            v-model="customer.secondMobile"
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
                            v-model="customer.clientCode"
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
            <div class="row">
                <div class="col-lg-6">
                    <div class="mb-3">
                        <label for="email">Email</label>
                        <input
                            v-model="customer.email"
                            type="email"
                            class="form-control"
                            id="email"
                            placeholder="Entrer un email"
                            @blur="validateEmail"
                        />
                        <b-alert v-if="showEmailAlert" variant="warning" show class="mt-2">
                            <i class="mdi mdi-alert-outline me-2"></i>
                            Il est absolument recommandé de saisir une adresse email
                        </b-alert>
                    </div>
                </div>
                <div class="col-lg-6">
                    <div class="mb-3">
                        <label for="second-email">Deuxième adresse email</label>
                        <input
                            v-model="customer.secondEmail"
                            type="email"
                            class="form-control"
                            id="second-email"
                            placeholder="Ex : backup@email.com"
                        />
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-lg-12">
                    <div class="text-end">
                        <button :disabled="processing" @click.prevent="createCustomer()" class="btn btn-primary">
                            Créer le client
                            <i class="uil uil-plus ms-2"></i>
                        </button>
                    </div>
                </div>
            </div>
        </form>
    </div>
</template>

<script>
    import Swal from "sweetalert2";
    import api from '../api/api';
    import Customer from '../models/customer';
    import Utilities from "../services/utilities";

    export default {
        name: 'AddCustomer',
        data() {
            return {
                processing: false,
                errors: [],
                customer: new Customer('', '', '', '', '', '', '', '', 'En cours', '', false),
                modalTitle: '',
                showEmailAlert: false,
                showPhoneAlert: false,
                showMobileAlert: false
            }
        },
        methods: {
            customerValid() {
                this.errors = [];

                if (!this.customer.lastname) {
                    this.errors.push('Le nom est obligatoire');
                }

                if (!this.customer.firstname) {
                    this.errors.push('Le prénom est obligatoire');
                }

                if (!this.customer.address) {
                    this.errors.push('L\'adresse est obligatoire');
                }

                if (!this.customer.postcode) {
                    this.errors.push('Le code postal est obligatoire');
                }

                if (!this.customer.city) {
                    this.errors.push('La ville est obligatoire');
                }

                if (!this.customer.phone && !this.customer.mobile) {
                    this.errors.push('Au moins un numéro de téléphone est obligatoire');
                }

                // Validation REGEX pour les emails
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (this.customer.email && !emailRegex.test(this.customer.email)) {
                    this.errors.push('L\'email principal n\'est pas valide');
                }
                if (this.customer.secondEmail && !emailRegex.test(this.customer.secondEmail)) {
                    this.errors.push('Le deuxième email n\'est pas valide');
                }

                // Validation REGEX pour les numéros de téléphone (10 chiffres, espaces autorisés)
                const phoneRegex = /^[\d\s]+$/;
                const validatePhoneDigits = (phone) => {
                    // Retirer les espaces et vérifier qu'il reste exactement 10 chiffres
                    const digitsOnly = phone.replace(/\s/g, '');
                    return /^\d{10}$/.test(digitsOnly);
                };

                if (this.customer.phone) {
                    if (!phoneRegex.test(this.customer.phone) || !validatePhoneDigits(this.customer.phone)) {
                        this.errors.push('Le téléphone fixe doit contenir exactement 10 chiffres');
                    }
                }
                if (this.customer.mobile) {
                    if (!phoneRegex.test(this.customer.mobile) || !validatePhoneDigits(this.customer.mobile)) {
                        this.errors.push('Le téléphone portable doit contenir exactement 10 chiffres');
                    }
                }
                if (this.customer.secondMobile) {
                    if (!phoneRegex.test(this.customer.secondMobile) || !validatePhoneDigits(this.customer.secondMobile)) {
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
            createCustomer: function () {
                if (this.customerValid()) {
                    if (this.processing === true) {
                        return;
                    }

                    this.processing = true;
                    
                    api
                        .post('/customers', this.customer)
                        .then(
                            (response) => {
                                if (response && response.status == 201) {
                                    Utilities.successmsg("Le client a bien été ajouté !");
                                    this.$emit('customers-updated', {type: 'add', customerId: response.data.id});
                                    this.customer = new Customer('', '', '', '', '', '', '', '', 'En cours', '', false);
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
            validateEmail() {
                if (!this.customer.email || this.customer.email.trim() === '') {
                    this.showEmailAlert = true;
                    setTimeout(() => {
                        this.showEmailAlert = false;
                    }, 5000);
                } else {
                    this.showEmailAlert = false;
                }
            },
            validatePhone() {
                if (!this.customer.phone || this.customer.phone.trim() === '') {
                    this.showPhoneAlert = true;
                    setTimeout(() => {
                        this.showPhoneAlert = false;
                    }, 5000);
                } else {
                    this.showPhoneAlert = false;
                }
            },
            validateMobile() {
                if (!this.customer.mobile || this.customer.mobile.trim() === '') {
                    this.showMobileAlert = true;
                    setTimeout(() => {
                        this.showMobileAlert = false;
                    }, 5000);
                } else {
                    this.showMobileAlert = false;
                }
            },
            extractClientCode() {
                // Regex pour extraire le code postal français (5 chiffres)
                let extractedCode = null;

                // Essayer d'extraire de l'adresse d'abord
                if (this.customer.address) {
                    const postalCodeMatch = this.customer.address.match(/\b(\d{5})\b/);
                    if (postalCodeMatch) {
                        extractedCode = postalCodeMatch[1];
                    }
                }

                // Si pas trouvé dans l'adresse, utiliser le champ postcode comme fallback
                if (!extractedCode && this.customer.postcode && /^\d{5}$/.test(this.customer.postcode)) {
                    extractedCode = this.customer.postcode;
                }

                this.customer.clientCode = extractedCode || '';
            }
        }
    }
</script>