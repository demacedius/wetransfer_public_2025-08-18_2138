<template>
    <b-modal id="modal-assign" title="Assigner le rendez-vous à un autre commercial" hide-footer size="lg" centered>
        <div class="card-body pt-0">
            <form>
                <div class="row">
                    <div class="col-lg-12">
                        <div class="mb-3">
                            <label for="assignUser">Commercial à assigner*</label>
                            <select class="form-select" v-model="chosenUser">
                                <option value="">Sélectionner un commercial</option>
                                <option :value="user.id" v-for="user in users" :key="user.id">{{ user.firstname }} {{ user.lastname }}</option>
                            </select>
                        </div>
                    </div>
                    <div class="col-lg-12">
                        <div class="mb-3">
                            <label for="newAppointmentDate">Nouvelle date de RDV*</label>
                            <input
                                type="datetime-local"
                                class="form-control"
                                v-model="newAppointmentDateInput"
                                id="newAppointmentDate"
                            >
                        </div>
                    </div>
                    <div class="col-lg-12">
                        <div class="mb-3">
                            <label for="assignComment">Commentaire (optionnel)</label>
                            <textarea
                                class="form-control"
                                v-model="assignComment"
                                rows="3"
                                placeholder="Raison de l'assignation, notes particulières..."
                            ></textarea>
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-lg-12">
                        <div class="text-end">
                            <button :disabled="processing" @click.prevent="onAssignAppointment()" class="btn btn-warning">
                                Assigner le rendez-vous
                                <i class="uil uil-user-check ms-2"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    </b-modal>
</template>

<script>
    import Swal from "sweetalert2";
    import api from "@/api/api";
    import Utilities from "@/services/utilities";

    export default {
        name: 'AssignProspect',
        data() {
            return {
                errors: [],
                processing: false,
                chosenUser: null,
                users: [],
                newAppointmentDateInput: null,
                assignComment: ''
            }
        },
        props: ['appointment', 'showProfilB'],
        watch: {
            appointment(el) {
                if (el) {
                    this.chosenUser = null;
                    this.newAppointmentDateInput = null;
                    this.assignComment = '';
                }
            }
        },
        mounted() {
            this.loadUsers();
        },
        methods: {
            assignmentValid() {
                this.errors = [];
    
                if (!this.chosenUser) {
                    this.errors.push('Vous devez sélectionner un commercial');
                }

                if (!this.newAppointmentDateInput) {
                    this.errors.push('La nouvelle date de RDV est obligatoire');
                }
    
                if (this.errors.length == 0) {
                    return true;
                } else {
                    Swal.fire("Erreur", this.errors[0], "error");
                    return false;
                }
            },
            loadUsers() {
                const endpoint = this.showProfilB ? '/additionnal-users' : '/users';
                api
                    .get(endpoint)
                    .then(
                        (response) => {
                            if (response && response.status == 200) {
                                this.users = response.data;
                            }
                        },
                        () => {
                            Utilities.errormsg();
                        }
                    )
            },
            onAssignAppointment() {
                if (this.processing === true) {
                    return;
                }
                
                this.processing = true;

                if (this.assignmentValid()) {
                    let data = {
                        user: '/api/users/' + this.chosenUser,
                        appointmentDate: new Date(this.newAppointmentDateInput).toISOString(),
                        status: 'A venir'
                    };

                    if (this.assignComment) {
                        data.comment = (this.appointment.comment ? this.appointment.comment + '\n' : '') + 
                                       `[${new Date().toLocaleString()}] Assigné à un autre commercial: ${this.assignComment}`;
                    }

                    api
                        .patch('/appointments/' + this.appointment.id, data, {
                            headers: {
                                'Content-Type': 'application/merge-patch+json'
                            }
                        })
                        .then(
                            (response) => {
                                if (response && response.status == 200) {
                                    Utilities.successmsg("Le rendez-vous a bien été assigné !");
                                    this.$emit('prospects-updated');
                                    this.processing = false;
                                    this.$bvModal.hide('modal-assign');
                                }
                            },
                            () => {
                                Utilities.errormsg();
                                this.processing = false;
                            }
                        )
                } else {
                    this.processing = false;
                }
            }
        }
    }
</script>