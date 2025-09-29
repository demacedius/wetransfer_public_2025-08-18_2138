<template>
<Layout :show-admin="showAdmin" :show-super-admin="showSuperAdmin" :show-super-sales="showSuperSales">
    <PageHeader :title="title" :items="items" />
    <div class="row">
        <div class="col-12">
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
                            Créer un utilisateur
                            <i class="uil uil-plus ms-2"></i>
                        </b-button>
                        <UserForm :type="'add'" @users-updated="onUsersUpdated" :show-super-admin="showSuperAdmin" />
                    </div>
                </div>
            </div>
            <div class="table-responsive mb-0">
                <b-table 
                    table-class="table table-centered datatable table-card-list"
                    thead-tr-class="bg-transparent"
                    :items="users"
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
                    <template v-slot:cell(lastname)="data">
                        <UserAvatar
                            :user="data.item"
                            :clickable="true"
                            @click="onAvatarClick"
                        />
                    </template>
                    <template v-slot:cell(roles)="data">
                        {{ UserService.getRole(data.item.roles) }}
                    </template>
                    <template v-slot:cell(enabled)="data">
                        <div class="custom-control custom-checkbox">
                            <div class="form-check">
                                <input @click.prevent v-model="data.item.enabled" type="checkbox" class="form-check-input" readonly content="Accès autorisé" v-tippy>
                            </div>
                        </div>
                    </template>
                    <template v-slot:cell(action)="data">
                        <ul class="list-inline mb-0">
                            <li class="list-inline-item">
                                <button v-b-modal.modal-update class="btn px-2 text-primary" content="Modifier" v-tippy @click="onUpdateUser(data.item)" v-if="showSuperAdmin || UserService.getRole(data.item.roles) != 'A+'">
                                    <i class="uil uil-pen font-size-18"></i>
                                </button>
                            </li>
                        </ul>
                    </template>
                </b-table>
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
    <UserForm :type="'update'" @users-updated="onUsersUpdated" :selected-user="selectedUser" :show-super-admin="showSuperAdmin" />
    <input type="file" ref="fileInput" @change="onFileSelected" style="display: none;">
</Layout>
</template>

<script>
    import Layout from "../layouts/main";
    import PageHeader from "@/components/page-header";
    import UserForm from "@/forms/user-form";
    import UserAvatar from "@/components/UserAvatar";
    import appConfig from "@/app.config";
    import api from '../../api/api';
    import Utilities from "../../services/utilities";
    import UserService from "../../services/user.service";

    /**
     * User component
     */
    export default {
        components: { Layout, PageHeader, UserForm, UserAvatar },
        page: {
            title: "Utilisateurs",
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
                UserService,
                title: "Utilisateurs",
                items: [{
                        text: "Accueil",
                        to: "/"
                    },
                    {
                        text: "Utilisateurs",
                        active: true,
                    },
                ],
                users: [],
                totalRows: 1,
                currentPage: 1,
                perPage: 25,
                pageOptions: [10, 25, 50, 100],
                filter: null,
                filterOn: [],
                sortBy: "lastname",
                sortDesc: false,
                loading: true,
                fields: [
                    {
                        key: "lastname",
                        label: "Nom",
                        sortable: true,
                    },
                    {
                        key: "roles",
                        label: "Rôles"
                    },
                    {
                        key: "enabled",
                        label: "Accès",
                        sortable: true,
                    },
                    "action",
                ],
                selectedUser: {},
                selectedUserForUpload: null,
            };
        },
        computed: {
            rows() {
                return this.users.length;
            },
        },
        created() {
            if (!this.$props.showAdmin) {
                this.$router.push('/');
            }
            this.totalRows = this.items.length;
            this.loadUsers();
        },
        methods: {
            onFiltered(filteredItems) {
                this.totalRows = filteredItems.length;
                this.currentPage = 1;
            },
            closeModal(type) {
                this.$bvModal.hide('modal-' + type);
            },
            onUsersUpdated(payload) {
                this.closeModal(payload.type);
                this.loadUsers();
            },
            onUpdateUser(user) {
                this.selectedUser = user;
            },
            loadUsers() {
                const endpoint = this.showProfilB ? '/additionnal-users' : '/users';
                api
                    .get(endpoint)
                    .then(
                        (response) => {
                            if (response && response.status == 200) {
                                // Trier les utilisateurs : actifs en premier, puis par ordre alphabétique
                                this.users = Object.values(response.data).sort((a, b) => {
                                    // Priorité aux utilisateurs activés
                                    if (a.enabled && !b.enabled) return -1;
                                    if (!a.enabled && b.enabled) return 1;
                                    // Si même statut, tri alphabétique par nom
                                    return (a.lastname + a.firstname).localeCompare(b.lastname + b.firstname);
                                });
                                this.loading = false;
                            }
                        },
                        () => {
                            Utilities.errormsg();
                        }
                    )
            },
            onAvatarClick(user) {
                const currentUserRoles = this.$store.state.auth.user.data.roles;
                const isAdmin = currentUserRoles.includes('ROLE_ADMIN') || currentUserRoles.includes('ROLE_SUPER_ADMIN');

                if (isAdmin) {
                    this.selectedUserForUpload = user;
                    this.$refs.fileInput.click();
                } else {
                    Utilities.errormsg('Vous n\'avez pas la permission de modifier la photo de profil.');
                }
            },
            onFileSelected(event) {
                const file = event.target.files[0];
                if (!file) {
                    return;
                }

                if (!this.selectedUserForUpload) {
                    Utilities.errormsg('Aucun utilisateur sélectionné pour l\'upload.');
                    return;
                }

                const formData = new FormData();
                formData.append('imageFile', file);

                api.post(`/users/${this.selectedUserForUpload.id}/profile_picture`, formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                })
                .then(response => {
                    if (response && response.status === 200) {
                        Utilities.successmsg('Photo de profil mise à jour avec succès.');
                        this.loadUsers();
                    } else {
                        Utilities.errormsg('Erreur lors de la mise à jour de la photo de profil.');
                    }
                })
                .catch(error => {
                    console.error('Upload error:', error);
                    Utilities.errormsg('Erreur lors de la mise à jour de la photo de profil.');
                })
                .finally(() => {
                    event.target.value = '';
                    this.selectedUserForUpload = null;
                });
            },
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