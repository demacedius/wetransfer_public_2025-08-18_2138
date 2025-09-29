<template>
    <div class="card-body">
        <form>
            <div class="row">
                <div class="col-lg-6">
                    <div class="mb-3">
                        <label for="firstname">Nom*</label>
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
                        <label for="lastname">Prénom*</label>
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
                            placeholder="Ex : 0100000000"
                        />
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
                            placeholder="Ex : 0600000000"
                        />
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-lg-6">
                    <div class="mb-3">
                        <label for="email">Email*</label>
                        <input
                            v-model="customer.email"
                            type="email"
                            class="form-control"
                            id="email"
                            placeholder="Entrer un email"
                        />
                    </div>
                </div>
                <div class="col-lg-6">
                    <div class="mb-3">
                        <label for="teleoperatorName">Nom du téléopérateur</label>
                        <input
                            v-model="appointment.teleoperatorName"
                            type="text"
                            class="form-control"
                            id="teleoperatorName"
                            placeholder="Nom du téléopérateur"
                        />
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-lg-6">
                    <div class="mb-3">
                        <label for="appointmentDate">Date du RDV</label>
                        <input
                            v-model="appointmentDateInput"
                            type="datetime-local"
                            class="form-control"
                            id="appointmentDate"
                        />
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-lg-12">
                    <div class="text-end">
                        <button :disabled="processing" @click.prevent="createProspect()" class="btn btn-primary">
                            Créer le prospect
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
    import api from "@/api/api";
    import Customer from "@/models/customer";
    import Utilities from "@/services/utilities";

    export default {
        name: 'AddProspect',
        data() {
            return {
                processing: false,
                errors: [],
                customer: new Customer('', '', '', '', '', '', '', '', 'Prospect', '', false),
                modalTitle: '',
                appointment: {
                    teleoperatorName: ''
                },
                appointmentDateInput: null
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
    
                if (this.errors.length == 0) {
                    return true;
                } else {
                    Swal.fire("Erreur", this.errors[0], "error");
                    return false;
                }
            },
            createProspect: function () {
                if (this.customerValid()) {
                    if (this.processing === true) {
                        return;
                    }

                    this.processing = true;

                    let appointment = {
                        customer: {...this.customer}
                    };

                    if (this.appointment.teleoperatorName) {
                        appointment.teleoperatorName = this.appointment.teleoperatorName;
                    }

                    if (this.appointmentDateInput) {
                        appointment.appointmentDate = new Date(this.appointmentDateInput).toISOString();
                    }

                    api
                        .post('/appointments', appointment)
                        .then(
                            (response) => {
                                if (response && response.status == 201) {
                                    Utilities.successmsg("Le prospect a bien été ajouté !");
                                    this.$emit('prospects-updated');
                                    this.customer = new Customer('', '', '', '', '', '', '', '', 'Prospect', '', false);
                                    this.appointment.teleoperatorName = '';
                                    this.appointmentDateInput = null;
                                    this.processing = false;
                                }
                            },
                            () => {
                                Utilities.errormsg();
                                this.processing = false;
                            }
                        )
                }
            }
        }
    }
</script>