<template>
    <div class="row my-4">
        <div class="customer-selection-wrapper">
            <h4 class="card-title mt-2 text-center">Que voulez-vous faire ?</h4>
            <div class="cards-container mt-4">
                <div class="card-wrapper">
                    <label class="card-radio-label">
                        <input
                            v-model="customerChoice"
                            type="radio"
                            name="customer"
                            id="existing-customer"
                            class="card-radio-input"
                            value="existing-customer"
                        />

                        <span class="card-radio text-center" v-if="showAdmin || showSuperSales">
                            <i class="uil uil-user-check d-block h2 mb-3"></i>
                            Choisir un client
                        </span>
                        <span class="card-radio text-center" v-else>
                            <i class="uil uil-user-check d-block h2 mb-3"></i>
                            Choisir un prospect
                        </span>
                    </label>
                </div>

                <div class="card-wrapper">
                    <label class="card-radio-label">
                        <input
                            v-model="customerChoice"
                            type="radio"
                            name="customer"
                            id="new-customer"
                            class="card-radio-input"
                            value="new-customer"
                        />

                        <span class="card-radio text-center">
                            <i class="uil uil-user-plus d-block h2 mb-3"></i>
                            Ajouter un client
                        </span>
                    </label>
                </div>
            </div>
        </div>
        <div class="dropdown-section mt-5">
            <h4 class="card-title mt-2" v-if="(showAdmin || showSuperSales) && customerChoice == 'existing-customer'">Liste des clients :</h4>
            <h4 class="card-title mt-2" v-else-if="!(showAdmin || showSuperSales) && customerChoice == 'existing-customer'">Liste des prospects :</h4>
            <select 
                v-model="selectedCustomerId"
                @change="onSelectCustomer" 
                class="form-control full-width-select"
                v-if="customerChoice == 'existing-customer'"
            >
                <option value="">Choisir un client existant</option>
                <option 
                    v-for="customer in customers" 
                    :key="customer.id" 
                    :value="customer.id"
                >
                    {{ fullName(customer) }}
                </option>
            </select>
        </div>
        <AddCustomer @customers-updated="onCustomerAdded" v-if="customerChoice == 'new-customer'" />
    </div>
</template>

<script>
    import AddCustomer from "@/forms/add-customer";

    export default {
        name: 'GeneralForm',
        data() {
            return {
                selectedCustomer: null,
                selectedCustomerId: '',
                customerChoice: 'existing-customer'
            }
        },
        props: ['sell', 'showAdmin', 'showSuperSales', 'chooseCustomer', 'customers'],
        components: {
            AddCustomer
        },
        mounted() {
            this.customerChoice = this.chooseCustomer;
        },
        watch: {
            chooseCustomer(val) {
                this.customerChoice = val;
            },
            customerChoice() {
                this.updateCustomerChoice();
            }
        },
        methods: {
            updateCustomerChoice() {
                this.$emit('customer-choice-changed', {newChoice: this.customerChoice});
            },
            fullName({ firstname, lastname, postcode }) {
              return `${firstname} ${lastname} (${postcode})`
            },
            onCustomerAdded(payload) {
                this.sell.customer = '/api/customers/' + payload.customerId;
                this.$emit('customer-chosen');
                this.customerChoice = 'existing-customer';
                this.selectedCustomerId = payload.customerId;
                this.selectedCustomer = this.customers.find(customer => customer.id === payload.customerId);
            },
            onSelectCustomer() {
              if (this.selectedCustomerId) {
                this.selectedCustomer = this.customers.find(customer => customer.id == this.selectedCustomerId);
                this.sell.customer = '/api/customers/' + this.selectedCustomerId;
                this.$emit('customer-chosen');
              }
            }
        }
    }
</script>

<style lang="scss" scoped>
    // EMX Groupe customer selection styling based on reference screenshots
    .customer-selection-wrapper {
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
    }
    
    .cards-container {
        display: flex;
        justify-content: center;
        gap: 1rem;
        width: 50%;
        max-width: 400px;
        
        .card-wrapper {
            flex: 1;
            min-width: 0;
        }
    }
    
    .card-radio-label {
        cursor: pointer;
        margin-bottom: 0;
        display: block;
        
        .card-radio {
            position: relative;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 120px;
            padding: 1.5rem 1rem;
            border: 2px solid #e9ecef;
            border-radius: 0.5rem;
            background: white;
            transition: all 0.2s ease;
            width: 100%;
            text-align: center;
            
            &:hover {
                border-color: #4A6CF7;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            
            i {
                color: #6c757d;
                font-size: 2.5rem;
                transition: color 0.2s ease;
                margin-bottom: 0.5rem;
            }
        }
        
        .card-radio-input {
            position: absolute;
            clip: rect(0,0,0,0);
            pointer-events: none;
            
            &:checked + .card-radio {
                border-color: #4A6CF7;
                background: #f8f9ff;
                
                &::before {
                    content: "✓";
                    position: absolute;
                    top: 0.5rem;
                    right: 0.5rem;
                    width: 24px;
                    height: 24px;
                    background: #4A6CF7;
                    color: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 14px;
                    font-weight: 600;
                }
                
                i {
                    color: #4A6CF7;
                }
            }
        }
    }
    
    // Dropdown section styling
    .dropdown-section {
        width: 100%;
        
        .full-width-select {
            width: 100%;
            max-width: 100%;
        }
    }
    
    // Fix dropdown display issue
    .form-control option {
        color: #495057;
    }
    
    h4.card-title {
        font-weight: 600;
        color: #495057;
        margin-bottom: 2rem;
    }
</style>