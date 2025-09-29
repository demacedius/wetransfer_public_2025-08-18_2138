<script>
export default {
    
}
</script>

<template>
    <footer class="footer">
    <div class="container-fluid">
        <div class="row">
                        <div class="col-sm-12 d-flex justify-content-between">
                <router-link to="/notice-confidentialite">Notice de confidentialité</router-link>
                <span>{{ new Date().getFullYear()}} © Groupe EMC</span>
            </div>
        </div>
    </div>
</footer>
</template>