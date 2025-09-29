export default {
  methods: {
    validateCustomerContact(customer) {
      const warnings = [];
      
      // Vérifier l'email
      if (!customer.email || customer.email.trim() === '') {
        warnings.push({
          field: 'email',
          message: "Il est fortement recommandé d'ajouter une adresse email pour ce client"
        });
      }
      
      // Vérifier le téléphone fixe
      if (!customer.phone || customer.phone.trim() === '') {
        warnings.push({
          field: 'phone',
          message: "Il est recommandé d'ajouter un numéro de téléphone fixe"
        });
      }
      
      // Vérifier le téléphone mobile
      if (!customer.mobile || customer.mobile.trim() === '') {
        warnings.push({
          field: 'mobile',
          message: "Il est recommandé d'ajouter un numéro de téléphone mobile"
        });
      }
      
      return warnings;
    },
    
    async showContactWarnings(warnings) {
      if (warnings.length === 0) return true;
      
      const warningList = warnings.map(w => `• ${w.message}`).join('<br>');
      
      const result = await this.$swal({
        title: 'Informations de contact manquantes',
        html: `
          <div class="text-start">
            <p>Les informations suivantes sont recommandées mais pas obligatoires :</p>
            <div class="mt-2 text-warning">
              ${warningList}
            </div>
            <p class="mt-3">Voulez-vous continuer sans ces informations ?</p>
          </div>
        `,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Continuer quand même',
        cancelButtonText: 'Compléter les informations',
        confirmButtonColor: '#34c38f',
        cancelButtonColor: '#f46a6a'
      });
      
      return result.isConfirmed;
    },
    
    validateAndProceed(customer, callback) {
      const warnings = this.validateCustomerContact(customer);
      
      if (warnings.length > 0) {
        this.showContactWarnings(warnings).then(proceed => {
          if (proceed) {
            callback();
          }
        });
      } else {
        callback();
      }
    }
  }
};