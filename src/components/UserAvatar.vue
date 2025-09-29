<template>
    <div>
        <!-- Avatar identique au design existant -->
        <div class="avatar-xs d-inline-block me-2" @click="onClick">
            <img
                v-if="user.profilePicture && !imageError"
                :src="user.profilePicture"
                :alt="`Photo de ${user.firstname} ${user.lastname}`"
                class="avatar-xs rounded-circle"
                style="width: 32px; height: 32px; object-fit: cover;"
                @error="onImageError"
            >
            <span
                v-else
                class="avatar-title rounded-circle bg-primary text-white"
                style="width: 32px; height: 32px; line-height: 32px; font-size: 14px;"
            >
                {{ initials }}
            </span>
        </div>

        {{ user.firstname }} {{ user.lastname }}
    </div>
</template>

<script>
export default {
    name: 'UserAvatar',
    props: {
        user: {
            type: Object,
            required: true
        },
        clickable: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            imageError: false
        }
    },
    computed: {
        initials() {
            if (!this.user.firstname || !this.user.lastname) return '?';
            return (this.user.firstname.charAt(0) + this.user.lastname.charAt(0)).toUpperCase();
        }
    },
    methods: {
        onClick() {
            if (this.clickable) {
                this.$emit('click', this.user);
            }
        },
        onImageError() {
            this.imageError = true;
        }
    }
}
</script>

<style scoped>
/* Style minimal pour garder la compatibilité avec le design existant */
</style>