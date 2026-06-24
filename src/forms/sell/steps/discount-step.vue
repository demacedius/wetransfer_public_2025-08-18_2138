<template>
  <div class="card-body">
    <form>
      <div class="row">
        <div class="col-12">
          <!-- Section Remise commerciale -->
          <div class="card mb-4">
            <div class="card-header">
              <h5 class="mb-0">Remise commerciale</h5>
            </div>
            <div class="card-body">
              <div class="form-group row mb-3">
                <div class="col-md-4">
                  <div class="custom-control custom-checkbox">
                    <div class="form-check">
                      <input 
                        v-model="hasDiscount" 
                        type="checkbox" 
                        class="form-check-input" 
                        id="has-discount"
                        @change="onDiscountToggle"
                      >
                      <label class="form-check-label" for="has-discount">
                        Appliquer une remise commerciale
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div v-if="hasDiscount" class="row">
                <div class="col-md-6">
                  <div class="form-group mb-3">
                    <label class="form-label">Type de remise</label>
                    <select class="form-select" v-model="sell.discountType">
                      <option value="">Sélectionnez le type</option>
                      <option value="percentage">Pourcentage (%)</option>
                      <option value="amount">Montant fixe (€)</option>
                    </select>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="form-group mb-3">
                    <label class="form-label">
                      Montant {{ sell.discountType === 'percentage' ? '(%)' : '(€)' }}
                    </label>
                    <input
                      v-model="sell.discountAmount"
                      type="number"
                      step="0.001"
                      :min="0"
                      :max="sell.discountType === 'percentage' ? 100 : 999999"
                      class="form-control"
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>

              <!-- Affichage du résumé des montants -->
              <div v-if="hasDiscount || totalAmount > 0" class="row mt-3">
                <div class="col-12">
                  <div class="table-responsive">
                    <table class="table table-sm table-borderless">
                      <tbody>
                        <tr>
                          <td class="text-end"><strong>Total HT (prestations) :</strong></td>
                          <td class="text-end" style="width: 150px;">{{ totalAmount.toFixed(2) }} €</td>
                        </tr>
                        <tr v-if="hasDiscount && sell.discountAmount && sell.discountType">
                          <td class="text-end">
                            <strong>Remise
                              <span v-if="sell.discountType === 'percentage'">({{ sell.discountAmount }}%)</span>
                              :
                            </strong>
                          </td>
                          <td class="text-end text-danger">- {{ calculatedDiscount.toFixed(2) }} €</td>
                        </tr>
                        <tr class="table-light" v-if="hasDiscount && sell.discountAmount && sell.discountType">
                          <td class="text-end"><strong>Total après remise :</strong></td>
                          <td class="text-end"><strong>{{ finalAmount.toFixed(2) }} €</strong></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Section Prestations offertes -->
          <div class="card">
            <div class="card-header">
              <h5 class="mb-0">Options avancées</h5>
            </div>
            <div class="card-body">
              <div class="form-group row mb-3">
                <div class="col-md-6">
                  <div class="custom-control custom-checkbox">
                    <div class="form-check">
                      <input 
                        v-model="sell.hasOfferedServices" 
                        type="checkbox" 
                        class="form-check-input" 
                        id="has-offered-services"
                      >
                      <label class="form-check-label" for="has-offered-services">
                        Prestation(s) offerte(s)
                      </label>
                    </div>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="custom-control custom-checkbox">
                    <div class="form-check">
                      <input 
                        v-model="sell.fileFeesDisabled" 
                        type="checkbox" 
                        class="form-check-input" 
                        id="file-fees-disabled"
                      >
                      <label class="form-check-label" for="file-fees-disabled">
                        Désactiver les frais de dossier
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div v-if="sell.hasOfferedServices" class="form-group mb-3">
                <label class="form-label">Description des prestations offertes</label>
                <textarea
                  v-model="sell.offeredServicesDescription"
                  class="form-control"
                  rows="3"
                  placeholder="Décrivez les prestations offertes..."
                ></textarea>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  </div>
</template>

<script>
export default {
  name: 'DiscountStep',
  props: ['sell'],
  data() {
    return {
      hasDiscount: false,
      totalAmount: 0
    };
  },
  computed: {
    calculatedDiscount() {
      if (!this.sell.discountAmount || !this.sell.discountType) return 0;
      
      if (this.sell.discountType === 'percentage') {
        return this.totalAmount * (parseFloat(this.sell.discountAmount) / 100);
      } else {
        return parseFloat(this.sell.discountAmount);
      }
    },
    finalAmount() {
      return Math.max(0, this.totalAmount - this.calculatedDiscount);
    }
  },
  watch: {
    sell: {
      handler(newSell) {
        if (newSell) {
          // Ne mettre à jour hasDiscount que si l'utilisateur n'a pas déjà coché la case
          // Cela évite de décocher automatiquement la checkbox quand on change le type de remise
          if (!this.hasDiscount) {
            this.hasDiscount = !!(newSell.discountAmount && newSell.discountType);
          }
          this.calculateTotalAmount();
        }
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    onDiscountToggle() {
      if (!this.hasDiscount) {
        this.sell.discountAmount = null;
        this.sell.discountType = null;
      }
    },
    calculateTotalAmount() {
      // Calcul du total réel basé sur les prestations ajoutées
      if (this.sell.items && Array.isArray(this.sell.items)) {
        this.totalAmount = this.sell.items.reduce((sum, item) => {
          return sum + (parseFloat(item.price) * parseInt(item.quantity));
        }, 0);
      } else {
        this.totalAmount = 0;
      }
    }
  }
};
</script>

<style scoped>
.card-header h5 {
  color: #495057;
}

.alert i {
  font-size: 1.1em;
}

.form-check-input:checked {
  background-color: #2e58a6;
  border-color: #2e58a6;
}
</style>