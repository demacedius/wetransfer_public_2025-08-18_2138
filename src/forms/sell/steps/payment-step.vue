<template>
    <div class="payment-form-wrapper">
        <div class="form-field">
            <label class="field-label">Mode de paiement*</label>
            <select class="field-input" v-model="sell.paymentMethod">
                <option value="Comptant">Comptant</option>
                <option value="Financement">Financement</option>
            </select>
        </div>

        <div class="form-field" v-if="sell.paymentMethod == 'Financement'">
            <label class="field-label">Organisme</label>
            <input
                v-model="sell.organism"
                type="text"
                name="organism"
                class="field-input"
                placeholder=""
            />
        </div>

        <div class="form-field">
            <label class="field-label">Options</label>
            <div class="options-wrapper">
                <div class="checkbox-group">
                    <input v-model="sell.tenyear" type="checkbox" class="checkbox-input" id="tenyear">
                    <label class="checkbox-label" for="tenyear">Garantie décennale</label>
                </div>
                <div class="checkbox-group">
                    <input v-model="sell.twoyear" type="checkbox" class="checkbox-input" id="twoyear">
                    <label class="checkbox-label" for="twoyear">Responsabilité civile 2 ans</label>
                </div>
            </div>
        </div>

        <div class="form-field" v-if="sell.paymentMethod !== 'Financement'">
            <label class="field-label">Suivi annuel*</label>
            <select class="field-input" v-model="sell.followup">
                <option value=""></option>
                <option value="200">200,00€</option>
                <option value="250">250,00€</option>
                <option value="300">300,00€</option>
                <option value="Offert">Offert</option>
                <option value="NON">NON</option>
            </select>
        </div>

        <div class="form-field" v-if="sell.paymentMethod !== 'Financement'">
            <label class="field-label">Frais de dossier*</label>
            <select class="field-input" v-model="sell.fees">
                <option value=""></option>
                <option value="100">100,00€</option>
                <option value="150">150,00€</option>
                <option value="Offert">Offert</option>
                <option value="NON">NON</option>
                <option value="Aucun">Aucun</option>
            </select>
        </div>
    </div>
</template>

<script>
    export default {
        props: ['sell'],
        watch: {
            'sell.paymentMethod': function(newVal) {
                // Quand on passe à "Financement", on met des valeurs par défaut pour followup et fees
                if (newVal === 'Financement') {
                    this.sell.followup = 'NON';
                    this.sell.fees = 'NON';
                }
            }
        }
    }
</script>

<style lang="scss" scoped>
    // EMX Groupe Payment Form - Reference Screenshot Layout (2 columns)
    .payment-form-wrapper {
        padding: 1rem 2rem;
        max-width: 800px;
        margin: 0 auto;
    }
    
    .form-field {
        display: flex;
        align-items: center;
        margin-bottom: 1.75rem;
        gap: 2rem;
        min-height: 50px;
        
        &:last-child {
            margin-bottom: 0;
        }
        
        &:first-child {
            margin-top: 1rem;
        }
    }
    
    .field-label {
        flex: 0 0 200px;
        font-weight: 500;
        color: #495057;
        font-size: 1rem;
        text-align: left;
        margin: 0;
        padding-top: 0.75rem; // Align with input padding
    }
    
    .field-input {
        flex: 1;
        padding: 0.75rem 1rem;
        font-size: 1rem;
        border: 1px solid #ced4da;
        border-radius: 0.375rem;
        background-color: white;
        transition: all 0.2s ease;
        
        &:focus {
            outline: none;
            border-color: #4A6CF7;
            box-shadow: 0 0 0 0.2rem rgba(74, 108, 247, 0.1);
        }
        
        &::placeholder {
            color: #6c757d;
        }
    }
    
    .options-wrapper {
        flex: 1;
        display: flex;
        gap: 3rem;
        align-items: center;
        
        .checkbox-group {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            
            .checkbox-input {
                width: 18px;
                height: 18px;
                margin: 0;
                accent-color: #4A6CF7;
            }
            
            .checkbox-label {
                margin: 0;
                font-size: 1rem;
                color: #495057;
                cursor: pointer;
                white-space: nowrap;
                font-weight: 400;
            }
        }
    }
    
    // Responsive adjustments
    @media (max-width: 768px) {
        .form-field {
            flex-direction: column;
            align-items: stretch;
            gap: 0.5rem;
        }
        
        .field-label {
            flex: none;
            padding-top: 0;
        }
        
        .options-wrapper {
            flex-direction: column;
            gap: 1rem;
        }
    }
</style>