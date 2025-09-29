<template>
    <div class="small-fs pdf-container" :class="`color-${sell.company ? sell.company.prefix : ''}`">
        <div :id="'page_' + i" v-for="(group, i) in itemGroups" :key="i">
            <div v-if="i > 0" class="html2pdf__page-break"/>
            <!-- Header sur chaque page -->
            <div class="row">
                <div class="col-12 text-center">
                    <img class="logo" v-if="sell.company" :src="'/logos/' + sell.company.prefix + '.png'">
                </div>
            </div>
            <div class="row mt-2">
                <div class="col-12 text-center">
                    <h1 class="compact-title">DEVIS N°{{ SellService.getNumber(sell.sellId, sell.created_date, sell.company) }}</h1>
                    <div class="section--bordered p-1 compact-info">
                        <div class="info">
                            {{ sell.customer.firstname }} {{ sell.customer.lastname }} - {{ sell.customer.address }}, {{ sell.customer.postcode }} {{ sell.customer.city }}<br>
                            {{ (sell.customer.phone != '') ? sell.customer.phone : '' }}{{ (sell.customer.mobile != '') ? (sell.customer.phone != '' ? ' - ' : '') + sell.customer.mobile : '' }} - {{ sell.customer.email }}
                        </div>
                    </div>
                </div>
            </div>

            <!-- Informations de base compactes -->
            <div class="row mt-1" v-if="i === 0">
                <div class="col-12">
                    <table class="table table-nowrap table-centered mb-0 table-slim compact-table">
                        <tbody>
                            <tr class="larger">
                                <td><b>Date:</b> {{ SellService.getDate(sell.created_date) }}</td>
                                <td><b>Travaux:</b> {{ SellService.getDate(sell.workDate) }}</td>
                                <td v-if="sell.workers"><b>Tech.:</b> {{ sell.workers }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Tableau des prestations pour cette page -->
            <div class="row mt-2" v-if="group.length > 0">
                <div class="col-12">
                    <table class="table table-nowrap table-centered mb-0 table-slim">
                        <thead>
                            <tr>
                                <th>Prestation</th>
                                <th>Description</th>
                                <th class="text-end">Unité</th>
                                <th class="text-end">Prix U. HT</th>
                                <th class="text-end">Quantité</th>
                                <th class="text-end">Total HT</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="item in group" :key="item.id">
                                <td><b>{{ item.title }}</b></td>
                                <td class="description">{{ item.description }}</td>
                                <td class="text-end">
                                    <span v-if="item.servicePackage">Forfait</span>
                                    <span v-else>{{ (item.service && item.service.unit == 'fixed') ? 'Forfait' : (item.service ? item.service.unit : '-') }}</span>
                                </td>
                                <td class="text-end">{{ formatPrice(item.price) }}</td>
                                <td class="text-end">{{ item.quantity }}</td>
                                <td class="text-end">{{ formatPrice(item.total) }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Footer de chaque page -->
            <div class="row mt-3">
                <div class="col-12">
                    <div class="info info--small text-center" v-if="sell.company">
                        {{ sell.company.legal }}<br>
                        {{ sell.company.name }} - {{ sell.company.address }} {{ sell.company.postcode }} <span class="uppercase">{{ sell.company.city }}</span> - {{ sell.company.telephone }} - {{ sell.company.email }}
                    </div>
                    <div class="small-square">Page {{ i+1 }}/{{ pageCount }}</div>
                </div>
            </div>
        </div>

        <!-- Section finale complète (sur la dernière page seulement) -->
        <div v-if="itemGroups.length > 0" class="html2pdf__page-break">
            <!-- Détails et remarques -->
            <div class="row mt-2" v-if="sell.details && sell.details != ''">
                <div class="col-12">
                    <div class="section--bordered p-1">
                        <div class="title">Remarques/détails</div>
                        <div class="comment mt-1">{{ sell.details }}</div>
                    </div>
                </div>
            </div>

            <!-- Section garanties et financement -->
            <div class="row mt-2">
                <div class="col-12">
                    <div class="section--bordered p-1">
                        <div class="row">
                            <div class="col-6">
                                <div class="custom-control custom-checkbox">
                                    <div class="form-check">
                                        <input v-model="sell.tenyear" type="checkbox" class="form-check-input" id="tenyear">
                                        <label class="form-check-label" for="tenyear">Garantie décennale « 10 ans »</label>
                                    </div>
                                </div>
                                <div class="custom-control custom-checkbox">
                                    <div class="form-check">
                                        <input v-model="sell.twoyear" type="checkbox" class="form-check-input" id="twoyear">
                                        <label class="form-check-label" for="twoyear">Responsabilité civile 2 ans</label>
                                    </div>
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="info">Suivi annuel : {{ sell.followup }}</div>
                                <div class="info">Frais de dossier : {{ sell.fees }}</div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-12 mt-2">
                    <div class="custom-control custom-checkbox d-inline-block me-3">
                        <div class="form-check">
                            <input :checked="sell.payment_method == 'Comptant'" type="checkbox" class="form-check-input">
                            <label class="form-check-label">Paiement comptant</label>
                        </div>
                    </div>
                    <div class="custom-control custom-checkbox d-inline-block">
                        <div class="form-check">
                            <span class="checkbox-empty">☐</span>
                            <label class="form-check-label">Dossier de financement <span v-if="sell.payment_method == 'Financement'">: {{ sell.organism }}</span></label>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Tableau de financement si applicable -->
            <div class="row" v-if="sell.payment_method == 'Financement' && sell.financialSection">
                <div class="col-12">
                    <div class="financing-section">
                        <table class="table table-nowrap table-centered mb-0 boxed table--financing">
                            <thead>
                                <tr>
                                    <th>Prix comptant</th>
                                    <th>Versement initial</th>
                                    <th>Montant du crédit</th>
                                    <th>Mensualité</th>
                                    <th>Coût total</th>
                                    <th>Durée</th>
                                    <th>Taux</th>
                                    <th>TAEG</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>{{ formatPrice(sell.financialSection.price) }}</td>
                                    <td>{{ formatPrice(sell.financialSection.deposit) }}</td>
                                    <td>{{ formatPrice(sell.financialSection.credit) }}</td>
                                    <td>{{ formatPrice(sell.financialSection.monthly) }}</td>
                                    <td>{{ formatPrice(sell.financialSection.total) }}</td>
                                    <td>{{ sell.financialSection.duration }}</td>
                                    <td>{{ formatPercent(sell.financialSection.rate) }}</td>
                                    <td>{{ formatPercent(sell.financialSection.taeg) }}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- Section complète des conditions générales et signature -->
            <div class="row">
                <div class="col-12 mt-3">
                    <div class="custom-control custom-checkbox d-inline-block me-3">
                        <div class="form-check">
                            <span class="checkbox-empty">☐</span>
                            <label class="form-check-label">Je certifie avoir lu et accepté les conditions générales de la société {{ sell.company ? sell.company.name : '' }}.</label>
                        </div>
                    </div>
                </div>
            </div>

            <div class="row">
                <div class="col-5">
                    <div class="info info--small mt-2">
                        Selon les informations fournies par nos soins, cette commande est calculée avec un taux de TVA à 10%, ce taux ne s'applique que pour un local de plus de deux ans, affecté totalement ou principalement à l'habitation (plus de 50% de la superficie). Elle ne pourra être applicable qu'après renvoi de l'attestation jointe.
                    </div>
                    <div class="info mt-3">
                        Travaux effectués au prix de<br>
                        > <strong>TOTAL HT</strong> {{ formatPrice(sell.total) }}<br>
                        > <strong>TOTAL TTC</strong> {{ formatPrice(sell.totalWithTaxes) }}
                    </div>
                </div>
                <div class="col-7">
                    <div class="totals-section">
                        <table class="table table-nowrap table-centered mb-0 table-slim mt-2">
                            <tbody>
                                <tr>
                                    <td scope="row" class="text-left"><strong>Total HT</strong></td>
                                    <td class="text-right">{{ formatPrice(sell.total) }}</td>
                                    <td class="text-left">
                                        <div class="custom-control custom-checkbox d-inline-block">
                                            <div class="form-check">
                                                <span class="checkbox-empty">☐</span>
                                                <label class="form-check-label">Chèques</label>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td scope="row" class="text-left"><strong>TVA</strong></td>
                                    <td class="text-right">{{ formatPrice(sell.totalTaxes) }}</td>
                                    <td></td>
                                </tr>
                                <tr>
                                    <td scope="row" class="text-left"><strong>Total TTC</strong></td>
                                    <td class="text-right">{{ formatPrice(sell.totalWithTaxes) }}</td>
                                    <td></td>
                                </tr>
                                <tr>
                                    <td scope="row" class="text-left"><strong>Acompte</strong></td>
                                    <td class="text-right">
                                        <span v-if="sell.depositAmount && sell.depositAmount > 0">{{ formatPrice(sell.depositAmount) }}</span>
                                        <span v-else class="amount-field-empty">________________</span>
                                    </td>
                                    <td></td>
                                </tr>
                                <tr>
                                    <td scope="row" class="text-left"><strong>Solde</strong></td>
                                    <td class="text-right">
                                        <span v-if="sell.depositAmount && sell.depositAmount > 0">{{ formatPrice(sell.remainingBalance) }}</span>
                                        <span v-else class="amount-field-empty">________________</span>
                                    </td>
                                    <td></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- Section signature complète -->
            <div class="row signature-section">
                <div class="col-6 mt-3">
                    <div class="info mt-2">
                        En toutes lettres : {{ getTotalInWords() }}
                    </div>
                    <div class="info mt-4">
                        Fait à {{ getCompanyCity() }}
                    </div>
                    <div class="info mt-2">
                        Le {{ getCurrentDate() }}
                    </div>
                </div>
                <div class="col-6 mt-3">
                    <div class="section--bordered p-1 info pb-6">
                        <div class="info--large">SIGNATURE DU CLIENT</div>
                        <small>Précédée de la mention "Bon pour accord"</small><br>
                        <small>Devis reçu avant l'exécution des travaux</small>
                    </div>
                </div>
                <div class="col-12">
                    <div class="small-square">Paraphe</div>
                </div>
            </div>

            <!-- Footer final -->
            <div class="row mt-3">
                <div class="col-12">
                    <div class="info info--small text-center" v-if="sell.company">
                        {{ sell.company.legal }}<br>
                        {{ sell.company.name }} - {{ sell.company.address }} {{ sell.company.postcode }} <span class="uppercase">{{ sell.company.city }}</span> - {{ sell.company.telephone }} - {{ sell.company.email }}
                    </div>
                    <div class="small-square"></div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
    import SellService from "../../services/sell.service";

    export default {
        name: 'QuotationPdfDebug',
        data() {
            return {
                countItemsFirstPage: 6,
                countItemsOtherPages: 8,
                countItemsLastPage: 5,
                SellService: SellService,
                itemGroups: []
            }
        },
        props: ['sell', 'sellIsLoaded'],
        beforeMount() {
            if (this.sell && this.sell.sellItems) {
                this.updateItemGroups();
            }
        },
        mounted() {
            console.log('QuotationPdfDebug mounted with:', this.sell);
            console.log('Items in PDF component:', this.sell?.sellItems);
            console.log('Item groups:', this.itemGroups);
        },
        methods: {
            formatPrice(price) {
                if (!price) return '0,000 €';
                return parseFloat(price).toLocaleString('fr-FR', {
                    minimumFractionDigits: 3,
                    maximumFractionDigits: 3
                }) + ' €';
            },
            formatPercent(value) {
                if (value === 0) return '0%';
                if (!value) return '';
                let newValue = Math.round(value * 100) / 100;
                return newValue.toString().replace('.', ',') + '%';
            },
            // Fonction pour convertir un nombre en toutes lettres
            numberToWords(num) {
                if (!num || num === 0) return 'zéro';

                const ones = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'];
                const teens = ['dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
                const tens = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante-dix', 'quatre-vingt', 'quatre-vingt-dix'];

                const convertHundreds = (n) => {
                    let result = '';

                    if (n >= 100) {
                        const hundreds = Math.floor(n / 100);
                        if (hundreds === 1) {
                            result += 'cent';
                        } else {
                            result += ones[hundreds] + ' cent';
                        }
                        if (n % 100 !== 0) result += ' ';
                        n %= 100;
                    }

                    if (n >= 20) {
                        const tensDigit = Math.floor(n / 10);
                        const onesDigit = n % 10;

                        if (tensDigit === 7 || tensDigit === 9) {
                            result += tens[tensDigit - (tensDigit === 7 ? 1 : 1)];
                            if (onesDigit === 1 && tensDigit === 7) {
                                result += ' et onze';
                            } else if (onesDigit > 0) {
                                result += '-' + (tensDigit === 9 ? teens[onesDigit] : ones[onesDigit]);
                            } else if (tensDigit === 9) {
                                result += '-dix';
                            }
                        } else {
                            result += tens[tensDigit];
                            if (onesDigit === 1 && tensDigit === 2) {
                                result += ' et un';
                            } else if (onesDigit > 0) {
                                result += '-' + ones[onesDigit];
                            }
                        }
                    } else if (n >= 10) {
                        result += teens[n - 10];
                    } else if (n > 0) {
                        result += ones[n];
                    }

                    return result;
                };

                const convertGroup = (n, unit) => {
                    if (n === 0) return '';
                    let result = convertHundreds(n);
                    if (unit && n > 0) {
                        result += ' ' + unit;
                        if (n > 1 && (unit === 'million' || unit === 'milliard')) {
                            result += 's';
                        }
                    }
                    return result;
                };

                const integerPart = Math.floor(num);
                const decimalPart = Math.round((num - integerPart) * 100);

                let result = '';

                if (integerPart >= 1000000000) {
                    const billions = Math.floor(integerPart / 1000000000);
                    result += convertGroup(billions, 'milliard');
                    const remainder = integerPart % 1000000000;
                    if (remainder > 0) result += ' ';
                    result += this.numberToWords(remainder).replace(/^zéro/, '');
                } else if (integerPart >= 1000000) {
                    const millions = Math.floor(integerPart / 1000000);
                    result += convertGroup(millions, 'million');
                    const remainder = integerPart % 1000000;
                    if (remainder > 0) result += ' ';
                    result += this.numberToWords(remainder).replace(/^zéro/, '');
                } else if (integerPart >= 1000) {
                    const thousands = Math.floor(integerPart / 1000);
                    if (thousands === 1) {
                        result += 'mille';
                    } else {
                        result += convertHundreds(thousands) + ' mille';
                    }
                    const remainder = integerPart % 1000;
                    if (remainder > 0) result += ' ' + convertHundreds(remainder);
                } else {
                    result = convertHundreds(integerPart);
                }

                if (decimalPart > 0) {
                    result += ' euros et ' + convertHundreds(decimalPart) + ' centimes';
                } else {
                    result += ' euros';
                }

                return result.trim();
            },
            // Fonction pour obtenir le montant total en toutes lettres
            getTotalInWords() {
                if (this.sell && this.sell.totalWithTaxes) {
                    return this.numberToWords(this.sell.totalWithTaxes);
                }
                return '';
            },
            updateItemGroups() {
                this.itemGroups = [];
                if (!this.sell || !this.sell.sellItems || this.sell.sellItems.length === 0) {
                    return;
                }

                const totalItems = this.sell.sellItems.length;

                if (totalItems <= this.countItemsFirstPage) {
                    // Tout tient sur une page
                    this.itemGroups.push(this.sell.sellItems);
                } else {
                    // Distribution plus équilibrée des prestations
                    const itemsPerPage = this.countItemsOtherPages;
                    let start = 0;

                    // Première page avec moins d'éléments pour laisser place aux infos
                    this.itemGroups.push(this.sell.sellItems.slice(0, this.countItemsFirstPage));
                    start = this.countItemsFirstPage;

                    // Pages suivantes
                    while (start < totalItems) {
                        const remaining = totalItems - start;
                        let itemsToTake;

                        if (remaining <= itemsPerPage) {
                            // Dernière page - prendre tout ce qui reste
                            itemsToTake = remaining;
                        } else if (remaining <= itemsPerPage + 3) {
                            // Si peu d'éléments débordent, répartir équitablement
                            itemsToTake = Math.ceil(remaining / 2);
                        } else {
                            // Page normale
                            itemsToTake = itemsPerPage;
                        }

                        this.itemGroups.push(this.sell.sellItems.slice(start, start + itemsToTake));
                        start += itemsToTake;
                    }
                }

                console.log(`Items répartis en ${this.itemGroups.length} pages:`, this.itemGroups.map(group => group.length));
            },
            // Obtenir la ville de l'entreprise
            getCompanyCity() {
                if (this.sell && this.sell.company && this.sell.company.city) {
                    return this.sell.company.city;
                }
                return '___________________________';
            },
            // Obtenir la date actuelle formatée
            getCurrentDate() {
                const today = new Date();
                const day = today.getDate().toString().padStart(2, '0');
                const month = (today.getMonth() + 1).toString().padStart(2, '0');
                const year = today.getFullYear();
                return `${day}/${month}/${year}`;
            }
        },
        computed: {
            pageCount() {
                return this.itemGroups.length;
            },
            pdfHeight() {
                return 1080 * this.pageCount;
            }
        }
    }
</script>

<style scoped lang="scss">
    .small-fs {
        font-size: 0.7rem;
    }

    .color-FP {
        $color: #354E85;

        tbody {
            border-top: 1px solid $color !important;
        }

        .section--bordered, table, .small-square {
            border: 1px solid $color;
        }
    }

    .color-MP {
        $color: #0078B3;

        tbody {
            border-top: 1px solid $color !important;
        }

        .section--bordered, table, .small-square {
            border: 1px solid $color;
        }
    }

    .color-3M {
        $color: #70B632;

        tbody {
            border-top: 1px solid $color !important;
        }

        .section--bordered, table, .small-square {
            border: 1px solid $color;
        }
    }

    .color-PH {
        $color: #AE0C21;

        tbody {
            border-top: 1px solid $color !important;
        }

        .section--bordered, table, .small-square {
            border: 1px solid $color;
        }
    }


    .logo {
        max-width: 300px;
        max-height: 80px;
    }

    .info, .title, label, td {
        color: black;
        line-height: 1.5;
    }

    .info {
        &--small {
            font-size: 10px;
        }

        &--medium {
            font-size: 0.8rem;
        }

        &--large {
            font-size: 18px;
        }
    }

    .title {
        font-weight: bold;
        font-size: 0.8rem;
    }

    thead {
        color: black;
    }

    .comment {
        white-space: pre-wrap;
    }

    .table--small {
        font-size: 8px;
        th, td {
            padding: 2px;
        }
    }

    .pb-6 {
        padding-bottom: 6em !important;
    }

    .uppercase {
        text-transform: uppercase;
    }

    .row {
        break-inside: avoid;
    }

    .services {
        vertical-align: baseline !important;

        td {
            vertical-align: baseline !important;
        }

        th, td {
            padding: 0.25rem 0.5rem !important;
        }
    }

    td.service-title, td.description {
        white-space: pre-wrap;
        max-width: 200px;
    }

    .pdf {
        position: relative;

        &__footer {
            position: absolute;
            bottom: 80px;
            left: 0;
        }
    }

    .all-page-footer {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        display: flex;
        justify-content: flex-end;
        flex-direction: column;
    }

    .page-number-container {
        display: flex;
        align-items: flex-end;
        justify-content: flex-end;
    }

    .package-indicator {
        margin-top: 2px;
        color: #666;
    }

    .package-services {
        margin-top: 4px;
        color: #555;

        .service-list {
            margin: 2px 0 0 15px;
            padding: 0;

            li {
                margin: 1px 0;
                font-size: 0.65rem;
            }
        }
    }

    .service-row {
        page-break-inside: avoid;

        &.package-item {
            background-color: rgba(0, 123, 255, 0.05);

            .service-title strong {
                color: #0056b3;
            }
        }
    }

    // Amélioration de la mise en page
    .pdf__header {
        margin-bottom: 15px;
    }

    .pdf__content {
        page-break-inside: avoid;
    }

    .small-square {
        width: 40px;
        height: 40px;
        position: absolute;
        right: 10px;
        top: 5px;
        font-size: 7px;
        padding: 3px;
    }

    // Container principal pour ajuster aux marges de la page
    .pdf-container {
        max-width: 100%;
        padding: 0 10px;
        margin: 0 auto;
        box-sizing: border-box;
    }

    // Ajustements pour que les tableaux et sections rentrent
    .section--bordered {
        margin: 5px 0;
        padding: 5px;
        box-sizing: border-box;
    }

    table {
        width: 100% !important;
        table-layout: fixed;
        box-sizing: border-box;
    }

    // Ajustement des colonnes du tableau
    .row {
        margin-left: 0;
        margin-right: 0;
    }

    .col-12 {
        padding-left: 0;
        padding-right: 0;
    }

    // Responsive des colonnes de prestations
    thead th:nth-child(1) { width: 20%; } // Prestation
    thead th:nth-child(2) { width: 35%; } // Description
    thead th:nth-child(3) { width: 10%; } // Unité
    thead th:nth-child(4) { width: 12%; } // Prix U. HT
    thead th:nth-child(5) { width: 8%; }  // Quantité
    thead th:nth-child(6) { width: 15%; } // Total HT

    // Éviter le débordement du texte
    td {
        word-wrap: break-word;
        overflow: hidden;
    }

    td.description {
        white-space: pre-wrap;
        word-break: break-word;
    }

    // Styles pour les nouvelles sections ajoutées
    .table--small {
        font-size: 8px;
        th, td {
            padding: 2px;
        }
    }

    // Tableau de financement spécialisé
    .table--financing {
        font-size: 7px;
        table-layout: fixed;
        width: 100% !important;

        th, td {
            padding: 1px 2px;
            word-wrap: break-word;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        th:nth-child(1) { width: 12%; } // Prix comptant
        th:nth-child(2) { width: 12%; } // Versement initial
        th:nth-child(3) { width: 12%; } // Montant du crédit
        th:nth-child(4) { width: 12%; } // Mensualité
        th:nth-child(5) { width: 15%; } // Coût total
        th:nth-child(6) { width: 10%; } // Durée
        th:nth-child(7) { width: 12%; } // Taux
        th:nth-child(8) { width: 15%; } // TAEG
    }

    .financing-section {
        margin: 2px 0;
        max-width: 100%;
        overflow: hidden;
    }

    // Section des totaux
    .totals-section {
        max-width: 100%;

        table {
            font-size: 8px;
        }

        td:first-child {
            width: 40%;
        }

        td:nth-child(2) {
            width: 30%;
        }

        td:last-child {
            width: 30%;
        }
    }

    // Section signature
    .signature-section {
        margin-top: 10px;

        .info {
            font-size: 8px;
            line-height: 1.2;
        }
    }

    .pb-6 {
        padding-bottom: 6em !important;
    }

    .uppercase {
        text-transform: uppercase;
    }

    .comment {
        white-space: pre-wrap;
    }

    .custom-control, .form-check {
        margin-bottom: 0.25rem;
    }

    .form-check-input {
        margin-right: 0.25rem;
    }

    .d-inline-block {
        display: inline-block;
    }

    .me-3 {
        margin-right: 1rem;
    }

    .text-left {
        text-align: left !important;
    }

    .text-right {
        text-align: right !important;
    }

    // Cases à cocher vides pour remplissage manuel
    .checkbox-empty {
        display: inline-block;
        width: 12px;
        height: 12px;
        border: 1px solid #333;
        margin-right: 5px;
        font-size: 10px;
        line-height: 10px;
        text-align: center;
        background: white;
        vertical-align: middle;
    }

    // Champs montant vides pour remplissage manuel
    .amount-field-empty {
        display: inline-block;
        font-weight: normal;
        border-bottom: 1px solid #333;
        min-width: 70px;
        text-align: right;
        padding-bottom: 1px;
        margin-right: 3px;

        &::after {
            content: ' €';
            margin-left: 2px;
        }
    }

    // Champs texte vides pour remplissage manuel
    .text-field-empty {
        border-bottom: 1px solid #333;
        display: inline-block;
        min-height: 12px;
        padding-bottom: 1px;
    }

    // Styles pour les formulaires
    .form-check {
        .form-check-label {
            padding-left: 2px;
            margin-left: 2px;
        }
    }

</style>