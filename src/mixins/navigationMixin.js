export default {
  data() {
    return {
      navigationHistory: []
    }
  },

  methods: {
    /**
     * Va à la page précédente en gardant l'historique
     */
    goToPreviousPage() {
      // Récupérer l'historique depuis le localStorage
      const history = this.getNavigationHistory();
      
      if (history.length > 1) {
        // Supprimer la page actuelle
        history.pop();
        
        // Aller à la page précédente
        const previousPage = history[history.length - 1];
        this.saveNavigationHistory(history);
        
        this.$router.push({
          path: previousPage.path,
          query: previousPage.query || {},
          params: previousPage.params || {}
        });
      } else {
        // Si pas d'historique, aller au dashboard par défaut
        this.$router.push('/dashboard');
      }
    },

    /**
     * Ajoute la page actuelle à l'historique
     */
    addToNavigationHistory(routeInfo = null) {
      const currentRoute = routeInfo || this.$route;
      const history = this.getNavigationHistory();
      
      const currentPage = {
        path: currentRoute.path,
        query: currentRoute.query,
        params: currentRoute.params,
        name: currentRoute.name,
        timestamp: new Date().getTime()
      };

      // Éviter les doublons consécutifs
      if (history.length === 0 || history[history.length - 1].path !== currentPage.path) {
        history.push(currentPage);
        
        // Limiter l'historique à 10 pages
        if (history.length > 10) {
          history.shift();
        }
        
        this.saveNavigationHistory(history);
      }
    },

    /**
     * Récupère l'historique de navigation
     */
    getNavigationHistory() {
      const stored = localStorage.getItem('navigationHistory');
      return stored ? JSON.parse(stored) : [];
    },

    /**
     * Sauvegarde l'historique de navigation
     */
    saveNavigationHistory(history) {
      localStorage.setItem('navigationHistory', JSON.stringify(history));
    },

    /**
     * Nettoie l'historique de navigation
     */
    clearNavigationHistory() {
      localStorage.removeItem('navigationHistory');
    },

    /**
     * Retourne les informations de la page précédente
     */
    getPreviousPageInfo() {
      const history = this.getNavigationHistory();
      if (history.length > 1) {
        return history[history.length - 2];
      }
      return null;
    },

    /**
     * Vérifie s'il y a une page précédente
     */
    hasPreviousPage() {
      const history = this.getNavigationHistory();
      return history.length > 1;
    },

    /**
     * Navigation intelligente vers une page spécifique
     */
    navigateToPage(path, options = {}) {
      const { replaceInHistory = false, clearHistory = false } = options;
      
      if (clearHistory) {
        this.clearNavigationHistory();
      }
      
      if (replaceInHistory) {
        // Remplacer la page actuelle dans l'historique
        const history = this.getNavigationHistory();
        if (history.length > 0) {
          history.pop();
          this.saveNavigationHistory(history);
        }
      }
      
      this.$router.push(path);
    }
  },

  /**
   * Ajouter automatiquement chaque route visitée à l'historique
   */
  watch: {
    '$route'(to, from) {
      // Ne pas ajouter les pages de redirection ou d'erreur
      const skipPages = ['/login', '/error', '/404'];
      if (!skipPages.includes(to.path)) {
        this.addToNavigationHistory(to);
      }
    }
  },

  mounted() {
    // Ajouter la page actuelle à l'historique au montage
    this.addToNavigationHistory();
  }
}