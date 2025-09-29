<template>
    <div class="photo-capture">
        <!-- Boutons d'action sur la même ligne -->
        <div v-if="!showCamera" class="action-buttons mb-3">
            <div class="row">
                <div class="col-6">
                    <b-button
                        variant="primary"
                        @click="startCamera"
                        class="w-100"
                        :disabled="processing"
                    >
                        <i class="mdi mdi-camera me-2"></i>
                        {{ currentPhoto ? 'Changer la photo' : 'Prendre une photo' }}
                    </b-button>
                </div>
                <div class="col-6">
                    <input
                        ref="fileInput"
                        type="file"
                        accept="image/*"
                        @change="handleFileUpload"
                        style="display: none;"
                    />
                    <b-button variant="outline-secondary" @click="$refs.fileInput.click()" class="w-100">
                        <i class="mdi mdi-file-upload me-2"></i>
                        Ou choisir un fichier
                    </b-button>
                </div>
            </div>
        </div>

        <!-- Affichage photo actuelle si elle existe -->
        <div v-if="currentPhoto && !showCamera" class="current-photo mb-3">
            <img :src="currentPhoto" alt="Photo actuelle" class="img-thumbnail photo-preview" />
            <br>
            <small class="text-muted">Photo actuelle</small>
        </div>

        <!-- Interface caméra -->
        <div v-if="showCamera" class="camera-container">
            <video ref="video" autoplay playsinline class="camera-video"></video>
            <canvas ref="canvas" style="display: none;"></canvas>

            <div class="camera-controls mt-3">
                <b-button variant="success" @click="capturePhoto" class="me-2">
                    <i class="mdi mdi-camera-outline me-1"></i>
                    Capturer
                </b-button>
                <b-button variant="secondary" @click="stopCamera">
                    <i class="mdi mdi-close me-1"></i>
                    Annuler
                </b-button>
            </div>
        </div>

        <!-- Preview de la nouvelle photo -->
        <div v-if="capturedPhoto" class="captured-photo mt-3">
            <img :src="capturedPhoto" alt="Photo capturée" class="img-thumbnail photo-preview" />
            <div class="mt-2">
                <b-button variant="success" @click="confirmPhoto" class="me-2" :disabled="processing">
                    <b-spinner v-if="processing" small class="me-1"></b-spinner>
                    <i v-else class="mdi mdi-check me-1"></i>
                    Confirmer
                </b-button>
                <b-button variant="outline-secondary" @click="retakePhoto">
                    <i class="mdi mdi-refresh me-1"></i>
                    Reprendre
                </b-button>
            </div>
        </div>
    </div>
</template>

<script>
import api from '../api/api';
import Utilities from '../services/utilities';

export default {
    name: 'PhotoCapture',
    props: {
        currentPhoto: {
            type: String,
            default: null
        },
        userId: {
            type: [String, Number],
            required: true
        }
    },
    data() {
        return {
            showCamera: false,
            capturedPhoto: null,
            processing: false,
            stream: null
        }
    },
    methods: {
        async startCamera() {
            try {
                // Vérifier si on est sur mobile/si la caméra est disponible
                if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                    Utilities.alertmsg('La caméra n\'est pas disponible sur cet appareil');
                    return;
                }

                this.showCamera = true;

                // Demander accès à la caméra (préférer la caméra arrière sur mobile)
                const constraints = {
                    video: {
                        width: { ideal: 1280 },
                        height: { ideal: 720 },
                        facingMode: { ideal: 'user' } // 'environment' pour caméra arrière
                    }
                };

                this.stream = await navigator.mediaDevices.getUserMedia(constraints);
                this.$refs.video.srcObject = this.stream;
            } catch (error) {
                console.error('Erreur caméra:', error);
                Utilities.alertmsg('Impossible d\'accéder à la caméra');
                this.stopCamera();
            }
        },

        capturePhoto() {
            const video = this.$refs.video;
            const canvas = this.$refs.canvas;
            const context = canvas.getContext('2d');

            // Définir la taille du canvas
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            // Dessiner l'image de la vidéo sur le canvas
            context.drawImage(video, 0, 0);

            // Convertir en blob/base64
            this.capturedPhoto = canvas.toDataURL('image/jpeg', 0.8);

            this.stopCamera();
        },

        stopCamera() {
            if (this.stream) {
                this.stream.getTracks().forEach(track => track.stop());
                this.stream = null;
            }
            this.showCamera = false;
        },

        handleFileUpload(event) {
            const file = event.target.files[0];
            if (!file) return;

            if (!file.type.startsWith('image/')) {
                Utilities.alertmsg('Veuillez sélectionner une image valide');
                return;
            }

            // Lire le fichier
            const reader = new FileReader();
            reader.onload = (e) => {
                this.capturedPhoto = e.target.result;
            };
            reader.readAsDataURL(file);
        },

        async confirmPhoto() {
            if (!this.capturedPhoto) return;

            this.processing = true;

            try {
                // Convertir base64 en blob
                const response = await fetch(this.capturedPhoto);
                const blob = await response.blob();

                // Créer un FormData
                const formData = new FormData();
                formData.append('imageFile', blob, 'profile.jpg');

                // Envoyer à l'API
                const apiResponse = await api.patch(`/users/${this.userId}`, formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });

                if (apiResponse.status === 200) {
                    Utilities.successmsg('Photo mise à jour avec succès !');
                    this.$emit('photo-updated', apiResponse.data.profilePicture);
                    this.capturedPhoto = null;
                } else {
                    Utilities.errormsg('Erreur lors de la sauvegarde');
                }
            } catch (error) {
                console.error('Erreur upload:', error);
                Utilities.errormsg('Erreur lors de l\'envoi de la photo');
            } finally {
                this.processing = false;
            }
        },

        retakePhoto() {
            this.capturedPhoto = null;
        }
    },

    beforeDestroy() {
        this.stopCamera();
    }
}
</script>

<style scoped>
.camera-video {
    width: 100%;
    max-width: 400px;
    height: auto;
    border-radius: 8px;
}

.photo-preview {
    max-width: 200px;
    max-height: 200px;
    object-fit: cover;
}

.camera-container {
    text-align: center;
}

.camera-controls {
    display: flex;
    justify-content: center;
    gap: 10px;
}

.current-photo {
    text-align: center;
}

.captured-photo {
    text-align: center;
}

/* Responsive pour mobile */
@media (max-width: 576px) {
    .camera-video {
        max-width: 100%;
    }

    .camera-controls {
        flex-direction: column;
        align-items: center;
    }

    .camera-controls .btn {
        margin-bottom: 10px;
        width: 200px;
    }

    /* Garder les boutons sur la même ligne même sur mobile */
    .action-buttons .row {
        margin: 0;
    }

    .action-buttons .col-6 {
        padding-left: 5px;
        padding-right: 5px;
    }
}
</style>