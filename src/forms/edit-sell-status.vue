<template>
  <b-modal 
    id="modal-edit-status" 
    title="Modifier le statut de la vente" 
    size="md"
    @ok="updateStatus"
    @cancel="resetForm"
    ok-title="Valider"
    cancel-title="Annuler"
  >
    <b-form @submit.prevent="updateStatus">
      <!-- Sélection du statut -->
      <div class="form-group mb-3">
        <label for="status-select">Nouveau statut</label>
        <select 
          id="status-select"
          class="form-select"
          v-model="selectedStatus" 
          @change="onStatusChange"
        >
          <option v-for="option in statusOptions" :key="option.value" :value="option.value">
            {{ option.text }}
          </option>
        </select>
      </div>

      <!-- Date d'encaissement pour statut "Encaissée" -->
      <div 
        v-if="selectedStatus === 'Encaissée'"
        class="form-group mb-3"
      >
        <label for="encashment-date">Date d'encaissement</label>
        <input
          id="encashment-date"
          type="date"
          class="form-control"
          v-model="encashmentDate"
          :max="maxDate"
        />
      </div>

      <!-- Commentaire personnalisé pour statut "Autre" -->
      <div 
        v-if="selectedStatus === 'Autre'"
        class="form-group mb-3"
      >
        <label for="custom-comment">Commentaire personnalisé</label>
        <textarea
          id="custom-comment"
          class="form-control"
          v-model="customComment"
          placeholder="Entrez votre commentaire..."
          rows="3"
        ></textarea>
      </div>

      <!-- Date FDR pour statut "En attente FDR" -->
      <div 
        v-if="selectedStatus === 'En attente FDR'"
        class="form-group mb-3"
      >
        <label for="fdr-date">Date FDR (automatique +15 jours)</label>
        <input
          id="fdr-date"
          type="date"
          class="form-control"
          v-model="fdrDate"
          :min="minFdrDate"
          disabled
        />
        <small class="form-text text-muted">La date FDR est automatiquement fixée à 15 jours après la création</small>
      </div>

      <!-- Alerte pour statut "Annulée" -->
      <b-alert v-if="selectedStatus === 'Annulée'" variant="warning" show>
        <i class="mdi mdi-alert-outline me-2"></i>
        Attention : Cette vente sera marquée comme annulée. 
        Elle restera visible pendant 1 mois pour les commerciaux.
      </b-alert>
    </b-form>
  </b-modal>
</template>

<script>
import api from '../../api/api';
import SellService from '../../services/sell.service';
import Utilities from '../../services/utilities';

export default {
  name: 'EditSellStatus',
  props: {
    sell: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      selectedStatus: '',
      encashmentDate: '',
      customComment: '',
      fdrDate: '',
      maxDate: new Date().toISOString().split('T')[0],
      statusOptions: SellService.statusList.map(s => ({
        value: s.label,
        text: s.label
      }))
    };
  },
  computed: {
    minFdrDate() {
      const date = new Date();
      date.setDate(date.getDate() + 15);
      return date.toISOString().split('T')[0];
    }
  },
  watch: {
    sell: {
      handler(newSell) {
        if (newSell && newSell.status) {
          this.selectedStatus = newSell.status;
          if (newSell.status === 'En attente FDR') {
            this.calculateFdrDate();
          }
        }
      },
      immediate: true
    }
  },
  methods: {
    onStatusChange() {
      if (this.selectedStatus === 'En attente FDR') {
        this.calculateFdrDate();
      }
    },
    calculateFdrDate() {
      const date = new Date(this.sell.created_date || new Date());
      date.setDate(date.getDate() + 15);
      this.fdrDate = date.toISOString().split('T')[0];
    },
    async updateStatus(evt) {
      evt.preventDefault();
      
      const data = {
        status: this.selectedStatus
      };

      // Ajouter les champs spécifiques selon le statut
      if (this.selectedStatus === 'Encaissée' && this.encashmentDate) {
        data.encashmentDate = new Date(this.encashmentDate).toISOString();
      }
      
      if (this.selectedStatus === 'Autre' && this.customComment) {
        data.comment = this.customComment;
      }
      
      if (this.selectedStatus === 'En attente FDR' && this.fdrDate) {
        data.fdrDate = new Date(this.fdrDate).toISOString();
      }

      // Si annulée, ajouter la date d'annulation
      if (this.selectedStatus === 'Annulée') {
        data.cancellationDate = new Date().toISOString();
      }

      try {
        const response = await api.patch(`/sells/${this.sell.id}`, data, {
          headers: {
            'Content-Type': 'application/merge-patch+json'
          }
        });

        if (response && response.status === 200) {
          // Mettre à jour automatiquement le statut du client
          if (this.sell.customer && this.sell.customer.id) {
            await this.updateCustomerStatus(this.sell.customer.id, this.selectedStatus);
          }

          Utilities.successmsg('Statut mis à jour avec succès');
          this.$emit('status-updated', response.data);
          this.$bvModal.hide('modal-edit-status');
          this.resetForm();
        }
      } catch (error) {
        Utilities.errormsg('Erreur lors de la mise à jour du statut');
        console.error(error);
      }
    },
    async updateCustomerStatus(customerId, sellStatus) {
      // Mapper le statut de vente au statut client
      let customerStatus = '';
      switch(sellStatus) {
        case 'Encaissée':
          customerStatus = 'Encaissé';
          break;
        case 'Impayé':
          customerStatus = 'Impayé';
          break;
        case 'Black List':
          customerStatus = 'Black List';
          break;
        case 'Annulée':
          customerStatus = 'Annulé';
          break;
        default:
          customerStatus = 'En cours';
      }

      try {
        await api.patch(`/customers/${customerId}`, {
          status: customerStatus
        }, {
          headers: {
            'Content-Type': 'application/merge-patch+json'
          }
        });
      } catch (error) {
        console.error('Erreur lors de la mise à jour du statut client:', error);
      }
    },
    resetForm() {
      this.selectedStatus = this.sell ? this.sell.status : '';
      this.encashmentDate = '';
      this.customComment = '';
      this.fdrDate = '';
    }
  }
};
</script>

<style scoped>
.alert i {
  font-size: 1.2em;
}
</style>