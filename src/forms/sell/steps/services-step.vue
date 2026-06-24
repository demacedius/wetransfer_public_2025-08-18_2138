<template>
  <div class="card-body">
    <form>
      <div class="row">
        <div class="col-12">
          <!-- Section Ajout de prestation -->
          <div class="card mb-4">
            <div class="card-header">
              <h5 class="mb-0">Ajouter une prestation</h5>
            </div>
            <div class="card-body">
              <div class="row">
                <div class="col-lg-12">
                  <div class="mb-3">
                    <label>Choisir une prestation</label>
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
                    <label>Titre</label>
                    <input
                      v-model="currentItem.title"
                      type="text"
                      class="form-control"
                      placeholder="Titre de la prestation"
                    />
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="mb-3">
                    <label>Prix unitaire</label>
                    <div class="input-group">
                      <input
                        v-model.number="currentItem.price"
                        type="number"
                        step="0.01"
                        min="0"
                        class="form-control"
                        placeholder="0.00"
                      />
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
                    <label>Description</label>
                    <textarea
                      v-model="currentItem.description"
                      class="form-control"
                      placeholder="Description de la prestation"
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
                        v-model.number="currentItem.quantity"
                        type="number"
                        min="1"
                        class="form-control"
                        placeholder="1"
                      />
                      <div class="input-group-append" v-if="selectedService && selectedService.unit">
                        <span class="input-group-text">
                          {{ selectedService.unit === 'fixed' ? 'Forfait' : selectedService.unit }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="mb-3">
                    <label>Total</label>
                    <div class="input-group">
                      <input
                        :value="itemTotal.toFixed(2)"
                        type="text"
                        class="form-control"
                        readonly
                        disabled
                      />
                      <div class="input-group-append">
                        <span class="input-group-text">€</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="row">
                <div class="col-12">
                  <div class="text-end">
                    <button
                      v-if="editingIndex === -1"
                      @click.prevent="addItem"
                      class="btn btn-primary"
                      type="button"
                    >
                      <i class="uil uil-plus me-1"></i>
                      Ajouter la prestation
                    </button>
                    <button
                      v-else
                      @click.prevent="updateItem"
                      class="btn btn-success me-2"
                      type="button"
                    >
                      <i class="uil uil-check me-1"></i>
                      Mettre à jour
                    </button>
                    <button
                      v-if="editingIndex !== -1"
                      @click.prevent="cancelEdit"
                      class="btn btn-secondary"
                      type="button"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Liste des prestations -->
          <div class="card" v-if="items.length > 0">
            <div class="card-header">
              <h5 class="mb-0">Prestations ajoutées ({{ items.length }})</h5>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-bordered mb-0">
                  <thead>
                    <tr>
                      <th>Prestation</th>
                      <th>Description</th>
                      <th class="text-end">Prix unitaire</th>
                      <th class="text-end">Quantité</th>
                      <th class="text-end">Total</th>
                      <th class="text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(item, index) in items" :key="index">
                      <td><strong>{{ item.title }}</strong></td>
                      <td>{{ item.description }}</td>
                      <td class="text-end">{{ item.price.toFixed(2) }} €</td>
                      <td class="text-end">{{ item.quantity }}</td>
                      <td class="text-end">{{ (item.price * item.quantity).toFixed(2) }} €</td>
                      <td class="text-center">
                        <a
                          href="javascript:void(0);"
                          class="px-2 text-primary"
                          @click="editItem(index)"
                        >
                          <i class="uil uil-edit font-size-18"></i>
                        </a>
                        <a
                          href="javascript:void(0);"
                          class="px-2 text-danger"
                          @click="deleteItem(index)"
                        >
                          <i class="uil uil-trash-alt font-size-18"></i>
                        </a>
                      </td>
                    </tr>
                    <tr class="table-light">
                      <td colspan="4" class="text-end"><strong>Total HT</strong></td>
                      <td class="text-end"><strong>{{ totalAmount.toFixed(2) }} €</strong></td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Message si aucune prestation -->
          <div v-else class="alert alert-info">
            <i class="mdi mdi-information me-2"></i>
            Aucune prestation ajoutée. Veuillez ajouter au moins une prestation pour continuer.
          </div>
        </div>
      </div>
    </form>
  </div>
</template>

<script>
import api from '@/api/api';
import Utilities from '@/services/utilities';
import SellItem from '@/models/sellitem';
import Multiselect from 'vue-multiselect';

export default {
  name: 'ServicesStep',
  components: {
    Multiselect
  },
  props: ['sell'],
  data() {
    return {
      services: [],
      selectedService: null,
      currentItem: new SellItem('', '', 0, 1),
      editingIndex: -1
    };
  },
  computed: {
    items() {
      return this.sell.items || [];
    },
    itemTotal() {
      const price = parseFloat(this.currentItem.price) || 0;
      const quantity = parseInt(this.currentItem.quantity) || 0;
      return price * quantity;
    },
    totalAmount() {
      return this.items.reduce((sum, item) => {
        return sum + (parseFloat(item.price) * parseInt(item.quantity));
      }, 0);
    }
  },
  mounted() {
    this.loadServices();
    // Initialiser le tableau items si nécessaire
    if (!this.sell.items) {
      this.$set(this.sell, 'items', []);
    }
  },
  methods: {
    loadServices() {
      api.get('/services')
        .then((response) => {
          if (response && response.status === 200) {
            this.services = Array.isArray(response.data) ? response.data : [];
          }
        })
        .catch(() => {
          Utilities.errormsg();
        });
    },
    onSelectService(option) {
      if (option) {
        this.currentItem.title = option.title;
        this.currentItem.description = option.description;
        this.currentItem.price = parseFloat(option.price) || 0;
      }
    },
    validateItem() {
      if (!this.currentItem.title) {
        Utilities.alertmsg('Le titre de la prestation est obligatoire');
        return false;
      }
      if (!this.currentItem.price || this.currentItem.price <= 0) {
        Utilities.alertmsg('Le prix doit être supérieur à 0');
        return false;
      }
      if (!this.currentItem.quantity || this.currentItem.quantity <= 0) {
        Utilities.alertmsg('La quantité doit être supérieure à 0');
        return false;
      }
      return true;
    },
    addItem() {
      if (this.validateItem()) {
        const newItem = {
          title: this.currentItem.title,
          description: this.currentItem.description,
          price: parseFloat(this.currentItem.price),
          quantity: parseInt(this.currentItem.quantity)
        };
        this.sell.items.push(newItem);
        this.resetForm();
        Utilities.successmsg('Prestation ajoutée avec succès !');
      }
    },
    editItem(index) {
      const item = this.items[index];
      this.currentItem = {
        title: item.title,
        description: item.description,
        price: item.price,
        quantity: item.quantity
      };
      this.editingIndex = index;
      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    updateItem() {
      if (this.validateItem()) {
        this.sell.items[this.editingIndex] = {
          title: this.currentItem.title,
          description: this.currentItem.description,
          price: parseFloat(this.currentItem.price),
          quantity: parseInt(this.currentItem.quantity)
        };
        this.resetForm();
        Utilities.successmsg('Prestation mise à jour avec succès !');
      }
    },
    cancelEdit() {
      this.resetForm();
    },
    deleteItem(index) {
      this.$swal({
        title: 'Êtes-vous sûr ?',
        text: 'Cette prestation sera supprimée',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Oui, supprimer',
        cancelButtonText: 'Annuler'
      }).then((result) => {
        if (result.isConfirmed) {
          this.sell.items.splice(index, 1);
          Utilities.successmsg('Prestation supprimée avec succès !');
        }
      });
    },
    resetForm() {
      this.currentItem = new SellItem('', '', 0, 1);
      this.selectedService = null;
      this.editingIndex = -1;
    }
  }
};
</script>

<style scoped>
.card-header h5 {
  color: #495057;
}

.input-group > input[type="number"] {
  text-align: right;
}

.input-group-append {
  width: 50px;
}

.input-group-text {
  justify-content: center;
}

.table td, .table th {
  vertical-align: middle;
}

.table-light {
  background-color: #f8f9fa;
  font-weight: 600;
}
</style>
