<template>
    <div>
        <!-- Interface pour saisir l'acompte avant génération du PDF -->
        <div v-if="sellIsLoaded && sell.sellItems && sell.sellItems.length > 0 && !pdfGenerated" class="container mt-4">
            <div class="card">
                <div class="card-header">
                    <h5 class="card-title mb-0">Configuration des documents complets PDF</h5>
                    <small class="text-muted">Génération de 8 pages : Bon de commande client + société + Devis client + société</small>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-6">
                            <div class="form-group">
                                <label for="depositAmount">Acompte (optionnel)</label>
                                <div class="input-group">
                                    <input
                                        type="number"
                                        class="form-control"
                                        id="depositAmount"
                                        v-model="depositAmount"
                                        placeholder="0.00"
                                        step="0.01"
                                        min="0"
                                        :max="sell.totalWithTaxes"
                                    >
                                    <div class="input-group-append">
                                        <span class="input-group-text">€</span>
                                    </div>
                                </div>
                                <small class="form-text text-muted">
                                    Montant maximum : {{ formatPrice(sell.totalWithTaxes) }}
                                </small>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="form-group">
                                <label>Solde restant</label>
                                <div class="form-control-plaintext">
                                    <strong>{{ formatPrice(getRemainingBalance()) }}</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-3">
                        <div class="col-12">
                            <button class="btn btn-primary" @click="generatePdf">
                                <i class="mdi mdi-file-pdf"></i> Générer les documents complets (8 pages)
                            </button>
                            <button class="btn btn-secondary ml-2" @click="resetForm">
                                <i class="mdi mdi-refresh"></i> Recommencer
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <vue-html2pdf
            v-if="sellIsLoaded && sell.sellItems && sell.sellItems.length > 0 && pdfGenerated"
            :show-layout="false"
            :float-layout="true"
            :enable-download="false"
            :preview-modal="true"
            :paginate-elements-by-height="1400"
            :pdf-quality="2"
            :manual-pagination="true"
            pdf-format="A4"
            pdf-orientation="portrait"
            pdf-content-width="750px"
            ref="pdf"
            :html-to-pdf-options="htmlToPdfOptions"
        >
            <section slot="pdf-content">
                <CompleteDocumentsPdf :sell="enrichedSell" :sell-is-loaded="sellIsLoaded"></CompleteDocumentsPdf>
            </section>
        </vue-html2pdf>

        <div v-else-if="!sellIsLoaded" class="d-flex justify-content-center align-items-center" style="height: 100vh;">
            <div class="text-center">
                <div class="spinner-border text-primary" role="status">
                    <span class="sr-only">Chargement...</span>
                </div>
                <p class="mt-3">Chargement du devis...</p>
            </div>
        </div>

        <div v-else-if="loadingError" class="d-flex justify-content-center align-items-center" style="height: 100vh;">
            <div class="text-center">
                <div class="alert alert-danger">
                    <h5>Erreur de chargement</h5>
                    <p>Impossible de charger les données du devis.</p>
                </div>
            </div>
        </div>

        <div v-else-if="!sell.sellItems || sell.sellItems.length === 0" class="d-flex justify-content-center align-items-center" style="height: 100vh;">
            <div class="text-center">
                <div class="alert alert-warning">
                    <h5>Aucune prestation trouvée</h5>
                    <p>Ce devis ne contient pas de prestations à afficher.</p>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
  import api from '@/api/api';
  import VueHtml2pdf from 'vue-html2pdf';
  import CompleteDocumentsPdf from '@/components/pdf/complete-documents-pdf.vue';
  import SellService from "@/services/sell.service";

  export default {
    data() {
      return {
        SellService,
        sell: {},
        sellIsLoaded: false,
        loadingError: false,
        pdfGenerated: false,
        depositAmount: 0,
        htmlToPdfOptions: {
            margin: [2, 5, 0, 5],
            image: {type: 'jpeg', quality: 1},
            html2canvas: {
              dpi: 192,
              scale: 4,
              letterRendering: true,
              useCORS: true
            }
        }
      }
    },
    mounted() {
      if (this.$route.params.id) {
        this.loadSell(this.$route.params.id);
      }
    },
    components: {
        VueHtml2pdf,
        CompleteDocumentsPdf
    },
    computed: {
      sellName() {
        if (!this.sell.id) {
          return 'Devis.pdf';
        }
        return 'Documents_Complets_' + SellService.getNumber(this.sell.sellId, this.sell.created_date, this.sell.company) + '.pdf';
      },
      enrichedSell() {
        return {
          ...this.sell,
          depositAmount: this.depositAmount,
          remainingBalance: this.getRemainingBalance()
        };
      }
    },
    methods: {
      loadSell(id) {
        api
          .get('/sales/' + id)
          .then(
              (response) => {
                  if (response && response.status == 200) {
                      this.sell = response.data;
                      this.sellIsLoaded = true;
                      console.log('Sell data loaded:', this.sell);
                      console.log('SellItems:', this.sell.sellItems);
                      console.log('SellItems length:', this.sell.sellItems ? this.sell.sellItems.length : 'undefined');

                      // Ne pas générer automatiquement le PDF
                      // L'utilisateur doit cliquer sur le bouton
                  } else {
                      this.loadingError = true;
                  }
              }
          )
          .catch((error) => {
              console.error('Error loading sell:', error);
              this.loadingError = true;
          });
      },
      formatPrice(price) {
        if (!price) return '0,000 €';
        return parseFloat(price).toLocaleString('fr-FR', {
          minimumFractionDigits: 3,
          maximumFractionDigits: 3
        }) + ' €';
      },
      getRemainingBalance() {
        if (this.sell && this.sell.totalWithTaxes) {
          return Math.max(0, this.sell.totalWithTaxes - (this.depositAmount || 0));
        }
        return 0;
      },
      generatePdf() {
        this.pdfGenerated = true;
        this.$nextTick(() => {
          if (this.$refs.pdf) {
            setTimeout(() => {
              this.$refs.pdf.generatePdf();
            }, 500);
          }
        });
      },
      resetForm() {
        this.pdfGenerated = false;
        this.depositAmount = 0;
      }
    }
  };
</script>

<style lang="scss">
  .show-layout {
    background-color: white !important;
  }
</style>