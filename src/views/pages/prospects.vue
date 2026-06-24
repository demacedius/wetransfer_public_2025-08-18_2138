<template>
    <Layout :show-admin="showAdmin" :show-super-admin="showSuperAdmin" :show-super-sales="showSuperSales" :show-profil-b="showProfilB">
        <PageHeader :title="title" :items="items" />
        <div class="row">
            <div class="col-12">
                <div class="row mt-3 align-items-center">
                    <div class="col-sm-12 col-md-4">
                        <div id="tickets-table_filter" class="dataTables_filter">
                            <div class="d-flex align-items-center">
                                <label class="fw-normal mb-0 me-3 ">Recherche</label>
                                <b-form-input v-model="filter" type="search" class="form-control form-control-sm ml-3" style="max-width: 250px;"></b-form-input>
                            </div>
                        </div>
                    </div>
                    <div class="col-sm-12 col-md-8 text-end">
                        <div class="d-flex justify-content-end me-2">
                            <b-button variant="success" @click="downloadReport" :disabled="selectedProspects.length === 0" class="mr-3">
                                <i class="uil uil-download-alt me-1"></i>
                                Télécharger compte rendu ({{ selectedProspects.length }})
                            </b-button>
                            <b-button variant="primary" v-b-modal.modal-add>
                                <i class="uil uil-plus me-1"></i>
                                Créer un prospect
                            </b-button>
                        </div>
                        <b-modal id="modal-add" title="Créer un prospect" hide-footer size="lg" centered>
                            <AddProspect @prospects-updated="onProspectsUpdated" />
                        </b-modal>
                    </div>
                </div>
                <div class="table-responsive mb-0">
                    <b-table
                        table-class="table table-centered datatable table-card-list"
                        thead-tr-class="bg-transparent"
                        :items="prospectsData"
                        :fields="fields"
                        responsive="sm"
                        :per-page="perPage"
                        :current-page="currentPage"
                        :sort-by.sync="sortBy"
                        :sort-desc.sync="sortDesc"
                        :filter="filter"
                        :filter-included-fields="filterOn"
                        @filtered="onFiltered"
                    >
                        <template v-slot:cell(check)="data">
                            <div class="custom-control custom-checkbox text-center">
                                <input 
                                    type="checkbox" 
                                    class="form-check-input" 
                                    :id="`prospectcheck${data.item.id}`" 
                                    :value="data.item.id"
                                    v-model="selectedProspects"
                                />
                                <label class="form-check-label" :for="`prospectcheck${data.item.id}`"></label>
                            </div>
                        </template>
                        
                        <template v-slot:cell(lastname)="data">
                            <div class="avatar-xs d-inline-block me-2">
                                <span class="avatar-title rounded-circle bg-light text-body">{{ data.item.customer.firstname.charAt(0) }}{{ data.item.customer.lastname.charAt(0) }}</span>
                            </div>

                            {{ data.item.customer.firstname }} {{ data.item.customer.lastname }}
                        </template>
                        <template v-slot:cell(status)="data">
                            <div 
                                class="badge rounded-pill font-size-12"
                                :class="[`bg-${ProspectService.getStatusColor(data.item.status)}`]"
                                style="min-width: 120px; text-align: center; display: inline-block;"
                            >{{ data.item.status }}</div>
                        </template>
                        <template v-slot:cell(createdDate)="data">
                            {{ SellService.getDate(data.item.createdDate) }}
                        </template>
                        <template v-slot:cell(appointmentDate)="data">
                            {{ data.item.appointmentDate ? SellService.getDate(data.item.appointmentDate) : '-' }}
                        </template>
                        <template v-slot:cell(appointmentTime)="data">
                            {{ data.item.appointmentDate ? SellService.getTime(data.item.appointmentDate) : '-' }}
                        </template>
                        <template v-slot:cell(user)="data">
                            {{ data.item.user.firstname }} {{ data.item.user.lastname }}
                        </template>
                        <template v-slot:cell(teleoperatorName)="data">
                            {{ data.item.teleoperatorName || '-' }}
                        </template>
                        <template v-slot:cell(postcode)="data">
                            {{ data.item.customer.postcode }}
                        </template>
                        <template v-slot:cell(phone)="data">
                            {{ data.item.customer.phone }}
                        </template>
                        <template v-slot:cell(action)="data">
                            <ul class="list-inline mb-0">
                                <li class="list-inline-item">
                                    <button class="btn px-2 text-primary" v-b-modal.modal-appointment-update content="Modifier le rendez-vous" v-tippy @click="onUpdateProspect(data.item)">
                                        <i class="uil uil-calendar-alt font-size-18"></i>
                                    </button>
                                </li>
                                <li class="list-inline-item">
                                    <button class="btn px-2 text-primary" v-b-modal.modal-update content="Modifier le client" v-tippy @click="onUpdateProspect(data.item)">
                                        <i class="uil uil-pen font-size-18"></i>
                                    </button>
                                </li>
                                <li class="list-inline-item" v-if="showAdmin || showSuperSales">
                                    <button class="btn px-2 text-warning" v-b-modal.modal-assign content="Assigner à un autre commercial" v-tippy @click="onAssignProspect(data.item)">
                                        <i class="uil uil-user-check font-size-18"></i>
                                    </button>
                                </li>
                                <li class="list-inline-item" v-if="showAdmin || showSuperSales">
                                    <a href="javascript:void(0);" class="px-2 text-danger" content="Supprimer" v-tippy @click="onDeleteProspect(data.item.id)">
                                        <i class="uil uil-trash-alt font-size-18"></i>
                                    </a>
                                </li>
                            </ul>
                        </template>
                    </b-table>
                    <div class="text-center mb-5" v-if="!loading && rows === 0">
                        Il n'y a rien à afficher pour le moment. <a href="#" v-b-modal.modal-add>Créer un prospect</a> pour commencer à avoir des données.
                    </div>
                    <div class="text-center" v-if="loading">
                        <b-spinner class="align-middle" variant="primary"></b-spinner>
                    </div>
                </div>
                <div class="row">
                    <div class="col-sm-12 col-md-6">
                        <div id="tickets-table_length" class="dataTables_length">
                            <label class="d-inline-flex align-items-center fw-normal">
                                <span class="pe-2">Afficher</span>
                                <b-form-select v-model="perPage" size="sm" :options="pageOptions"></b-form-select>
                                <span class="ps-2">entrées</span>
                            </label>
                        </div>
                    </div>
                    <div class="col-sm-12 col-md-6">
                        <div class="dataTables_paginate paging_simple_numbers float-end">
                            <ul class="pagination pagination-rounded">
                                <b-pagination v-model="currentPage" :total-rows="rows" :per-page="perPage"></b-pagination>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <EditProspect @prospects-updated="onProspectsUpdated" :appointment="selectedProspect" :show-admin="showAdmin" :show-super-sales="showSuperSales" :show-profil-b="showProfilB" />
        <EditCustomer @customer-updated="onProspectsUpdated" :customer="selectedProspect ? selectedProspect.customer : null" :show-admin="showAdmin" :show-super-sales="showSuperSales" />
        <AssignProspect @prospects-updated="onProspectsUpdated" :appointment="selectedAssignProspect" :show-profil-b="showProfilB" />

        <!-- PDF Report Generator -->
        <vue-html2pdf
            v-if="pdfGenerated && pdfReportData.length > 0"
            :show-layout="false"
            :float-layout="true"
            :enable-download="true"
            :preview-modal="false"
            :paginate-elements-by-height="1400"
            :pdf-quality="2"
            pdf-format="a4"
            pdf-orientation="landscape"
            pdf-content-width="100%"
            ref="pdfReport"
            :html-to-pdf-options="htmlToPdfOptions"
        >
            <section slot="pdf-content">
                <ProspectsReportPdf
                    :prospects-data="pdfReportData"
                    :report-date="reportDate"
                />
            </section>
        </vue-html2pdf>
    </Layout>
</template>

<script>
    import Swal from "sweetalert2";
    import Layout from "@/views/layouts/main";
    import PageHeader from "@/components/page-header";
    import AddProspect from "@/forms/add-prospect";
    import EditProspect from "@/forms/edit-prospect";
    import appConfig from "@/app.config";
    import api from '@/api/api';
    import Utilities from "@/services/utilities";
    import SellService from "@/services/sell.service";
    import ProspectService from "@/services/prospect.service";
    import EditCustomer from "@/forms/edit-customer";
    import AssignProspect from "@/forms/assign-prospect";
    import VueHtml2pdf from 'vue-html2pdf';
    import ProspectsReportPdf from '@/components/pdf/prospects-report-pdf.vue';

    /**
     * Prospect component
     */
    export default {
        components: { Layout, PageHeader, AddProspect, EditProspect, EditCustomer, AssignProspect, VueHtml2pdf, ProspectsReportPdf },
        page: {
            title: "Prospects",
            meta: [
                {
                    name: "description",
                    content: appConfig.description,
                },
            ],
        },
        props: ["showAdmin", "showSuperAdmin", "showSuperSales", "showProfilB"],
        data() {
            return {
                ProspectService,
                SellService,
                title: "Prospects",
                items: [{
                        text: "Accueil",
                        to: "/"
                    },
                    {
                        text: "Prospects",
                        active: true,
                    },
                ],
                prospectsData: [],
                totalRows: 1,
                currentPage: 1,
                perPage: 25,
                pageOptions: [10, 25, 50, 100],
                filter: null,
                filterOn: [],
                sortBy: "createdDate",
                sortDesc: true, // Tri par date décroissante pour avoir les plus récents en premier
                loading: true,
                selectedProspect: null,
                selectedAssignProspect: null,
                selectedProspects: [],
                fields: [
                    {
                        key: "check",
                        label: "",
                    },
                    {
                        key: "lastname",
                        label: "Nom",
                        sortable: true,
                    },
                    {
                        key: "status",
                        label: "Status",
                        sortable: true
                    },
                    {
                        key: "createdDate",
                        label: "Date création",
                        sortable: true
                    },
                    {
                        key: "appointmentDate",
                        label: "Date RDV",
                        sortable: true
                    },
                    {
                        key: "appointmentTime",
                        label: "Heure",
                        sortable: true
                    },
                    {
                        key: "teleoperatorName",
                        label: "Téléopérateur",
                        sortable: true
                    },
                    {
                        key: "postcode",
                        label: "Code postal",
                        sortable: true,
                    },
                    {
                        key: "phone",
                        label: "Téléphone",
                        sortable: true,
                    },
                    "action",
                ],
                pdfReportData: [],
                pdfGenerated: false,
                reportDate: '',
                htmlToPdfOptions: {
                    margin: [10, 10, 10, 10],
                    filename: 'compte-rendu-prospects.pdf',
                    image: { type: 'jpeg', quality: 0.98 },
                    html2canvas: {
                        scale: 2,
                        useCORS: true,
                        letterRendering: true
                    },
                    jsPDF: {
                        unit: 'mm',
                        format: 'a4',
                        orientation: 'landscape'
                    }
                }
            };
        },
        computed: {
            rows() {
                return this.prospectsData.length;
            },
        },
        mounted() {
            // Restaurer l'état depuis l'URL
            if (this.$route.query.filter) {
                this.filter = this.$route.query.filter;
            }
            if (this.$route.query.page) {
                this.currentPage = parseInt(this.$route.query.page);
            }
            if (this.$route.query.perPage) {
                this.perPage = parseInt(this.$route.query.perPage);
            }
            if (this.$route.query.sortBy) {
                this.sortBy = this.$route.query.sortBy;
            }
            if (this.$route.query.sortDesc) {
                this.sortDesc = this.$route.query.sortDesc === 'true';
            }

            this.totalRows = this.items.length;
            this.loadProspects();

            if (this.showAdmin) {
                this.fields.splice(2, 0,
                    {
                        key: "user",
                        label: "Commercial",
                        sortable: true
                    },
                    {
                        key: "teleoperatorName",
                        label: "Téléopérateur",
                        sortable: true
                    }
                );
            }
        },
        watch: {
            filter() {
                this.updateQueryParams();
            },
            currentPage() {
                this.updateQueryParams();
            },
            perPage() {
                this.updateQueryParams();
            },
            sortBy() {
                this.updateQueryParams();
            },
            sortDesc() {
                this.updateQueryParams();
            }
        },
        methods: {
            updateQueryParams() {
                const query = {};

                if (this.filter) {
                    query.filter = this.filter;
                }
                if (this.currentPage > 1) {
                    query.page = this.currentPage.toString();
                }
                if (this.perPage !== 25) {
                    query.perPage = this.perPage.toString();
                }
                if (this.sortBy !== 'createdDate') {
                    query.sortBy = this.sortBy;
                }
                if (this.sortDesc !== true) {
                    query.sortDesc = this.sortDesc.toString();
                }

                // Mettre à jour l'URL sans recharger la page
                this.$router.replace({ query }).catch(() => {});
            },
            onFiltered(filteredItems) {
                this.totalRows = filteredItems.length;
                this.currentPage = 1;
            },
            closeModal() {
                this.$bvModal.hide('modal-add');
                this.$bvModal.hide('modal-update');
                this.$bvModal.hide('modal-appointment-update');
            },
            onProspectsUpdated() {
                this.closeModal();
                this.loadProspects();
            },
            loadProspects() {
                // Le DataProvider appointments supporte déjà Profile B
                api
                    .get('/appointments')
                    .then(
                        (response) => {
                            if (response && response.status == 200) {
                                if (Array.isArray(response.data)) {
                                    // Trier par ordre prioritaire: d'abord ceux de la veille, puis les plus anciens
                                    this.prospectsData = response.data.sort((a, b) => {
                                        const dateA = new Date(a.createdDate);
                                        const dateB = new Date(b.createdDate);
                                        const yesterday = new Date();
                                        yesterday.setDate(yesterday.getDate() - 1);
                                        yesterday.setHours(0, 0, 0, 0);
                                        
                                        const isAYesterday = dateA.toDateString() === yesterday.toDateString();
                                        const isBYesterday = dateB.toDateString() === yesterday.toDateString();
                                        
                                        if (isAYesterday && !isBYesterday) return -1;
                                        if (!isAYesterday && isBYesterday) return 1;
                                        
                                        // Si les deux sont de la veille ou pas de la veille, trier par date croissante (plus anciens d'abord)
                                        return dateA - dateB;
                                    });
                                    this.loading = false;
                                }
                            }
                        },
                        () => {
                            Utilities.errormsg();
                        }
                    )
            },
            onUpdateProspect(prospect) {
                this.selectedProspect = prospect;
            },
            onAssignProspect(prospect) {
                this.selectedAssignProspect = prospect;
            },
            onDeleteProspect(id) {
                Swal.fire({
                    title: "Attention",
                    text: "Êtes-vous sûr de vouloir supprimer ce rendez-vous ?",
                    icon: "warning",
                    showCancelButton: true,
                    confirmButtonColor: "#34c38f",
                    cancelButtonColor: "#f46a6a",
                    confirmButtonText: "Supprimer",
                    cancelButtonText: "Annuler",
                }).then((result) => {
                    if (result.value) {
                    api
                        .delete('/appointments/' + id)
                        .then(
                            (response) => {
                                if (response && response.status == 204) {
                                    Swal.fire({
                                    title: "Succès",
                                    text: "Le rendez-vous a bien été supprimé !",
                                    timer: 1500,
                                    icon: "success",
                                    confirmButtonColor: "#2e58a6",
                                    confirmButtonText: "Fermer",
                                    });
                                    this.loadProspects();
                                }
                            },
                            (error) => {
                                if (error.response.data.detail) {
                                    Utilities.alertmsg(error.response.data.detail);
                                    return;
                                }

                                Utilities.errormsg();
                            }
                        )
                    }
                });
            },
            downloadReport() {
                if (this.selectedProspects.length === 0) {
                    return;
                }

                const today = new Date();
                const dateStr = today.toLocaleDateString('fr-FR');
                this.reportDate = dateStr;

                // Filtrer seulement les prospects sélectionnés
                const selectedData = this.prospectsData.filter(item =>
                    this.selectedProspects.includes(item.id)
                );

                // Préparer les données pour le rapport PDF
                this.pdfReportData = selectedData.map(item => ({
                    'Nom': `${item.customer.firstname} ${item.customer.lastname}`,
                    'Statut': item.status,
                    'Date création': SellService.getDate(item.createdDate),
                    'Date RDV': item.appointmentDate ? SellService.getDate(item.appointmentDate) : '',
                    'Heure': item.appointmentDate ? SellService.getTime(item.appointmentDate) : '',
                    'Commercial': `${item.user.firstname} ${item.user.lastname}`,
                    'Téléopérateur': item.teleoperatorName || '',
                    'Code postal': item.customer.postcode,
                    'Téléphone': item.customer.phone || item.customer.mobile || '',
                    'Commentaire': item.comment || ''
                }));

                // Mettre à jour le nom de fichier avec la date
                this.htmlToPdfOptions.filename = `compte-rendu-prospects-${dateStr.replace(/\//g, '-')}.pdf`;

                // Générer le PDF
                this.pdfGenerated = true;
                this.$nextTick(() => {
                    if (this.$refs.pdfReport) {
                        setTimeout(() => {
                            this.$refs.pdfReport.generatePdf();
                            // Reset après génération
                            setTimeout(() => {
                                this.pdfGenerated = false;
                                this.pdfReportData = [];
                            }, 500);
                        }, 500);
                    }
                });
            }
        },
        middleware: "authentication",
    };
</script>

<style lang="scss" scoped>
    @media all and (max-width: 576px) {
        .dataTables_filter::v-deep {
            label, input {
                width: 100%;
            }

            label {
                margin-top: 30px;
            }
        }

        .flex-xs-column-reverse {
            flex-direction: column-reverse;
        }
    }

    ::v-deep {
      th, td {
        white-space: nowrap;
      }
    }

    .bxs-star {
        color: #e5c100;
    }

    .badge.bg-dark,
    .badge.bg-danger,
    .badge.bg-primary,
    .badge.bg-secondary {
        color: #fff;
    }

    ::v-deep .table.b-table > thead > tr {
        & >[aria-sort] {
            cursor: pointer;
            background-image: none;
            background-repeat: no-repeat;
            background-size: 0.65em 1em;

            &:not(.b-table-sort-icon-left) {
                background-position: right 0.375rem center;
                padding-right: calc(0.75rem + 0.65em);
            }
        }

        & > [aria-sort=descending] {
            background-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='101' height='101' preserveAspectRatio='none'%3E%3Cpath opacity='.3' d='M51 1l25 23 24 22H1l25-22z'/%3E%3Cpath d='M51 101l25-23 24-22H1l25 22z'/%3E%3C/svg%3E");
        }

        & > [aria-sort=ascending] {
            background-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='101' height='101' preserveAspectRatio='none'%3E%3Cpath d='M51 1l25 23 24 22H1l25-22z'/%3E%3Cpath opacity='.3' d='M51 101l25-23 24-22H1l25 22z'/%3E%3C/svg%3E");
        }

        & > [aria-sort=none] {
            background-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='101' height='101' preserveAspectRatio='none'%3E%3Cpath opacity='.3' d='M51 1l25 23 24 22H1l25-22zm0 100l25-23 24-22H1l25 22z'/%3E%3C/svg%3E");
        }
    }
</style>