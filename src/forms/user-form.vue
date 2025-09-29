<template>
    <b-modal
        :id="'modal-' + type"
        :title="modalTitle"
        size="lg"
        hide-footer
        centered
        :no-close-on-backdrop="true"
        :no-close-on-esc="true"
    >
            <form class="user-form">
                <div class="row">
                    <div class="col-lg-6">
                        <div class="mb-3">
                            <label for="firstname">Prénom</label>
                            <input
                                v-model="user.firstname"
                                type="text"
                                class="form-control"
                                id="firstname"
                                placeholder="Entrer un prénom"
                                name="firstname"
                            />
                        </div>
                    </div>
                    <div class="col-lg-6">
                        <div class="mb-3">
                            <label for="lastname">Nom de famille</label>
                            <input
                                v-model="user.lastname"
                                type="text"
                                class="form-control"
                                id="lastname"
                                placeholder="Entrer un nom"
                                name="lastname"
                            />
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-lg-6">
                        <div class="mb-3">
                            <label for="email">Email</label>
                            <input
                                v-model="user.email"
                                type="email"
                                class="form-control"
                                id="email"
                                placeholder="Entrer un email"
                            />
                        </div>
                    </div>
                    <div class="col-lg-6">
                        <div class="mb-3">
                            <label for="unit">Rôle</label>
                            <select
                                v-model="roleSelected"
                                class="form-control"
                                id="unit"
                            >
                                <option v-for="role in rolesList" :value="role.key" :key="role.key">{{ role.label }}</option>
                            </select>
                        </div>
                    </div>
                </div>

                <!-- Sélection de l'agence pour un manager (Profil B) -->
                <div class="row" v-if="roleSelected === 'ROLE_PROFIL_B'">
                    <div class="col-lg-6">
                        <div class="mb-3">
                            <label for="company">Agence</label>
                            <select
                                v-model="companySelected"
                                class="form-control"
                                id="company"
                            >
                                <option value="">Sélectionner une agence</option>
                                <option v-for="company in companies" :value="company.id" :key="company.id">
                                    {{ company.name }}
                                </option>
                            </select>
                        </div>
                    </div>
                </div>

                <!-- Sélection du manager pour un commercial -->
                <div class="row" v-if="roleSelected === 'ROLE_SALES' && (showSuperAdmin || showProfilB || showAdmin)">
                    <div class="col-lg-6">
                        <div class="mb-3">
                            <label for="manager">Manager (Profil B)</label>
                            <select
                                v-model="managerSelected"
                                class="form-control"
                                id="manager"
                            >
                                <option value="">Sélectionner un manager</option>
                                <option v-for="manager in profilBUsers" :value="manager.id" :key="manager.id">
                                    {{ manager.firstname }} {{ manager.lastname }}
                                </option>
                            </select>
                        </div>
                    </div>
                    <div class="col-lg-6" v-if="selectedManagerAgency">
                        <div class="mb-3">
                            <label>Agence associée</label>
                            <input type="text" class="form-control" :value="selectedManagerAgency" disabled>
                        </div>
                    </div>
                </div>

                <div class="row mt-3">
                    <div class="col-6 col-md-3">
                        <div class="custom-control custom-checkbox">
                            <div class="form-check">
                                <input
                                    v-model="user.enabled"
                                    type="checkbox"
                                    class="form-check-input"
                                    id="enabled"
                                >
                                <label class="form-check-label" for="enabled">Accès autorisé</label>
                            </div>
                        </div>
                    </div>
                    <div class="col-6 col-md-3">
                        <div class="custom-control custom-checkbox">
                            <div class="form-check">
                                <input
                                    v-model="user.binomialAllowed"
                                    type="checkbox"
                                    class="form-check-input"
                                    id="binomialAllowed"
                                >
                                <label class="form-check-label" for="binomialAllowed">Sur le terrain</label>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Section Photo de profil -->
                <div class="row" v-if="type == 'update' && user.id">
                    <div class="col-lg-12">
                        <div class="mb-3">
                            <label class="form-label">Photo de profil</label>
                            <PhotoCapture
                                :currentPhoto="user.profilePicture"
                                :userId="user.id"
                                @photo-updated="onPhotoUpdated"
                            />
                        </div>
                    </div>
                </div>

            </form>

            <!-- Footer avec boutons stylés comme dans la modal de vente -->
            <div class="modal-footer-custom">
                <div class="footer-actions">
                    <button
                        type="button"
                        class="btn btn-secondary mr-4"
                        @click="$bvModal.hide('modal-' + type)"
                    >
                        <i class="uil uil-times me-2"></i>
                        Annuler
                    </button>
                    <button
                        @click.prevent="createUser()"
                        class="btn btn-primary"
                        v-if="type == 'add'"
                        :disabled="processing || false"
                    >
                        <i class="uil uil-plus me-2"></i>
                        Ajouter l'utilisateur
                    </button>
                    <button
                        @click.prevent="updateUser()"
                        class="btn btn-primary"
                        v-else-if="type == 'update'"
                        :disabled="processing || false"
                    >
                        <i class="uil uil-pen me-2"></i>
                        Modifier l'utilisateur
                    </button>
                </div>
            </div>
    </b-modal>
</template>

<script>
    import Swal from "sweetalert2";
    import api from '../api/api';
    import User from '../models/user';
    import Utilities from "../services/utilities";
    import PhotoCapture from '../components/PhotoCapture.vue';
    import UserService from "../services/user.service";

    export default {
        name: 'UserForm',
        components: {
            PhotoCapture
        },
        data() {
            return {
                UserService,
                submitted: false,
                processing: false,
                errors: [],
                user: new User('', '', [], '', true, false),
                modalTitle: '',
                roleSelected: '',
                rolesList: [],
                managerSelected: null,
                profilBUsers: [],
                companies: [],
                companySelected: null,
                selectedManagerAgency: '',
                selectedManagerCompanyId: null
            }
        },
        props: ['type', 'selectedUser', 'showSuperAdmin', 'showProfilB', 'showAdmin'],
        mounted() {
            // Initialisation explicite pour éviter les erreurs de reactivity
            this.processing = false;

            if (!this.showSuperAdmin) {
                this.rolesList = UserService.smallRolesList;
            } else {
                this.rolesList = UserService.rolesList;
            }

            this.loadCompanies();

            // Charger les utilisateurs Profile B si on peut les sélectionner
            if (this.showSuperAdmin || this.showProfilB || this.showAdmin) {
                this.loadProfilBUsers();
            }

            if (this.type == 'update') {
                this.user = {...this.selectedUser};
                if (this.user.roles) {
                    this.roleSelected = UserService.getRoleKey(this.user.roles);
                }
                // Définir le manager sélectionné si existe
                if (this.user.manager) {
                    this.managerSelected = this.user.manager.id || this.user.manager;
                }
                if (this.user.company) {
                    this.companySelected = this.extractCompanyId(this.user.company);
                }
                this.modalTitle = 'Modifier un utilisateur';
            } else {
                this.modalTitle = 'Ajouter un utilisateur';
            }
        },
        watch: {
            selectedUser(data) {
                if (!data) {
                    return;
                }
                this.user = { ...data };
                if (data.roles) {
                    this.roleSelected = UserService.getRoleKey(data.roles);
                }
                this.companySelected = this.extractCompanyId(data.company);
                this.managerSelected = this.extractUserId(data.manager);
                if (this.managerSelected) {
                    this.updateManagerCompany(this.managerSelected);
                } else {
                    this.selectedManagerAgency = '';
                    this.selectedManagerCompanyId = null;
                }
            },
            managerSelected(newVal) {
                this.updateManagerCompany(newVal);
            },
            companySelected(newVal) {
                if (this.roleSelected === 'ROLE_PROFIL_B') {
                    this.user.company = newVal ? `/api/companies/${newVal}` : null;
                }
            },
            roleSelected(newValue) {
                if (newValue !== 'ROLE_PROFIL_B') {
                    this.companySelected = null;
                    this.user.company = null;
                }
                if (newValue !== 'ROLE_SALES') {
                    this.managerSelected = null;
                    this.user.manager = null;
                    this.selectedManagerAgency = '';
                    this.selectedManagerCompanyId = null;
                }
            }
        },
        methods: {
            userValid() {
                this.errors = [];
    
                if (!this.user.firstname) {
                    this.errors.push('Le prénom est obligatoire');
                }
                if (!this.user.lastname) {
                    this.errors.push('Le nom est obligatoire');
                }
    
                if (!this.user.email) {
                    this.errors.push('L\'email est obligatoire');
                }

                if (this.roleSelected === 'ROLE_PROFIL_B' && !this.companySelected) {
                    this.errors.push('Veuillez sélectionner une agence pour ce manager.');
                }

                if (this.roleSelected === 'ROLE_SALES' && !this.managerSelected) {
                    this.errors.push('Veuillez sélectionner un manager pour ce commercial.');
                }

                if (this.errors.length == 0) {
                    return true;
                } else {
                    Swal.fire("Erreur", this.errors[0], "error");
                    return false;
                }
            },
            createUser: function () {
                this.user.roles = [this.roleSelected];
                this.user.manager = null;
                this.user.company = null;

                if (this.roleSelected === 'ROLE_PROFIL_B' && this.companySelected) {
                    this.user.company = `/api/companies/${this.companySelected}`;
                }

                if (this.roleSelected === 'ROLE_SALES' && this.managerSelected) {
                    this.user.manager = `/api/users/${this.managerSelected}`;
                    const manager = this.profilBUsers.find(u => String(u.id) === String(this.managerSelected));
                    const managerCompanyId = manager ? (manager.companyId || this.extractCompanyId(manager.company)) : null;
                    if (managerCompanyId) {
                        this.user.company = `/api/companies/${managerCompanyId}`;
                    }
                }

                if (this.userValid()) {
                    this.processing = true;
                    api
                        .post('/users', this.user)
                        .then(
                            (response) => {
                                if (response && response.status == 201) {
                                    Utilities.successmsg("L'utilisateur a bien été ajouté !");
                                    this.user = new User('', '', [], '', true),
                                    this.managerSelected = null;
                                    this.companySelected = null;
                                    this.selectedManagerAgency = '';
                                    this.selectedManagerCompanyId = null;
                                    this.$emit('users-updated', {type: this.type});
                                    this.processing = false;
                                }
                            },
                            (err) => {
                                if (err.response.status == 422) {
                                    let message = err.response.data.detail.split(': ');
                                    Utilities.alertmsg((message.length > 1) ? message[1] : 'Une erreur s\'est produite');
                                } else {
                                    Utilities.errormsg();
                                }
                                this.processing = false;
                            }
                        )
                }
            },
            updateUser: function () {
                this.user.roles = [this.roleSelected];
                this.user.manager = null;
                this.user.company = null;

                if (this.roleSelected === 'ROLE_PROFIL_B' && this.companySelected) {
                    this.user.company = `/api/companies/${this.companySelected}`;
                }

                if (this.roleSelected === 'ROLE_SALES' && this.managerSelected) {
                    this.user.manager = `/api/users/${this.managerSelected}`;
                    const manager = this.profilBUsers.find(u => String(u.id) === String(this.managerSelected));
                    const managerCompanyId = manager ? (manager.companyId || this.extractCompanyId(manager.company)) : null;
                    if (managerCompanyId) {
                        this.user.company = `/api/companies/${managerCompanyId}`;
                    }
                }

                if (this.userValid()) {
                    this.processing = true;
                    let userToSend = {...this.user};
                    delete userToSend.id;

                    api
                        .patch('/users/' + this.user.id, userToSend, {
                            headers: {
                                'Content-Type': 'application/merge-patch+json'
                            }
                        })
                        .then(
                            (response) => {
                                if (response && response.status == 200) {
                                    Utilities.successmsg("L'utilisateur a bien été modifié !");
                                    this.user = new User('', '', [], '', true),
                                    this.managerSelected = null;
                                    this.$emit('users-updated', { type: this.type });
                                    this.processing = false;
                                }
                            },
                            (error) => {
                                if (error.response.status == 403 && error.response.data.detail == 'Access Denied.') {
                                    Utilities.alertmsg("Vous n'avez pas les droits pour effectuer cette opération !");
                                } else {
                                    Utilities.errormsg();
                                }
                                this.processing = false;
                            }
                        )
                }
            },
            loadProfilBUsers() {
                const endpoint = this.showProfilB ? '/additionnal-users' : '/users';

                api
                    .get(endpoint)
                    .then(
                        (response) => {
                            if (response && response.status == 200) {
                                this.profilBUsers = response.data
                                    .filter(user => user.roles && user.roles.includes('ROLE_PROFIL_B'))
                                    .map(user => ({
                                        ...user,
                                        companyId: this.extractCompanyId(user.company),
                                        companyName: user.company && user.company.name ? user.company.name : (user.companyName || '')
                                    }));
                            }
                        },
                        () => {
                            Utilities.errormsg();
                        }
                    );
            },
            loadCompanies() {
                api
                    .get('/companies')
                    .then(
                        (response) => {
                            if (response && response.status === 200) {
                                this.companies = response.data;
                            }
                        },
                        () => {
                            Utilities.errormsg();
                        }
                    );
            },
            extractCompanyId(company) {
                if (!company) {
                    return null;
                }
                if (typeof company === 'number') {
                    return company;
                }
                if (typeof company === 'string') {
                    return company.split('/').pop();
                }
                if (company['@id']) {
                    return company['@id'].split('/').pop();
                }
                if (company.id) {
                    return company.id;
                }
                return null;
            },
            extractUserId(user) {
                if (!user) {
                    return null;
                }
                if (typeof user === 'number') {
                    return user;
                }
                if (typeof user === 'string') {
                    return user.split('/').pop();
                }
                if (user['@id']) {
                    return user['@id'].split('/').pop();
                }
                if (user.id) {
                    return user.id;
                }
                return null;
            },
            updateManagerCompany(managerId) {
                if (!managerId) {
                    this.user.manager = null;
                    this.selectedManagerAgency = '';
                    this.selectedManagerCompanyId = null;
                    if (this.roleSelected === 'ROLE_SALES') {
                        this.user.company = null;
                    }
                    return;
                }

                this.user.manager = `/api/users/${managerId}`;
                const manager = this.profilBUsers.find(u => String(u.id) === String(managerId));
                if (manager) {
                    const companyId = manager.companyId || this.extractCompanyId(manager.company);
                    this.selectedManagerCompanyId = companyId;
                    this.selectedManagerAgency = manager.companyName || '';
                    if (companyId && this.roleSelected === 'ROLE_SALES') {
                        this.companySelected = companyId;
                        this.user.company = `/api/companies/${companyId}`;
                    }
                }
            },
            onPhotoUpdated(newProfilePicture) {
                // Mettre à jour la photo dans le modèle local
                this.user.profilePicture = newProfilePicture;
                // Émettre un événement pour informer le parent de la mise à jour
                this.$emit('users-updated', {type: 'photo-updated', userId: this.user.id});
            }
        }
    }
</script>

<style lang="scss">
// Style harmonisé avec la modal de création de vente - utilisation de ::v-deep pour override Bootstrap
::v-deep .modal-body {
    padding: 0;
}

.user-form {
    padding: 2rem 1.5rem 1rem 1.5rem;
    min-height: 300px;
}

.modal-footer-custom {
    border-top: 1px solid #e9ecef;
    padding: 1.5rem;
    background-color: #f8f9fa;
    margin: 0 -15px -15px -15px;
    border-radius: 0 0 0.375rem 0.375rem;
}

.footer-actions {
    display: flex;
    justify-content: flex-end;
    align-items: center;
}

// Style des boutons identique à la modal de vente
::v-deep .btn {
    padding: 0.5rem 1.5rem;
    font-weight: 500;
    border-radius: 0.375rem;

    &.btn-primary {
        background-color: #4A6CF7 !important;
        border-color: #4A6CF7 !important;

        &:hover:not(:disabled) {
            background-color: #3956e8 !important;
            border-color: #3956e8 !important;
        }

        &:disabled {
            opacity: 0.65;
            cursor: not-allowed;
        }
    }

    &.btn-secondary {
        background-color: #6C757D !important;
        border-color: #6C757D !important;

        &:hover {
            background-color: #5a6169 !important;
            border-color: #545b62 !important;
        }
    }
}

// Style pour les labels et champs de formulaire
::v-deep .form-label,
::v-deep label {
    font-weight: 500;
    color: #495057;
    margin-bottom: 0.5rem;
}

::v-deep .form-control {
    border: 1px solid #d1d3e2;
    border-radius: 0.375rem;
    padding: 0.75rem;
    font-size: 0.875rem;

    &:focus {
        border-color: #4A6CF7;
        box-shadow: 0 0 0 0.2rem rgba(74, 108, 247, 0.25);
    }
}

// Style spécifique pour les selects
::v-deep select.form-control {
    background-color: #fff;
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23343a40' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M2 5l6 6 6-6'/%3e%3c/svg%3e");
    background-repeat: no-repeat;
    background-position: right 0.75rem center;
    background-size: 16px 12px;
    padding-right: 2.25rem;
    appearance: none;
}

// Style pour les sections
::v-deep .row {
    margin-bottom: 1rem;
}

::v-deep .mb-3 {
    margin-bottom: 1.5rem !important;
}

// Style pour les checkboxes
::v-deep .form-check-input:checked {
    background-color: #4A6CF7;
    border-color: #4A6CF7;
}

// Style pour PhotoCapture
::v-deep .photo-capture {
    border: 1px dashed #d1d3e2;
    border-radius: 0.375rem;
    padding: 1rem;
    text-align: center;
    background-color: #f8f9fa;
}

// Responsive
@media all and (max-width: 800px) {
    .user-form {
        padding: 1rem;
    }

    .modal-footer-custom {
        padding: 1rem;
        margin: 0 -15px -15px -15px;
    }

    .footer-actions {
        flex-direction: column;
        gap: 0.5rem;

        .btn {
            width: 100%;
        }
    }
}
</style>
