<template>
  <Layout :show-admin="showAdmin" :show-super-admin="showSuperAdmin" :show-super-sales="showSuperSales">
    <PageHeader :title="title" :items="items" />
    <div class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-body">
            <div class="row align-items-center mb-3">
              <div class="col-sm-12 col-lg-6">
                <div style="display: flex; align-items: center;">
                  <label class="mb-0" style="margin-right: 20px; white-space: nowrap;">Recherche</label>
                  <b-form-input
                    v-model="filter"
                    type="search"
                    placeholder="Rechercher..."
                    class="form-control"
                    style="max-width: 250px;"
                  ></b-form-input>
                </div>
              </div>
              <div class="col-sm-12 col-lg-6 mt-sm-3 mt-lg-0">
                <div class="text-right">
                  <b-button variant="primary" v-b-modal.modal-add class="float-right">
                    Ajouter une prestation
                    <i class="uil uil-plus ms-2"></i>
                  </b-button>
                </div>
              </div>
            </div>
            <div class="table-responsive mb-4 mt-4">
              <b-table
                :items="tableData"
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
                <template v-slot:cell(type)="data">
                  <div class="badge rounded-pill font-size-12 service-type-badge" :class="{ 'bg-primary text-white' : data.item.type == 'main', 'bg-light text-dark': data.item.type == 'secondary' }">
                  {{ (data.item.type == 'main') ? 'Principale' : 'Annexe' }}
                  </div>
                </template>
                <template v-slot:cell(price)="data">
                  {{ data.item.price | price }}
                </template>
                <template v-slot:cell(vat)="data">
                  {{ data.item.vat | vat }}%
                </template>
                <template v-slot:cell(category)="data">
                  {{ data.item.category ? data.item.category.name : 'N/A' }}
                </template>
              </b-table>
              <div class="text-center" v-if="loading">
                  <b-spinner class="align-middle" variant="primary"></b-spinner>
              </div>
            </div>
            <div class="row">
              <div class="col-sm-12 col-md-6">
                <div id="tickets-table_length" class="dataTables_length">
                  <label class="d-inline-flex align-items-center">
                    <span class="pe-2">Afficher</span>
                    <b-form-select v-model="perPage" size="sm" :options="pageOptions"></b-form-select>
                    <span class="ps-2">entrées</span>
                  </label>
                </div>
              </div>
              <div class="col-sm-12 col-md-6">
                <div
                  class="dataTables_paginate paging_simple_numbers float-end"
                >
                  <ul class="pagination pagination-rounded mb-0">
                    <b-pagination
                      v-model="currentPage"
                      :total-rows="rows"
                      :per-page="perPage"
                    ></b-pagination>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Layout>
</template>

<script>
  import Layout from "../layouts/main";
  import PageHeader from "@/components/page-header";
  import appConfig from "@/app.config";
  import api from '../../api/api';
  import Utilities from "../../services/utilities";

  export default {
    page: {
      title: "Prestations",
      meta: [
        {
          name: "description",
          content: appConfig.description,
        },
      ],
    },
    components: { Layout, PageHeader },
    data() {
      return {
        tableData: [],
        title: "Prestations",
        items: [
          {
            text: "Accueil",
            to: "/"
          },
          {
            text: "Prestations",
            active: true,
          },
        ],
        totalRows: 1,
        currentPage: 1,
        perPage: 10,
        pageOptions: [10, 25, 50, 100],
        filter: null,
        filterOn: [],
        sortBy: "code",
        sortDesc: false,
        loading: true,
        fields: [
          {
            key: "code",
            label: "Code Article",
            sortable: true,
          },
          {
            key: "title",
            label: "Titre",
            sortable: true,
          },
          {
            key: "type",
            label: "Type",
            sortable: true,
          },
          {
            key: "price",
            label: "Prix",
            sortable: true,
          },
          {
            key: "vat",
            label: "Taux de TVA",
            sortable: true,
          },
          {
            key: "category",
            label: "Catégorie",
            sortable: true,
          },
        ],
      };
    },
    props: ["showAdmin", "showSuperAdmin", "showSuperSales"],
    computed: {
      rows() {
        return this.tableData.length;
      },
    },
    mounted() {
      this.totalRows = this.items.length;
      this.loadServices();
    },
    filters: {
      price: function (value) {
        if (!value) return ''
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'EUR',
          }).format(value);
      },
      vat: function (value) {
        if (!value) return ''
        return value.toString().replace('.', ',');
      }
    },
    methods: {
      onFiltered(filteredItems) {
        this.totalRows = filteredItems.length;
        this.currentPage = 1;
      },
      loadServices() {
        api
          .get('/services')
          .then(
              (response) => {
                  if (response && response.status == 200) {
                    if (Array.isArray(response.data)) {
                      this.tableData = response.data;
                      this.loading = false;
                    }
                  }
              },
              () => {
                  Utilities.errormsg();
              }
          )
      },
    },
    middleware: "authentication",
  };
</script>

<style lang="scss" scoped>
    .service-type-badge {
        min-width: 85px;
        text-align: center;
        display: inline-block;
    }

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