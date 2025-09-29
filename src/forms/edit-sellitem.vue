<template>
    <b-modal id="modal-edit-item" :title="modalTitle" hide-footer size="lg" centered>
        <div class="card-body">
            <form>
                <div class="row">
                    <div class="col-lg-12">
                        <div class="mb-3">
                            <multiselect
                                v-model="selectedService"
                                :options="services"
                                label="title"
                                placeholder="Choisir une prestation"
                                track-by="id"
                                @select="onSelectService"
                                select-label="Taper Entrée pour sélectionner"
                                deselect-label="Taper Entrée pour déselectionner"
                                selected-label="Sélectionné"
                            >
                                <span slot="noResult">Aucune prestation trouvée</span>
                                <span slot="noOptions">Aucune prestation trouvée</span>
                            </multiselect>
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="mb-3">
                            <label for="firstname">Titre</label>
                            <input
                                v-model="item.title"
                                type="text"
                                class="form-control"
                            />
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="mb-3">
                            <label for="price">Prix</label>
                            <div class="input-group">
                                <currency-input
                                    v-model="item.price"
                                ></currency-input>
                                <div class="input-group-append">
                                    <span class="input-group-text">€</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-lg-12">
                        <div class="mb-3">
                            <label for="title">Description de la prestation</label>
                            <textarea
                                v-model="item.description"
                                class="form-control"
                                placeholder="Entrer une description"
                                rows="3"
                            ></textarea>
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="mb-3">
                            <label>Quantité</label>
                            <div class="input-group">
                                <input
                                    v-model="item.quantity"
                                    v-mask="'#####'"
                                    type="text"
                                    class="form-control"
                                />
                                <div class="input-group-append" v-if="selectedService && selectedService.unit">
                                    <span class="input-group-text">{{ (selectedService.unit != '') ? (selectedService.unit == 'fixed' ? 'Forfait' : selectedService.unit) : '' }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-lg-12 ">
                        <div class="text-end">
                            <button @click.prevent="cancelEdit()" class="btn btn-secondary mr-4">
                                Annuler
                            </button>
                            <button @click.prevent="updateSellItem()" :disabled="processing" class="btn btn-primary ms-3">
                                Modifier la prestation
                                <i class="uil uil-edit ms-2"></i>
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
    import api from '../api/api';
    import SellItem from '../models/sellitem';
    import Utilities from "../services/utilities";

    export default {
        name: 'EditSellItem',
        data() {
            return {
                errors: [],
                item: new SellItem('', '', '', 1),
                originalItem: null,
                modalTitle: 'Modifier une prestation',
                services: [],
                formattedPrice: '',
                selectedService: null,
                processing: false
            }
        },
        props: ['sell'],
        mounted() {
          this.loadServices();
        },
        watch: {
            selectedService(data) {
                if (data) {
                    this.item.title = data.title;
                    this.item.description = data.description;
                    this.item.price = data.price;
                }
            }
        },
        methods: {
            loadServices() {
                api
                    .get('/services')
                    .then(
                        (response) => {
                            if (response && response.status == 200) {
                                if (Array.isArray(response.data)) {
                                    this.services = response.data;
                                }
                            }
                        },
                        () => {
                            Utilities.errormsg();
                        }
                    )
            },
            loadItem(sellItem) {
                this.originalItem = { ...sellItem };
                this.item.id = sellItem.id;
                this.item.title = sellItem.title;
                this.item.description = sellItem.description;
                this.item.price = sellItem.price;
                this.item.quantity = sellItem.quantity;

                // Find corresponding service
                if (sellItem.service) {
                    let serviceId;
                    if (typeof sellItem.service === 'string') {
                        // If service is a string (IRI like '/api/services/123')
                        serviceId = sellItem.service.split('/').pop();
                    } else if (sellItem.service.id) {
                        // If service is an object with id
                        serviceId = sellItem.service.id;
                    } else if (sellItem.service['@id']) {
                        // If service has @id property (JSON-LD format)
                        serviceId = sellItem.service['@id'].split('/').pop();
                    }

                    if (serviceId) {
                        this.selectedService = this.services.find(service => service.id == serviceId) || null;
                    }
                }
            },
            itemValid() {
                this.errors = [];

                if (!this.item.title) {
                    this.errors.push('Le titre est obligatoire');
                }

                if (!this.item.price) {
                    this.errors.push('Le prix est obligatoire');
                }

                if (!this.item.quantity) {
                    this.errors.push('La quantité est obligatoire');
                }

                if (this.errors.length == 0) {
                    return true;
                } else {
                    Swal.fire("Erreur", this.errors[0], "error");
                    return false;
                }
            },
            updateSellItem: function () {
                if (this.itemValid()) {
                    if (this.processing === true) {
                        return;
                    }

                    this.processing = true;

                    const updateData = {
                        title: this.item.title,
                        description: this.item.description,
                        price: parseFloat(this.item.price),
                        quantity: parseFloat(this.item.quantity)
                    };

                    if (this.selectedService) {
                        updateData.service = '/api/services/' + this.selectedService.id;
                    }

                    api
                        .patch('/sell_items/' + this.item.id, updateData, {
                            headers: {
                                'Content-Type': 'application/merge-patch+json'
                            }
                        })
                        .then(
                            (response) => {
                                if (response && (response.status == 200 || response.status == 204)) {
                                    Utilities.successmsg("La prestation a bien été modifiée !");
                                    this.$emit('items-updated');
                                    this.$bvModal.hide('modal-edit-item');
                                    this.processing = false;
                                }
                            },
                            (error) => {
                                console.error('Update error:', error);
                                Utilities.errormsg("Erreur lors de la modification de la prestation");
                                this.processing = false;
                            }
                        )
                }
            },
            cancelEdit() {
                this.$bvModal.hide('modal-edit-item');
            },
            onSelectService(option) {
                this.selectedService = {...option};
            },
        }
    }
</script>

<style lang="scss">
    .input-group > div:first-child {
        width: calc(100% - 50px);
    }

    .input-group-append {
        width: 50px;
    }

    .input-group-text {
        justify-content: center;
    }
</style>