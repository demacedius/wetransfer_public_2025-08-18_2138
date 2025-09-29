<template>
  <button
    @click="handleBack"
    :class="buttonClass"
    :disabled="!canGoBack && !forceShow"
    v-if="canGoBack || forceShow"
  >
    <i class="mdi mdi-arrow-left me-2"></i>
    {{ buttonText }}
  </button>
</template>

<script>
import navigationMixin from '@/mixins/navigationMixin.js'

export default {
  name: 'BackButton',
  mixins: [navigationMixin],
  
  props: {
    // Texte du bouton
    buttonText: {
      type: String,
      default: 'Retour'
    },
    
    // Classes CSS du bouton
    buttonClass: {
      type: String,
      default: 'btn btn-secondary'
    },
    
    // Forcer l'affichage même s'il n'y a pas de page précédente
    forceShow: {
      type: Boolean,
      default: false
    },
    
    // Page par défaut si pas d'historique
    defaultRoute: {
      type: String,
      default: '/dashboard'
    },
    
    // Callback avant la navigation
    beforeNavigation: {
      type: Function,
      default: null
    }
  },

  computed: {
    canGoBack() {
      return this.hasPreviousPage();
    }
  },

  methods: {
    async handleBack() {
      try {
        // Exécuter le callback si fourni
        if (this.beforeNavigation) {
          const canProceed = await this.beforeNavigation();
          if (canProceed === false) {
            return;
          }
        }

        // Si on peut retourner en arrière, utiliser l'historique
        if (this.canGoBack) {
          this.goToPreviousPage();
        } else {
          // Sinon aller à la route par défaut
          this.$router.push(this.defaultRoute);
        }

        // Émettre un événement
        this.$emit('back-clicked');
        
      } catch (error) {
        console.error('Erreur lors du retour:', error);
        // En cas d'erreur, aller à la route par défaut
        this.$router.push(this.defaultRoute);
      }
    }
  }
}
</script>

<style scoped>
.btn[disabled] {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>