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

              <div v-if="hasDiscount && sell.discountAmount && sell.discountType" class="alert alert-info">
                <i class="mdi mdi-calculator me-2"></i>
                <strong>Calcul de la remise :</strong>
                <span v-if="sell.discountType === 'percentage'">
                  {{ sell.discountAmount }}% = {{ calculatedDiscount.toFixed(2) }}€
                </span>
                <span v-else>
                  {{ parseFloat(sell.discountAmount).toFixed(2) }}€
                </span>
              </div>
            </div>
          </div>

          <!-- Section Acomptes et solde -->
          <div class="card mb-4">
            <div class="card-header">
              <h5 class="mb-0">Répartition des paiements</h5>
            </div>
            <div class="card-body">
              <div class="row">
                <div class="col-md-6">
                  <div class="form-group mb-3">
                    <label class="form-label">Montant de l'acompte (€)</label>
                    <input
                      v-model="sell.depositAmount"
                      type="number"
                      step="0.001"
                      min="0"
                      class="form-control"
                      placeholder="0.000"
                      @input="calculateBalance"
                    />
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="form-group mb-3">
                    <label class="form-label">Montant du solde (€)</label>
                    <input
                      v-model="sell.balanceAmount"
                      type="number"
                      step="0.001"
                      min="0"
                      class="form-control"
                      placeholder="0.000"
                      @input="calculateDeposit"
                    />
                  </div>
                </div>
              </div>

              <div class="alert alert-secondary">
                <i class="mdi mdi-information me-2"></i>
                <strong>Récapitulatif :</strong>
                <br>
                Total TTC : {{ totalAmount.toFixed(3) }}€
                <br>
                Total avec remise : {{ finalAmount.toFixed(3) }}€
                <br>
                <strong>{{ finalAmountInWords }}</strong>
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
    },
    finalAmountInWords() {
      return this.convertAmountToWords(this.finalAmount);
    }
  },
  watch: {
    sell: {
      handler(newSell) {
        if (newSell) {
          this.hasDiscount = !!(newSell.discountAmount && newSell.discountType);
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
      // Simulation du calcul du total (normalement calculé depuis les prestations)
      this.totalAmount = 1000; // À remplacer par le vrai calcul
    },
    calculateBalance() {
      if (this.sell.depositAmount) {
        const deposit = parseFloat(this.sell.depositAmount);
        const balance = Math.max(0, this.finalAmount - deposit);
        this.sell.balanceAmount = balance.toFixed(3);
      }
    },
    calculateDeposit() {
      if (this.sell.balanceAmount) {
        const balance = parseFloat(this.sell.balanceAmount);
        const deposit = Math.max(0, this.finalAmount - balance);
        this.sell.depositAmount = deposit.toFixed(3);
      }
    },
    convertAmountToWords(amount) {
      // Fonction simplifiée de conversion en lettres
      const units = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'];
      const teens = ['dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
      const tens = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante-dix', 'quatre-vingt', 'quatre-vingt-dix'];
      
      const euros = Math.floor(amount);
      const cents = Math.round((amount - euros) * 100);
      
      let result = '';
      
      if (euros === 0) {
        result = 'zéro euro';
      } else if (euros < 10) {
        result = units[euros] + (euros > 1 ? ' euros' : ' euro');
      } else if (euros < 20) {
        result = teens[euros - 10] + ' euros';
      } else if (euros < 100) {
        const tensDigit = Math.floor(euros / 10);
        const unitsDigit = euros % 10;
        result = tens[tensDigit];
        if (unitsDigit > 0) {
          result += '-' + units[unitsDigit];
        }
        result += ' euros';
      } else {
        // Gestion simplifiée pour les centaines et plus
        result = euros + ' euros';
      }
      
      if (cents > 0) {
        result += ' et ' + cents + (cents > 1 ? ' centimes' : ' centime');
      }
      
      return result.charAt(0).toUpperCase() + result.slice(1);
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