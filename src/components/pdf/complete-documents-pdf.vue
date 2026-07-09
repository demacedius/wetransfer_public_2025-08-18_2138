<template>
    <div class="small-fs pdf-container" :class="`color-${sell.company ? sell.company.prefix : ''}`">
        <!-- BON DE COMMANDE CLIENT - Pages 1 et 2 -->
        <div class="document-section" id="bon-commande-client">
            <!-- Page 1 - Bon de commande client -->
            <div class="document-page">
                <div class="pdf__header">
                    <div class="row">
                        <div class="col-4">
                            <img class="logo" v-if="sell.company" :src="'/logos/' + sell.company.prefix + '.png'">
                        </div>
                        <div class="offset-4 col-4 mt-2 text-end">
                            <img class="logo" src="/certif/smabtp.jpg" v-if="sell.company && sell.company.prefix != 'MP'">
                            <img class="logo" src="/certif/rge-qualibat.png" v-if="sell.company && sell.company.prefix != '3M'">
                        </div>
                    </div>
                    <div class="row mt-2">
                        <div class="col-12 text-center">
                            <div class="title">
                                BON DE COMMANDE<br>
                                N°{{ SellService.getNumber(sell.sellId, sell.created_date, sell.company) }}<br>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-3">
                        <div class="col-7">
                            <div class="info info--medium">
                                {{ sell.customer.firstname }} {{ sell.customer.lastname }}<br>
                                {{ sell.customer.address }}, {{ sell.customer.postcode }} {{ sell.customer.city }}<br>
                                {{ (sell.customer.phone != '') ? sell.customer.phone : '' }}{{ (sell.customer.mobile != '') ? (sell.customer.phone != '' ? ' - ' : '') + sell.customer.mobile : '' }}<br>
                                {{ sell.customer.email }}
                            </div>
                        </div>
                        <div class="col-5">
                            <div class="info info--medium">
                                Exemplaire client<br>
                                Date : {{ SellService.getDate(sell.created_date) }}<br>
                                <span v-if="sell.workDate">Date des travaux au plus tard : {{ SellService.getDate(sell.workDate) }}<br></span>
                                <b v-if="sell.workers && sell.workers != ''">Techniciens :</b> {{ sell.workers }}
                            </div>
                        </div>
                    </div>
                </div>

                <div class="pdf__content">
                    <!-- Premier chunk de prestations -->
                    <div class="row mt-2">
                        <div class="col-12">
                            <table class="table table-nowrap table-centered mb-0 table-slim services">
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
                                    <tr v-for="item in getSmartServiceChunks(sell.sellItems)[0]" :key="item.id" class="service-row">
                                        <td class="service-title">
                                            <strong>{{ item.title }}</strong>
                                        </td>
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
                </div>

                <!-- Page footer avec informations société -->
                <div class="page-footer">
                    <div class="row mt-3">
                        <div class="col-12">
                            <div class="info info--small text-center" v-if="sell.company">
                                {{ sell.company.legal }}<br>
                                {{ sell.company.name }} - {{ sell.company.address }} {{ sell.company.postcode }} <span class="uppercase">{{ sell.company.city }}</span> - {{ sell.company.telephone }} - {{ sell.company.email }}
                            </div>
                            <div class="page-number">Page 1 sur 8</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Pages supplémentaires pour les prestations qui débordent -->
            <template v-for="(chunk, chunkIndex) in getSmartServiceChunks(sell.sellItems).slice(1)">
                <div class="html2pdf__page-break" :key="'break-bc-' + chunkIndex"></div>
                <div class="document-page" :key="'page-bc-' + chunkIndex">
                    <!-- Header identique -->
                    <div class="pdf__header">
                        <div class="row">
                            <div class="col-4">
                                <img class="logo" v-if="sell.company" :src="'/logos/' + sell.company.prefix + '.png'">
                            </div>
                            <div class="offset-4 col-4 mt-2 text-end">
                                <img class="logo" src="/certif/smabtp.jpg" v-if="sell.company && sell.company.prefix != 'MP'">
                                <img class="logo" src="/certif/rge-qualibat.png" v-if="sell.company && sell.company.prefix != '3M'">
                            </div>
                        </div>
                        <div class="row mt-2">
                            <div class="col-12 text-center">
                                <div class="title">
                                    BON DE COMMANDE<br>
                                    N°{{ SellService.getNumber(sell.sellId, sell.created_date, sell.company) }}<br>
                                </div>
                            </div>
                        </div>
                        <div class="row mt-3">
                            <div class="col-7">
                                <div class="info info--medium">
                                    {{ sell.customer.firstname }} {{ sell.customer.lastname }}<br>
                                    {{ sell.customer.address }}, {{ sell.customer.postcode }} {{ sell.customer.city }}<br>
                                    {{ (sell.customer.phone != '') ? sell.customer.phone : '' }}{{ (sell.customer.mobile != '') ? (sell.customer.phone != '' ? ' - ' : '') + sell.customer.mobile : '' }}<br>
                                    {{ sell.customer.email }}
                                </div>
                            </div>
                            <div class="col-5">
                                <div class="info info--medium">
                                    Exemplaire client<br>
                                    Date : {{ SellService.getDate(sell.created_date) }}<br>
                                    <span v-if="sell.workDate">Date des travaux au plus tard : {{ SellService.getDate(sell.workDate) }}<br></span>
                                    <b v-if="sell.workers && sell.workers != ''">Techniciens :</b> {{ sell.workers }}
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Content avec le chunk de prestations -->
                    <div class="pdf__content">
                        <div class="row mt-2">
                            <div class="col-12">
                                <table class="table table-nowrap table-centered mb-0 table-slim services">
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
                                        <tr v-for="item in chunk" :key="item.id" class="service-row">
                                            <td class="service-title">
                                                <strong>{{ item.title }}</strong>
                                            </td>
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
                    </div>

                    <!-- Page footer avec informations société -->
                    <div class="page-footer">
                        <div class="row mt-3">
                            <div class="col-12">
                                <div class="info info--small text-center" v-if="sell.company">
                                    {{ sell.company.legal }}<br>
                                    {{ sell.company.name }} - {{ sell.company.address }} {{ sell.company.postcode }} <span class="uppercase">{{ sell.company.city }}</span> - {{ sell.company.telephone }} - {{ sell.company.email }}
                                </div>
                                <div class="page-number">Page {{ chunkIndex + 2 }} sur 8</div>
                            </div>
                        </div>
                    </div>
                </div>
            </template>

            <!-- Page 2 - Suite bon de commande client avec sections complètes -->
            <div class="html2pdf__page-break"></div>
            <div class="document-page">
                <!-- Header identique -->
                <div class="pdf__header">
                    <div class="row">
                        <div class="col-4">
                            <img class="logo" v-if="sell.company" :src="'/logos/' + sell.company.prefix + '.png'">
                        </div>
                        <div class="offset-4 col-4 mt-2 text-end">
                            <img class="logo" src="/certif/smabtp.jpg" v-if="sell.company && sell.company.prefix != 'MP'">
                            <img class="logo" src="/certif/rge-qualibat.png" v-if="sell.company && sell.company.prefix != '3M'">
                        </div>
                    </div>
                    <div class="row mt-2">
                        <div class="col-12 text-center">
                            <div class="title">
                                BON DE COMMANDE<br>
                                N°{{ SellService.getNumber(sell.sellId, sell.created_date, sell.company) }}<br>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-3">
                        <div class="col-7">
                            <div class="info info--medium">
                                {{ sell.customer.firstname }} {{ sell.customer.lastname }}<br>
                                {{ sell.customer.address }}, {{ sell.customer.postcode }} {{ sell.customer.city }}<br>
                                {{ (sell.customer.phone != '') ? sell.customer.phone : '' }}{{ (sell.customer.mobile != '') ? (sell.customer.phone != '' ? ' - ' : '') + sell.customer.mobile : '' }}<br>
                                {{ sell.customer.email }}
                            </div>
                        </div>
                        <div class="col-5">
                            <div class="info info--medium">
                                Exemplaire client<br>
                                Date : {{ SellService.getDate(sell.created_date) }}<br>
                                <span v-if="sell.workDate">Date des travaux au plus tard : {{ SellService.getDate(sell.workDate) }}<br></span>
                                <b v-if="sell.workers && sell.workers != ''">Techniciens :</b> {{ sell.workers }}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Sections complémentaires -->
                <div class="pdf__content">
                    <!-- Section remarques/détails -->
                    <div class="row mt-2" v-if="sell.details && sell.details != ''">
                        <div class="col-12">
                            <div class="section--bordered p-1">
                                <div class="title">Remarques/détails</div>
                                <div class="comment mt-1">{{ sell.details }}</div>
                            </div>
                        </div>
                    </div>

                    <!-- Section garanties -->
                    <div class="row mt-2">
                        <div class="col-12">
                            <div class="section--bordered p-1">
                                <div class="row">
                                    <div class="col-6">
                                        <div class="form-check">
                                            <input v-model="sell.tenyear" type="checkbox" class="form-check-input">
                                            <label class="form-check-label">Garantie décennale « 10 ans »</label>
                                        </div>
                                        <div class="form-check">
                                            <input v-model="sell.twoyear" type="checkbox" class="form-check-input">
                                            <label class="form-check-label">Responsabilité civile 2 ans</label>
                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="info">Suivi annuel : {{ sell.followup }}</div>
                                        <div class="info">Frais de dossier : {{ sell.fees }}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Section paiement -->
                    <div class="row mt-2">
                        <div class="col-12">
                            <div class="form-check d-inline-block me-3">
                                <input :checked="sell.payment_method == 'Comptant'" type="checkbox" class="form-check-input">
                                <label class="form-check-label">Paiement comptant</label>
                            </div>
                            <div class="form-check d-inline-block">
                                <input :checked="sell.payment_method == 'Financement'" type="checkbox" class="form-check-input">
                                <label class="form-check-label">Dossier de financement <span v-if="sell.payment_method == 'Financement'">: {{ sell.organism }}</span></label>
                            </div>
                        </div>
                    </div>

                    <!-- Section financement détaillé -->
                    <div class="row mt-2" v-if="sell.payment_method == 'Financement'">
                        <div class="col-12">
                            <div class="section--bordered p-1">
                                <div class="title mb-1">Détails du financement</div>
                                <div class="financial-grid" v-if="sell.financialSection">
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Prix comptant :</span>
                                            <span class="financial-value">{{ sell.financialSection.price ? formatPrice(sell.financialSection.price) : '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">Versement initial :</span>
                                            <span class="financial-value">{{ sell.financialSection.deposit ? formatPrice(sell.financialSection.deposit) : '-' }}</span>
                                        </div>
                                    </div>
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Montant du crédit :</span>
                                            <span class="financial-value">{{ sell.financialSection.credit ? formatPrice(sell.financialSection.credit) : '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">Coût total du crédit :</span>
                                            <span class="financial-value">{{ sell.financialSection.total ? formatPrice(sell.financialSection.total) : '-' }}</span>
                                        </div>
                                    </div>
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Mensualité sans assurance :</span>
                                            <span class="financial-value">{{ sell.financialSection.monthly ? formatPrice(sell.financialSection.monthly) : '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">Mensualité avec assurance :</span>
                                            <span class="financial-value">{{ sell.financialSection.monthlyWithIns ? formatPrice(sell.financialSection.monthlyWithIns) : '-' }}</span>
                                        </div>
                                    </div>
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Durée :</span>
                                            <span class="financial-value">{{ sell.financialSection.duration || '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">Nombre de mensualités :</span>
                                            <span class="financial-value">{{ sell.financialSection.months || '-' }}</span>
                                        </div>
                                    </div>
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Taux débiteur :</span>
                                            <span class="financial-value">{{ sell.financialSection.rate ? sell.financialSection.rate + '%' : '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">TAEG :</span>
                                            <span class="financial-value">{{ sell.financialSection.taeg ? sell.financialSection.taeg + '%' : '-' }}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Conditions générales -->
                    <div class="row mt-3">
                        <div class="col-12">
                            <div class="form-check">
                                <input type="checkbox" class="form-check-input">
                                <label class="form-check-label">Je certifie avoir lu et accepté les conditions générales de la société {{ sell.company ? sell.company.name : '' }}.</label>
                            </div>
                        </div>
                    </div>

                    <!-- Section totaux et signature -->
                    <div class="row mt-3">
                        <div class="col-6">
                            <div class="info info--small">
                                Selon les informations fournies par nos soins, cette commande est calculée avec un taux de TVA à 10%, ce taux ne s'applique que pour un local de plus de deux ans, affecté totalement ou principalement à l'habitation (plus de 50% de la superficie). Elle ne pourra être applicable qu'après renvoi de l'attestation jointe.
                            </div>
                            <div class="info mt-3">
                                Travaux effectués au prix de<br>
                                > <strong>TOTAL HT</strong> {{ formatPrice(sell.total) }}<br>
                                > <strong>TOTAL TTC</strong> {{ formatPrice(sell.totalWithTaxes) }}
                            </div>
                            <div class="info mt-3">
                                En toutes lettres : {{ getTotalInWords() }}
                            </div>
                            <div class="info mt-2">
                                Fait à {{ getCompanyCity() }}
                            </div>
                            <div class="info mt-1">
                                Le {{ getCurrentDate() }}
                            </div>
                        </div>
                        <div class="col-6">
                            <table class="table table-nowrap table-centered mb-0 table-slim">
                                <tbody>
                                    <tr>
                                        <td><strong>Total HT</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.total) }}</td>
                                        <td>
                                            <div class="form-check">
                                                <input type="checkbox" class="form-check-input">
                                                <label class="form-check-label">Chèques</label>
                                            </div>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td><strong>TVA</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.totalTaxes) }}</td>
                                        <td></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Total TTC</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.totalWithTaxes) }}</td>
                                        <td></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Acompte</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.depositAmount || 0) }}</td>
                                        <td></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Solde</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.remainingBalance || sell.totalWithTaxes || 0) }}</td>
                                        <td></td>
                                    </tr>
                                </tbody>
                            </table>

                            <div class="section--bordered p-1 info pb-6 mt-3">
                                <div class="info--large">SIGNATURE DU CLIENT</div>
                                <small>Précédée de la mention "Bon pour accord"</small><br>
                                <small>Devis reçu avant l'exécution des travaux</small>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Page footer -->
                <div class="page-footer">
                    <div class="row mt-3">
                        <div class="col-12">
                            <div class="info info--small text-center" v-if="sell.company">
                                {{ sell.company.legal }}<br>
                                {{ sell.company.name }} - {{ sell.company.address }} {{ sell.company.postcode }} <span class="uppercase">{{ sell.company.city }}</span> - {{ sell.company.telephone }} - {{ sell.company.email }}
                            </div>
                            <div class="small-square">Paraphe</div>
                            <div class="page-number">Page 2 sur 8</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- BON DE COMMANDE SOCIÉTÉ - Pages 3 et 4 (même contenu mais "Exemplaire société") -->
        <div class="html2pdf__page-break"></div>
        <div class="document-section" id="bon-commande-societe">
            <!-- Page 3 - Bon de commande société -->
            <div class="document-page">
                <div class="pdf__header">
                    <div class="row">
                        <div class="col-4">
                            <img class="logo" v-if="sell.company" :src="'/logos/' + sell.company.prefix + '.png'">
                        </div>
                        <div class="offset-4 col-4 mt-2 text-end">
                            <img class="logo" src="/certif/smabtp.jpg" v-if="sell.company && sell.company.prefix != 'MP'">
                            <img class="logo" src="/certif/rge-qualibat.png" v-if="sell.company && sell.company.prefix != '3M'">
                        </div>
                    </div>
                    <div class="row mt-2">
                        <div class="col-12 text-center">
                            <div class="title">
                                BON DE COMMANDE<br>
                                N°{{ SellService.getNumber(sell.sellId, sell.created_date, sell.company) }}<br>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-3">
                        <div class="col-7">
                            <div class="info info--medium">
                                {{ sell.customer.firstname }} {{ sell.customer.lastname }}<br>
                                {{ sell.customer.address }}, {{ sell.customer.postcode }} {{ sell.customer.city }}<br>
                                {{ (sell.customer.phone != '') ? sell.customer.phone : '' }}{{ (sell.customer.mobile != '') ? (sell.customer.phone != '' ? ' - ' : '') + sell.customer.mobile : '' }}<br>
                                {{ sell.customer.email }}
                            </div>
                        </div>
                        <div class="col-5">
                            <div class="info info--medium">
                                Exemplaire société<br>
                                Date : {{ SellService.getDate(sell.created_date) }}<br>
                                <span v-if="sell.workDate">Date des travaux au plus tard : {{ SellService.getDate(sell.workDate) }}<br></span>
                                <b v-if="sell.workers && sell.workers != ''">Techniciens :</b> {{ sell.workers }}
                            </div>
                        </div>
                    </div>
                </div>

                <div class="pdf__content">
                    <!-- Premier chunk de prestations -->
                    <div class="row mt-2">
                        <div class="col-12">
                            <table class="table table-nowrap table-centered mb-0 table-slim services">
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
                                    <tr v-for="item in getSmartServiceChunks(sell.sellItems)[0]" :key="item.id" class="service-row">
                                        <td class="service-title">
                                            <strong>{{ item.title }}</strong>
                                        </td>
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
                </div>

                <div class="page-footer">
                    <div class="row mt-3">
                        <div class="col-12">
                            <div class="info info--small text-center" v-if="sell.company">
                                {{ sell.company.legal }}<br>
                                {{ sell.company.name }} - {{ sell.company.address }} {{ sell.company.postcode }} <span class="uppercase">{{ sell.company.city }}</span> - {{ sell.company.telephone }} - {{ sell.company.email }}
                            </div>
                            <div class="page-number">Page 3 sur 8</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Pages supplémentaires pour les prestations qui débordent -->
            <template v-for="(chunk, chunkIndex) in getSmartServiceChunks(sell.sellItems).slice(1)">
                <div class="html2pdf__page-break" :key="'break-bs-' + chunkIndex"></div>
                <div class="document-page" :key="'page-bs-' + chunkIndex">
                    <!-- Header identique -->
                    <div class="pdf__header">
                        <div class="row">
                            <div class="col-4">
                                <img class="logo" v-if="sell.company" :src="'/logos/' + sell.company.prefix + '.png'">
                            </div>
                            <div class="offset-4 col-4 mt-2 text-end">
                                <img class="logo" src="/certif/smabtp.jpg" v-if="sell.company && sell.company.prefix != 'MP'">
                                <img class="logo" src="/certif/rge-qualibat.png" v-if="sell.company && sell.company.prefix != '3M'">
                            </div>
                        </div>
                        <div class="row mt-2">
                            <div class="col-12 text-center">
                                <div class="title">
                                    BON DE COMMANDE<br>
                                    N°{{ SellService.getNumber(sell.sellId, sell.created_date, sell.company) }}<br>
                                </div>
                            </div>
                        </div>
                        <div class="row mt-3">
                            <div class="col-7">
                                <div class="info info--medium">
                                    {{ sell.customer.firstname }} {{ sell.customer.lastname }}<br>
                                    {{ sell.customer.address }}, {{ sell.customer.postcode }} {{ sell.customer.city }}<br>
                                    {{ (sell.customer.phone != '') ? sell.customer.phone : '' }}{{ (sell.customer.mobile != '') ? (sell.customer.phone != '' ? ' - ' : '') + sell.customer.mobile : '' }}<br>
                                    {{ sell.customer.email }}
                                </div>
                            </div>
                            <div class="col-5">
                                <div class="info info--medium">
                                    Exemplaire société<br>
                                    Date : {{ SellService.getDate(sell.created_date) }}<br>
                                    <span v-if="sell.workDate">Date des travaux au plus tard : {{ SellService.getDate(sell.workDate) }}<br></span>
                                    <b v-if="sell.workers && sell.workers != ''">Techniciens :</b> {{ sell.workers }}
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Content avec le chunk de prestations -->
                    <div class="pdf__content">
                        <div class="row mt-2">
                            <div class="col-12">
                                <table class="table table-nowrap table-centered mb-0 table-slim services">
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
                                        <tr v-for="item in chunk" :key="item.id" class="service-row">
                                            <td class="service-title">
                                                <strong>{{ item.title }}</strong>
                                            </td>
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
                    </div>

                    <!-- Page footer avec informations société -->
                    <div class="page-footer">
                        <div class="row mt-3">
                            <div class="col-12">
                                <div class="info info--small text-center" v-if="sell.company">
                                    {{ sell.company.legal }}<br>
                                    {{ sell.company.name }} - {{ sell.company.address }} {{ sell.company.postcode }} <span class="uppercase">{{ sell.company.city }}</span> - {{ sell.company.telephone }} - {{ sell.company.email }}
                                </div>
                                <div class="page-number">Page {{ chunkIndex + 4 }} sur 8</div>
                            </div>
                        </div>
                    </div>
                </div>
            </template>

            <!-- Page 4 - Suite bon de commande société -->
            <div class="html2pdf__page-break"></div>
            <div class="document-page">
                <div class="pdf__header">
                    <div class="row">
                        <div class="col-4">
                            <img class="logo" v-if="sell.company" :src="'/logos/' + sell.company.prefix + '.png'">
                        </div>
                        <div class="offset-4 col-4 mt-2 text-end">
                            <img class="logo" src="/certif/smabtp.jpg" v-if="sell.company && sell.company.prefix != 'MP'">
                            <img class="logo" src="/certif/rge-qualibat.png" v-if="sell.company && sell.company.prefix != '3M'">
                        </div>
                    </div>
                    <div class="row mt-2">
                        <div class="col-12 text-center">
                            <div class="title">
                                BON DE COMMANDE<br>
                                N°{{ SellService.getNumber(sell.sellId, sell.created_date, sell.company) }}<br>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-3">
                        <div class="col-7">
                            <div class="info info--medium">
                                {{ sell.customer.firstname }} {{ sell.customer.lastname }}<br>
                                {{ sell.customer.address }}, {{ sell.customer.postcode }} {{ sell.customer.city }}<br>
                                {{ (sell.customer.phone != '') ? sell.customer.phone : '' }}{{ (sell.customer.mobile != '') ? (sell.customer.phone != '' ? ' - ' : '') + sell.customer.mobile : '' }}<br>
                                {{ sell.customer.email }}
                            </div>
                        </div>
                        <div class="col-5">
                            <div class="info info--medium">
                                Exemplaire société<br>
                                Date : {{ SellService.getDate(sell.created_date) }}<br>
                                <span v-if="sell.workDate">Date des travaux au plus tard : {{ SellService.getDate(sell.workDate) }}<br></span>
                                <b v-if="sell.workers && sell.workers != ''">Techniciens :</b> {{ sell.workers }}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Sections complémentaires identiques -->
                <div class="pdf__content">
                    <!-- Section remarques/détails -->
                    <div class="row mt-2" v-if="sell.details && sell.details != ''">
                        <div class="col-12">
                            <div class="section--bordered p-1">
                                <div class="title">Remarques/détails</div>
                                <div class="comment mt-1">{{ sell.details }}</div>
                            </div>
                        </div>
                    </div>

                    <!-- Section garanties -->
                    <div class="row mt-2">
                        <div class="col-12">
                            <div class="section--bordered p-1">
                                <div class="row">
                                    <div class="col-6">
                                        <div class="form-check">
                                            <input v-model="sell.tenyear" type="checkbox" class="form-check-input">
                                            <label class="form-check-label">Garantie décennale « 10 ans »</label>
                                        </div>
                                        <div class="form-check">
                                            <input v-model="sell.twoyear" type="checkbox" class="form-check-input">
                                            <label class="form-check-label">Responsabilité civile 2 ans</label>
                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="info">Suivi annuel : {{ sell.followup }}</div>
                                        <div class="info">Frais de dossier : {{ sell.fees }}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Section paiement -->
                    <div class="row mt-2">
                        <div class="col-12">
                            <div class="form-check d-inline-block me-3">
                                <input :checked="sell.payment_method == 'Comptant'" type="checkbox" class="form-check-input">
                                <label class="form-check-label">Paiement comptant</label>
                            </div>
                            <div class="form-check d-inline-block">
                                <input :checked="sell.payment_method == 'Financement'" type="checkbox" class="form-check-input">
                                <label class="form-check-label">Dossier de financement <span v-if="sell.payment_method == 'Financement'">: {{ sell.organism }}</span></label>
                            </div>
                        </div>
                    </div>

                    <!-- Section financement détaillé -->
                    <div class="row mt-2" v-if="sell.payment_method == 'Financement'">
                        <div class="col-12">
                            <div class="section--bordered p-1">
                                <div class="title mb-1">Détails du financement</div>
                                <div class="financial-grid" v-if="sell.financialSection">
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Prix comptant :</span>
                                            <span class="financial-value">{{ sell.financialSection.price ? formatPrice(sell.financialSection.price) : '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">Versement initial :</span>
                                            <span class="financial-value">{{ sell.financialSection.deposit ? formatPrice(sell.financialSection.deposit) : '-' }}</span>
                                        </div>
                                    </div>
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Montant du crédit :</span>
                                            <span class="financial-value">{{ sell.financialSection.credit ? formatPrice(sell.financialSection.credit) : '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">Coût total du crédit :</span>
                                            <span class="financial-value">{{ sell.financialSection.total ? formatPrice(sell.financialSection.total) : '-' }}</span>
                                        </div>
                                    </div>
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Mensualité sans assurance :</span>
                                            <span class="financial-value">{{ sell.financialSection.monthly ? formatPrice(sell.financialSection.monthly) : '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">Mensualité avec assurance :</span>
                                            <span class="financial-value">{{ sell.financialSection.monthlyWithIns ? formatPrice(sell.financialSection.monthlyWithIns) : '-' }}</span>
                                        </div>
                                    </div>
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Durée :</span>
                                            <span class="financial-value">{{ sell.financialSection.duration || '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">Nombre de mensualités :</span>
                                            <span class="financial-value">{{ sell.financialSection.months || '-' }}</span>
                                        </div>
                                    </div>
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Taux débiteur :</span>
                                            <span class="financial-value">{{ sell.financialSection.rate ? sell.financialSection.rate + '%' : '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">TAEG :</span>
                                            <span class="financial-value">{{ sell.financialSection.taeg ? sell.financialSection.taeg + '%' : '-' }}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Conditions générales -->
                    <div class="row mt-3">
                        <div class="col-12">
                            <div class="form-check">
                                <input type="checkbox" class="form-check-input">
                                <label class="form-check-label">Je certifie avoir lu et accepté les conditions générales de la société {{ sell.company ? sell.company.name : '' }}.</label>
                            </div>
                        </div>
                    </div>

                    <!-- Section totaux et signature -->
                    <div class="row mt-3">
                        <div class="col-6">
                            <div class="info info--small">
                                Selon les informations fournies par nos soins, cette commande est calculée avec un taux de TVA à 10%, ce taux ne s'applique que pour un local de plus de deux ans, affecté totalement ou principalement à l'habitation (plus de 50% de la superficie). Elle ne pourra être applicable qu'après renvoi de l'attestation jointe.
                            </div>
                            <div class="info mt-3">
                                Travaux effectués au prix de<br>
                                > <strong>TOTAL HT</strong> {{ formatPrice(sell.total) }}<br>
                                > <strong>TOTAL TTC</strong> {{ formatPrice(sell.totalWithTaxes) }}
                            </div>
                            <div class="info mt-3">
                                En toutes lettres : {{ getTotalInWords() }}
                            </div>
                            <div class="info mt-2">
                                Fait à {{ getCompanyCity() }}
                            </div>
                            <div class="info mt-1">
                                Le {{ getCurrentDate() }}
                            </div>
                        </div>
                        <div class="col-6">
                            <table class="table table-nowrap table-centered mb-0 table-slim">
                                <tbody>
                                    <tr>
                                        <td><strong>Total HT</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.total) }}</td>
                                        <td>
                                            <div class="form-check">
                                                <input type="checkbox" class="form-check-input">
                                                <label class="form-check-label">Chèques</label>
                                            </div>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td><strong>TVA</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.totalTaxes) }}</td>
                                        <td></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Total TTC</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.totalWithTaxes) }}</td>
                                        <td></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Acompte</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.depositAmount || 0) }}</td>
                                        <td></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Solde</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.remainingBalance || sell.totalWithTaxes || 0) }}</td>
                                        <td></td>
                                    </tr>
                                </tbody>
                            </table>

                            <div class="section--bordered p-1 info pb-6 mt-3">
                                <div class="info--large">SIGNATURE DU CLIENT</div>
                                <small>Précédée de la mention "Bon pour accord"</small><br>
                                <small>Devis reçu avant l'exécution des travaux</small>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="page-footer">
                    <div class="row mt-3">
                        <div class="col-12">
                            <div class="info info--small text-center" v-if="sell.company">
                                {{ sell.company.legal }}<br>
                                {{ sell.company.name }} - {{ sell.company.address }} {{ sell.company.postcode }} <span class="uppercase">{{ sell.company.city }}</span> - {{ sell.company.telephone }} - {{ sell.company.email }}
                            </div>
                            <div class="small-square">Paraphe</div>
                            <div class="page-number">Page 4 sur 8</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- DEVIS CLIENT - Pages 5 et 6 -->
        <div class="html2pdf__page-break"></div>
        <div class="document-section" id="devis-client">
            <!-- Page 5 - Devis client -->
            <div class="document-page">
                <div class="pdf__header">
                    <div class="row">
                        <div class="col-4">
                            <img class="logo" v-if="sell.company" :src="'/logos/' + sell.company.prefix + '.png'">
                        </div>
                        <div class="offset-4 col-4 mt-2 text-end">
                            <img class="logo" src="/certif/smabtp.jpg" v-if="sell.company && sell.company.prefix != 'MP'">
                            <img class="logo" src="/certif/rge-qualibat.png" v-if="sell.company && sell.company.prefix != '3M'">
                        </div>
                    </div>
                    <div class="row mt-2">
                        <div class="col-12 text-center">
                            <div class="title">
                                DEVIS<br>
                                N°{{ SellService.getNumber(sell.sellId, sell.created_date, sell.company) }}<br>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-3">
                        <div class="col-7">
                            <div class="info info--medium">
                                {{ sell.customer.firstname }} {{ sell.customer.lastname }}<br>
                                {{ sell.customer.address }}, {{ sell.customer.postcode }} {{ sell.customer.city }}<br>
                                {{ (sell.customer.phone != '') ? sell.customer.phone : '' }}{{ (sell.customer.mobile != '') ? (sell.customer.phone != '' ? ' - ' : '') + sell.customer.mobile : '' }}<br>
                                {{ sell.customer.email }}
                            </div>
                        </div>
                        <div class="col-5">
                            <div class="info info--medium">
                                Exemplaire client<br>
                                Date : {{ SellService.getDate(sell.created_date) }}<br>
                                <span v-if="sell.workDate">Date des travaux au plus tard : {{ SellService.getDate(sell.workDate) }}<br></span>
                                <b v-if="sell.workers && sell.workers != ''">Techniciens :</b> {{ sell.workers }}
                            </div>
                        </div>
                    </div>
                </div>

                <div class="pdf__content">
                    <!-- Premier chunk de prestations -->
                    <div class="row mt-2">
                        <div class="col-12">
                            <table class="table table-nowrap table-centered mb-0 table-slim services">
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
                                    <tr v-for="item in getSmartServiceChunks(sell.sellItems)[0]" :key="item.id" class="service-row">
                                        <td class="service-title">
                                            <strong>{{ item.title }}</strong>
                                        </td>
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
                </div>

                <div class="page-footer">
                    <div class="row mt-3">
                        <div class="col-12">
                            <div class="info info--small text-center" v-if="sell.company">
                                {{ sell.company.legal }}<br>
                                {{ sell.company.name }} - {{ sell.company.address }} {{ sell.company.postcode }} <span class="uppercase">{{ sell.company.city }}</span> - {{ sell.company.telephone }} - {{ sell.company.email }}
                            </div>
                            <div class="page-number">Page 5 sur 8</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Pages supplémentaires pour les prestations qui débordent -->
            <template v-for="(chunk, chunkIndex) in getSmartServiceChunks(sell.sellItems).slice(1)">
                <div class="html2pdf__page-break" :key="'break-dc-' + chunkIndex"></div>
                <div class="document-page" :key="'page-dc-' + chunkIndex">
                    <!-- Header identique -->
                    <div class="pdf__header">
                        <div class="row">
                            <div class="col-4">
                                <img class="logo" v-if="sell.company" :src="'/logos/' + sell.company.prefix + '.png'">
                            </div>
                            <div class="offset-4 col-4 mt-2 text-end">
                                <img class="logo" src="/certif/smabtp.jpg" v-if="sell.company && sell.company.prefix != 'MP'">
                                <img class="logo" src="/certif/rge-qualibat.png" v-if="sell.company && sell.company.prefix != '3M'">
                            </div>
                        </div>
                        <div class="row mt-2">
                            <div class="col-12 text-center">
                                <div class="title">
                                    DEVIS<br>
                                    N°{{ SellService.getNumber(sell.sellId, sell.created_date, sell.company) }}<br>
                                </div>
                            </div>
                        </div>
                        <div class="row mt-3">
                            <div class="col-7">
                                <div class="info info--medium">
                                    {{ sell.customer.firstname }} {{ sell.customer.lastname }}<br>
                                    {{ sell.customer.address }}, {{ sell.customer.postcode }} {{ sell.customer.city }}<br>
                                    {{ (sell.customer.phone != '') ? sell.customer.phone : '' }}{{ (sell.customer.mobile != '') ? (sell.customer.phone != '' ? ' - ' : '') + sell.customer.mobile : '' }}<br>
                                    {{ sell.customer.email }}
                                </div>
                            </div>
                            <div class="col-5">
                                <div class="info info--medium">
                                    Exemplaire client<br>
                                    Date : {{ SellService.getDate(sell.created_date) }}<br>
                                    <span v-if="sell.workDate">Date des travaux au plus tard : {{ SellService.getDate(sell.workDate) }}<br></span>
                                    <b v-if="sell.workers && sell.workers != ''">Techniciens :</b> {{ sell.workers }}
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Content avec le chunk de prestations -->
                    <div class="pdf__content">
                        <div class="row mt-2">
                            <div class="col-12">
                                <table class="table table-nowrap table-centered mb-0 table-slim services">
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
                                        <tr v-for="item in chunk" :key="item.id" class="service-row">
                                            <td class="service-title">
                                                <strong>{{ item.title }}</strong>
                                            </td>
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
                    </div>

                    <!-- Page footer avec informations société -->
                    <div class="page-footer">
                        <div class="row mt-3">
                            <div class="col-12">
                                <div class="info info--small text-center" v-if="sell.company">
                                    {{ sell.company.legal }}<br>
                                    {{ sell.company.name }} - {{ sell.company.address }} {{ sell.company.postcode }} <span class="uppercase">{{ sell.company.city }}</span> - {{ sell.company.telephone }} - {{ sell.company.email }}
                                </div>
                                <div class="page-number">Page {{ chunkIndex + 6 }} sur 8</div>
                            </div>
                        </div>
                    </div>
                </div>
            </template>

            <!-- Page 6 - Suite devis client -->
            <div class="html2pdf__page-break"></div>
            <div class="document-page">
                <div class="pdf__header">
                    <div class="row">
                        <div class="col-4">
                            <img class="logo" v-if="sell.company" :src="'/logos/' + sell.company.prefix + '.png'">
                        </div>
                        <div class="offset-4 col-4 mt-2 text-end">
                            <img class="logo" src="/certif/smabtp.jpg" v-if="sell.company && sell.company.prefix != 'MP'">
                            <img class="logo" src="/certif/rge-qualibat.png" v-if="sell.company && sell.company.prefix != '3M'">
                        </div>
                    </div>
                    <div class="row mt-2">
                        <div class="col-12 text-center">
                            <div class="title">
                                DEVIS<br>
                                N°{{ SellService.getNumber(sell.sellId, sell.created_date, sell.company) }}<br>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-3">
                        <div class="col-7">
                            <div class="info info--medium">
                                {{ sell.customer.firstname }} {{ sell.customer.lastname }}<br>
                                {{ sell.customer.address }}, {{ sell.customer.postcode }} {{ sell.customer.city }}<br>
                                {{ (sell.customer.phone != '') ? sell.customer.phone : '' }}{{ (sell.customer.mobile != '') ? (sell.customer.phone != '' ? ' - ' : '') + sell.customer.mobile : '' }}<br>
                                {{ sell.customer.email }}
                            </div>
                        </div>
                        <div class="col-5">
                            <div class="info info--medium">
                                Exemplaire client<br>
                                Date : {{ SellService.getDate(sell.created_date) }}<br>
                                <span v-if="sell.workDate">Date des travaux au plus tard : {{ SellService.getDate(sell.workDate) }}<br></span>
                                <b v-if="sell.workers && sell.workers != ''">Techniciens :</b> {{ sell.workers }}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Sections complémentaires -->
                <div class="pdf__content">
                    <!-- Section remarques/détails -->
                    <div class="row mt-2" v-if="sell.details && sell.details != ''">
                        <div class="col-12">
                            <div class="section--bordered p-1">
                                <div class="title">Remarques/détails</div>
                                <div class="comment mt-1">{{ sell.details }}</div>
                            </div>
                        </div>
                    </div>

                    <!-- Section garanties -->
                    <div class="row mt-2">
                        <div class="col-12">
                            <div class="section--bordered p-1">
                                <div class="row">
                                    <div class="col-6">
                                        <div class="form-check">
                                            <input v-model="sell.tenyear" type="checkbox" class="form-check-input">
                                            <label class="form-check-label">Garantie décennale « 10 ans »</label>
                                        </div>
                                        <div class="form-check">
                                            <input v-model="sell.twoyear" type="checkbox" class="form-check-input">
                                            <label class="form-check-label">Responsabilité civile 2 ans</label>
                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="info">Suivi annuel : {{ sell.followup }}</div>
                                        <div class="info">Frais de dossier : {{ sell.fees }}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Section paiement -->
                    <div class="row mt-2">
                        <div class="col-12">
                            <div class="form-check d-inline-block me-3">
                                <input :checked="sell.payment_method == 'Comptant'" type="checkbox" class="form-check-input">
                                <label class="form-check-label">Paiement comptant</label>
                            </div>
                            <div class="form-check d-inline-block">
                                <input :checked="sell.payment_method == 'Financement'" type="checkbox" class="form-check-input">
                                <label class="form-check-label">Dossier de financement <span v-if="sell.payment_method == 'Financement'">: {{ sell.organism }}</span></label>
                            </div>
                        </div>
                    </div>

                    <!-- Section financement détaillé -->
                    <div class="row mt-2" v-if="sell.payment_method == 'Financement'">
                        <div class="col-12">
                            <div class="section--bordered p-1">
                                <div class="title mb-1">Détails du financement</div>
                                <div class="financial-grid" v-if="sell.financialSection">
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Prix comptant :</span>
                                            <span class="financial-value">{{ sell.financialSection.price ? formatPrice(sell.financialSection.price) : '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">Versement initial :</span>
                                            <span class="financial-value">{{ sell.financialSection.deposit ? formatPrice(sell.financialSection.deposit) : '-' }}</span>
                                        </div>
                                    </div>
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Montant du crédit :</span>
                                            <span class="financial-value">{{ sell.financialSection.credit ? formatPrice(sell.financialSection.credit) : '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">Coût total du crédit :</span>
                                            <span class="financial-value">{{ sell.financialSection.total ? formatPrice(sell.financialSection.total) : '-' }}</span>
                                        </div>
                                    </div>
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Mensualité sans assurance :</span>
                                            <span class="financial-value">{{ sell.financialSection.monthly ? formatPrice(sell.financialSection.monthly) : '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">Mensualité avec assurance :</span>
                                            <span class="financial-value">{{ sell.financialSection.monthlyWithIns ? formatPrice(sell.financialSection.monthlyWithIns) : '-' }}</span>
                                        </div>
                                    </div>
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Durée :</span>
                                            <span class="financial-value">{{ sell.financialSection.duration || '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">Nombre de mensualités :</span>
                                            <span class="financial-value">{{ sell.financialSection.months || '-' }}</span>
                                        </div>
                                    </div>
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Taux débiteur :</span>
                                            <span class="financial-value">{{ sell.financialSection.rate ? sell.financialSection.rate + '%' : '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">TAEG :</span>
                                            <span class="financial-value">{{ sell.financialSection.taeg ? sell.financialSection.taeg + '%' : '-' }}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Conditions générales -->
                    <div class="row mt-3">
                        <div class="col-12">
                            <div class="form-check">
                                <input type="checkbox" class="form-check-input">
                                <label class="form-check-label">Je certifie avoir lu et accepté les conditions générales de la société {{ sell.company ? sell.company.name : '' }}.</label>
                            </div>
                        </div>
                    </div>

                    <!-- Section totaux et signature -->
                    <div class="row mt-3">
                        <div class="col-6">
                            <div class="info info--small">
                                Selon les informations fournies par nos soins, cette commande est calculée avec un taux de TVA à 10%, ce taux ne s'applique que pour un local de plus de deux ans, affecté totalement ou principalement à l'habitation (plus de 50% de la superficie). Elle ne pourra être applicable qu'après renvoi de l'attestation jointe.
                            </div>
                            <div class="info mt-3">
                                Travaux effectués au prix de<br>
                                > <strong>TOTAL HT</strong> {{ formatPrice(sell.total) }}<br>
                                > <strong>TOTAL TTC</strong> {{ formatPrice(sell.totalWithTaxes) }}
                            </div>
                            <div class="info mt-3">
                                En toutes lettres : {{ getTotalInWords() }}
                            </div>
                            <div class="info mt-2">
                                Fait à {{ getCompanyCity() }}
                            </div>
                            <div class="info mt-1">
                                Le {{ getCurrentDate() }}
                            </div>
                        </div>
                        <div class="col-6">
                            <table class="table table-nowrap table-centered mb-0 table-slim">
                                <tbody>
                                    <tr>
                                        <td><strong>Total HT</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.total) }}</td>
                                        <td>
                                            <div class="form-check">
                                                <input type="checkbox" class="form-check-input">
                                                <label class="form-check-label">Chèques</label>
                                            </div>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td><strong>TVA</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.totalTaxes) }}</td>
                                        <td></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Total TTC</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.totalWithTaxes) }}</td>
                                        <td></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Acompte</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.depositAmount || 0) }}</td>
                                        <td></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Solde</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.remainingBalance || sell.totalWithTaxes || 0) }}</td>
                                        <td></td>
                                    </tr>
                                </tbody>
                            </table>

                            <div class="section--bordered p-1 info pb-6 mt-3">
                                <div class="info--large">SIGNATURE DU CLIENT</div>
                                <small>Précédée de la mention "Bon pour accord"</small><br>
                                <small>Devis reçu avant l'exécution des travaux</small>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="page-footer">
                    <div class="row mt-3">
                        <div class="col-12">
                            <div class="info info--small text-center" v-if="sell.company">
                                {{ sell.company.legal }}<br>
                                {{ sell.company.name }} - {{ sell.company.address }} {{ sell.company.postcode }} <span class="uppercase">{{ sell.company.city }}</span> - {{ sell.company.telephone }} - {{ sell.company.email }}
                            </div>
                            <div class="small-square">Paraphe</div>
                            <div class="page-number">Page 6 sur 8</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- DEVIS SOCIÉTÉ - Pages 7 et 8 -->
        <div class="html2pdf__page-break"></div>
        <div class="document-section" id="devis-societe">
            <!-- Page 7 - Devis société -->
            <div class="document-page">
                <div class="pdf__header">
                    <div class="row">
                        <div class="col-4">
                            <img class="logo" v-if="sell.company" :src="'/logos/' + sell.company.prefix + '.png'">
                        </div>
                        <div class="offset-4 col-4 mt-2 text-end">
                            <img class="logo" src="/certif/smabtp.jpg" v-if="sell.company && sell.company.prefix != 'MP'">
                            <img class="logo" src="/certif/rge-qualibat.png" v-if="sell.company && sell.company.prefix != '3M'">
                        </div>
                    </div>
                    <div class="row mt-2">
                        <div class="col-12 text-center">
                            <div class="title">
                                DEVIS<br>
                                N°{{ SellService.getNumber(sell.sellId, sell.created_date, sell.company) }}<br>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-3">
                        <div class="col-7">
                            <div class="info info--medium">
                                {{ sell.customer.firstname }} {{ sell.customer.lastname }}<br>
                                {{ sell.customer.address }}, {{ sell.customer.postcode }} {{ sell.customer.city }}<br>
                                {{ (sell.customer.phone != '') ? sell.customer.phone : '' }}{{ (sell.customer.mobile != '') ? (sell.customer.phone != '' ? ' - ' : '') + sell.customer.mobile : '' }}<br>
                                {{ sell.customer.email }}
                            </div>
                        </div>
                        <div class="col-5">
                            <div class="info info--medium">
                                Exemplaire société<br>
                                Date : {{ SellService.getDate(sell.created_date) }}<br>
                                <span v-if="sell.workDate">Date des travaux au plus tard : {{ SellService.getDate(sell.workDate) }}<br></span>
                                <b v-if="sell.workers && sell.workers != ''">Techniciens :</b> {{ sell.workers }}
                            </div>
                        </div>
                    </div>
                </div>

                <div class="pdf__content">
                    <!-- Premier chunk de prestations -->
                    <div class="row mt-2">
                        <div class="col-12">
                            <table class="table table-nowrap table-centered mb-0 table-slim services">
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
                                    <tr v-for="item in getSmartServiceChunks(sell.sellItems)[0]" :key="item.id" class="service-row">
                                        <td class="service-title">
                                            <strong>{{ item.title }}</strong>
                                        </td>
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
                </div>

                <div class="page-footer">
                    <div class="row mt-3">
                        <div class="col-12">
                            <div class="info info--small text-center" v-if="sell.company">
                                {{ sell.company.legal }}<br>
                                {{ sell.company.name }} - {{ sell.company.address }} {{ sell.company.postcode }} <span class="uppercase">{{ sell.company.city }}</span> - {{ sell.company.telephone }} - {{ sell.company.email }}
                            </div>
                            <div class="page-number">Page 7 sur 8</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Pages supplémentaires pour les prestations qui débordent -->
            <template v-for="(chunk, chunkIndex) in getSmartServiceChunks(sell.sellItems).slice(1)">
                <div class="html2pdf__page-break" :key="'break-ds-' + chunkIndex"></div>
                <div class="document-page" :key="'page-ds-' + chunkIndex">
                    <!-- Header identique -->
                    <div class="pdf__header">
                        <div class="row">
                            <div class="col-4">
                                <img class="logo" v-if="sell.company" :src="'/logos/' + sell.company.prefix + '.png'">
                            </div>
                            <div class="offset-4 col-4 mt-2 text-end">
                                <img class="logo" src="/certif/smabtp.jpg" v-if="sell.company && sell.company.prefix != 'MP'">
                                <img class="logo" src="/certif/rge-qualibat.png" v-if="sell.company && sell.company.prefix != '3M'">
                            </div>
                        </div>
                        <div class="row mt-2">
                            <div class="col-12 text-center">
                                <div class="title">
                                    DEVIS<br>
                                    N°{{ SellService.getNumber(sell.sellId, sell.created_date, sell.company) }}<br>
                                </div>
                            </div>
                        </div>
                        <div class="row mt-3">
                            <div class="col-7">
                                <div class="info info--medium">
                                    {{ sell.customer.firstname }} {{ sell.customer.lastname }}<br>
                                    {{ sell.customer.address }}, {{ sell.customer.postcode }} {{ sell.customer.city }}<br>
                                    {{ (sell.customer.phone != '') ? sell.customer.phone : '' }}{{ (sell.customer.mobile != '') ? (sell.customer.phone != '' ? ' - ' : '') + sell.customer.mobile : '' }}<br>
                                    {{ sell.customer.email }}
                                </div>
                            </div>
                            <div class="col-5">
                                <div class="info info--medium">
                                    Exemplaire société<br>
                                    Date : {{ SellService.getDate(sell.created_date) }}<br>
                                    <span v-if="sell.workDate">Date des travaux au plus tard : {{ SellService.getDate(sell.workDate) }}<br></span>
                                    <b v-if="sell.workers && sell.workers != ''">Techniciens :</b> {{ sell.workers }}
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Content avec le chunk de prestations -->
                    <div class="pdf__content">
                        <div class="row mt-2">
                            <div class="col-12">
                                <table class="table table-nowrap table-centered mb-0 table-slim services">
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
                                        <tr v-for="item in chunk" :key="item.id" class="service-row">
                                            <td class="service-title">
                                                <strong>{{ item.title }}</strong>
                                            </td>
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
                    </div>

                    <!-- Page footer avec informations société -->
                    <div class="page-footer">
                        <div class="row mt-3">
                            <div class="col-12">
                                <div class="info info--small text-center" v-if="sell.company">
                                    {{ sell.company.legal }}<br>
                                    {{ sell.company.name }} - {{ sell.company.address }} {{ sell.company.postcode }} <span class="uppercase">{{ sell.company.city }}</span> - {{ sell.company.telephone }} - {{ sell.company.email }}
                                </div>
                                <div class="page-number">Page {{ chunkIndex + 8 }} sur 8</div>
                            </div>
                        </div>
                    </div>
                </div>
            </template>

            <!-- Page 8 - Suite devis société -->
            <div class="html2pdf__page-break"></div>
            <div class="document-page">
                <div class="pdf__header">
                    <div class="row">
                        <div class="col-4">
                            <img class="logo" v-if="sell.company" :src="'/logos/' + sell.company.prefix + '.png'">
                        </div>
                        <div class="offset-4 col-4 mt-2 text-end">
                            <img class="logo" src="/certif/smabtp.jpg" v-if="sell.company && sell.company.prefix != 'MP'">
                            <img class="logo" src="/certif/rge-qualibat.png" v-if="sell.company && sell.company.prefix != '3M'">
                        </div>
                    </div>
                    <div class="row mt-2">
                        <div class="col-12 text-center">
                            <div class="title">
                                DEVIS<br>
                                N°{{ SellService.getNumber(sell.sellId, sell.created_date, sell.company) }}<br>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-3">
                        <div class="col-7">
                            <div class="info info--medium">
                                {{ sell.customer.firstname }} {{ sell.customer.lastname }}<br>
                                {{ sell.customer.address }}, {{ sell.customer.postcode }} {{ sell.customer.city }}<br>
                                {{ (sell.customer.phone != '') ? sell.customer.phone : '' }}{{ (sell.customer.mobile != '') ? (sell.customer.phone != '' ? ' - ' : '') + sell.customer.mobile : '' }}<br>
                                {{ sell.customer.email }}
                            </div>
                        </div>
                        <div class="col-5">
                            <div class="info info--medium">
                                Exemplaire société<br>
                                Date : {{ SellService.getDate(sell.created_date) }}<br>
                                <span v-if="sell.workDate">Date des travaux au plus tard : {{ SellService.getDate(sell.workDate) }}<br></span>
                                <b v-if="sell.workers && sell.workers != ''">Techniciens :</b> {{ sell.workers }}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Sections complémentaires -->
                <div class="pdf__content">
                    <!-- Section remarques/détails -->
                    <div class="row mt-2" v-if="sell.details && sell.details != ''">
                        <div class="col-12">
                            <div class="section--bordered p-1">
                                <div class="title">Remarques/détails</div>
                                <div class="comment mt-1">{{ sell.details }}</div>
                            </div>
                        </div>
                    </div>

                    <!-- Section garanties -->
                    <div class="row mt-2">
                        <div class="col-12">
                            <div class="section--bordered p-1">
                                <div class="row">
                                    <div class="col-6">
                                        <div class="form-check">
                                            <input v-model="sell.tenyear" type="checkbox" class="form-check-input">
                                            <label class="form-check-label">Garantie décennale « 10 ans »</label>
                                        </div>
                                        <div class="form-check">
                                            <input v-model="sell.twoyear" type="checkbox" class="form-check-input">
                                            <label class="form-check-label">Responsabilité civile 2 ans</label>
                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="info">Suivi annuel : {{ sell.followup }}</div>
                                        <div class="info">Frais de dossier : {{ sell.fees }}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Section paiement -->
                    <div class="row mt-2">
                        <div class="col-12">
                            <div class="form-check d-inline-block me-3">
                                <input :checked="sell.payment_method == 'Comptant'" type="checkbox" class="form-check-input">
                                <label class="form-check-label">Paiement comptant</label>
                            </div>
                            <div class="form-check d-inline-block">
                                <input :checked="sell.payment_method == 'Financement'" type="checkbox" class="form-check-input">
                                <label class="form-check-label">Dossier de financement <span v-if="sell.payment_method == 'Financement'">: {{ sell.organism }}</span></label>
                            </div>
                        </div>
                    </div>

                    <!-- Section financement détaillé -->
                    <div class="row mt-2" v-if="sell.payment_method == 'Financement'">
                        <div class="col-12">
                            <div class="section--bordered p-1">
                                <div class="title mb-1">Détails du financement</div>
                                <div class="financial-grid" v-if="sell.financialSection">
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Prix comptant :</span>
                                            <span class="financial-value">{{ sell.financialSection.price ? formatPrice(sell.financialSection.price) : '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">Versement initial :</span>
                                            <span class="financial-value">{{ sell.financialSection.deposit ? formatPrice(sell.financialSection.deposit) : '-' }}</span>
                                        </div>
                                    </div>
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Montant du crédit :</span>
                                            <span class="financial-value">{{ sell.financialSection.credit ? formatPrice(sell.financialSection.credit) : '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">Coût total du crédit :</span>
                                            <span class="financial-value">{{ sell.financialSection.total ? formatPrice(sell.financialSection.total) : '-' }}</span>
                                        </div>
                                    </div>
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Mensualité sans assurance :</span>
                                            <span class="financial-value">{{ sell.financialSection.monthly ? formatPrice(sell.financialSection.monthly) : '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">Mensualité avec assurance :</span>
                                            <span class="financial-value">{{ sell.financialSection.monthlyWithIns ? formatPrice(sell.financialSection.monthlyWithIns) : '-' }}</span>
                                        </div>
                                    </div>
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Durée :</span>
                                            <span class="financial-value">{{ sell.financialSection.duration || '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">Nombre de mensualités :</span>
                                            <span class="financial-value">{{ sell.financialSection.months || '-' }}</span>
                                        </div>
                                    </div>
                                    <div class="financial-row">
                                        <div class="financial-item">
                                            <span class="financial-label">Taux débiteur :</span>
                                            <span class="financial-value">{{ sell.financialSection.rate ? sell.financialSection.rate + '%' : '-' }}</span>
                                        </div>
                                        <div class="financial-item">
                                            <span class="financial-label">TAEG :</span>
                                            <span class="financial-value">{{ sell.financialSection.taeg ? sell.financialSection.taeg + '%' : '-' }}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Conditions générales -->
                    <div class="row mt-3">
                        <div class="col-12">
                            <div class="form-check">
                                <input type="checkbox" class="form-check-input">
                                <label class="form-check-label">Je certifie avoir lu et accepté les conditions générales de la société {{ sell.company ? sell.company.name : '' }}.</label>
                            </div>
                        </div>
                    </div>

                    <!-- Section totaux et signature -->
                    <div class="row mt-3">
                        <div class="col-6">
                            <div class="info info--small">
                                Selon les informations fournies par nos soins, cette commande est calculée avec un taux de TVA à 10%, ce taux ne s'applique que pour un local de plus de deux ans, affecté totalement ou principalement à l'habitation (plus de 50% de la superficie). Elle ne pourra être applicable qu'après renvoi de l'attestation jointe.
                            </div>
                            <div class="info mt-3">
                                Travaux effectués au prix de<br>
                                > <strong>TOTAL HT</strong> {{ formatPrice(sell.total) }}<br>
                                > <strong>TOTAL TTC</strong> {{ formatPrice(sell.totalWithTaxes) }}
                            </div>
                            <div class="info mt-3">
                                En toutes lettres : {{ getTotalInWords() }}
                            </div>
                            <div class="info mt-2">
                                Fait à {{ getCompanyCity() }}
                            </div>
                            <div class="info mt-1">
                                Le {{ getCurrentDate() }}
                            </div>
                        </div>
                        <div class="col-6">
                            <table class="table table-nowrap table-centered mb-0 table-slim">
                                <tbody>
                                    <tr>
                                        <td><strong>Total HT</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.total) }}</td>
                                        <td>
                                            <div class="form-check">
                                                <input type="checkbox" class="form-check-input">
                                                <label class="form-check-label">Chèques</label>
                                            </div>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td><strong>TVA</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.totalTaxes) }}</td>
                                        <td></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Total TTC</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.totalWithTaxes) }}</td>
                                        <td></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Acompte</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.depositAmount || 0) }}</td>
                                        <td></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Solde</strong></td>
                                        <td class="text-end">{{ formatPrice(sell.remainingBalance || sell.totalWithTaxes || 0) }}</td>
                                        <td></td>
                                    </tr>
                                </tbody>
                            </table>

                            <div class="section--bordered p-1 info pb-6 mt-3">
                                <div class="info--large">SIGNATURE DU CLIENT</div>
                                <small>Précédée de la mention "Bon pour accord"</small><br>
                                <small>Devis reçu avant l'exécution des travaux</small>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="page-footer">
                    <div class="row mt-3">
                        <div class="col-12">
                            <div class="info info--small text-center" v-if="sell.company">
                                {{ sell.company.legal }}<br>
                                {{ sell.company.name }} - {{ sell.company.address }} {{ sell.company.postcode }} <span class="uppercase">{{ sell.company.city }}</span> - {{ sell.company.telephone }} - {{ sell.company.email }}
                            </div>
                            <div class="small-square">Paraphe</div>
                            <div class="page-number">Page 8 sur 8</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
    import SellService from "../../services/sell.service";

    export default {
        name: 'CompleteDocumentsPdf',
        data() {
            return {
                SellService: SellService
            }
        },
        props: ['sell', 'sellIsLoaded'],
        methods: {
            formatPrice(price) {
                if (!price) return '0,000 €';
                return parseFloat(price).toLocaleString('fr-FR', {
                    minimumFractionDigits: 3,
                    maximumFractionDigits: 3
                }) + ' €';
            },
            // Diviser intelligemment les prestations pour pagination avec en-tête répété
            getSmartServiceChunks(items) {
                if (!items || items.length === 0) return [];

                const chunks = [];
                const firstPageSize = 6;  // Premier chunk plus petit car il y a le header du document
                const otherPagesSize = 12; // Chunks suivants plus grands car page complète disponible

                // Premier chunk
                if (items.length <= firstPageSize) {
                    chunks.push(items);
                } else {
                    chunks.push(items.slice(0, firstPageSize));

                    // Chunks suivants
                    let remaining = items.slice(firstPageSize);
                    while (remaining.length > 0) {
                        chunks.push(remaining.slice(0, otherPagesSize));
                        remaining = remaining.slice(otherPagesSize);
                    }
                }

                return chunks;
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

                        if (tensDigit === 7) {
                            // Soixante-dix
                            result += 'soixante';
                            if (onesDigit === 1) {
                                result += ' et onze';
                            } else if (onesDigit > 0) {
                                result += '-' + teens[onesDigit];
                            } else {
                                result += '-dix';
                            }
                        } else if (tensDigit === 9) {
                            // Quatre-vingt-dix
                            result += 'quatre-vingt';
                            if (onesDigit > 0) {
                                result += '-' + teens[onesDigit];
                            } else {
                                result += '-dix';
                            }
                        } else if (tensDigit === 8) {
                            // Quatre-vingt (avec s si pas de unité)
                            result += 'quatre-vingt';
                            if (onesDigit === 0) {
                                result += 's';
                            } else {
                                result += '-' + ones[onesDigit];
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
                    // S'assurer que le nombre est bien formaté avec 2 décimales maximum
                    const amount = Math.round(parseFloat(this.sell.totalWithTaxes) * 100) / 100;
                    console.log('Montant original:', this.sell.totalWithTaxes, 'Montant formaté:', amount);
                    return this.numberToWords(amount);
                }
                return '';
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

    .pb-6 {
        padding-bottom: 6em !important;
    }

    .uppercase {
        text-transform: uppercase;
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

    .small-square {
        width: 40px;
        height: 40px;
        position: absolute;
        right: 10px;
        top: 5px;
        font-size: 7px;
        padding: 3px;
    }

    .pdf-container {
        max-width: 100%;
        padding: 0 10px;
        margin: 0 auto;
        box-sizing: border-box;
    }

    .document-page {
        min-height: 1080px;
        position: relative;
        padding-top: 30px;
        padding-bottom: 120px;
    }

    .page-footer {
        position: absolute;
        bottom: 20px;
        left: 0;
        right: 0;
        padding: 0 20px;
    }

    .page-number {
        text-align: right;
        margin-top: 10px;
        font-size: 10px;
    }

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

    .row {
        margin-left: 0;
        margin-right: 0;
        break-inside: avoid;
    }

    .col-4 { flex: 0 0 33.333333%; max-width: 33.333333%; padding: 0 15px; }
    .col-5 { flex: 0 0 41.666667%; max-width: 41.666667%; padding: 0 15px; }
    .col-6 { flex: 0 0 50%; max-width: 50%; padding: 0 15px; }
    .col-7 { flex: 0 0 58.333333%; max-width: 58.333333%; padding: 0 15px; }
    .col-12 { flex: 0 0 100%; max-width: 100%; padding: 0 15px; }
    .offset-4 { margin-left: 33.333333%; }

    .text-center { text-align: center; }
    .text-end { text-align: right; }
    .mt-1 { margin-top: 0.25rem; }
    .mt-2 { margin-top: 0.5rem; }
    .mt-3 { margin-top: 1rem; }
    .mb-0 { margin-bottom: 0; }
    .me-3 { margin-right: 1rem; }
    .p-1 { padding: 0.25rem; }
    .d-inline-block { display: inline-block; }

    .form-check {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        margin-bottom: 0.25rem;
    }

    .form-check-input {
        width: 12px;
        height: 12px;
        margin-right: 0.25rem;
    }

    .form-check-label {
        color: black;
        line-height: 1.5;
    }

    .pdf__header {
        margin-bottom: 15px;
    }

    .pdf__content {
        page-break-inside: avoid;
    }

    // Bootstrap-like grid
    .row {
        display: flex;
        flex-wrap: wrap;
        margin: 0 -15px;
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

    // Financial grid styling
    .financial-grid {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
    }

    .financial-row {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
    }

    .financial-item {
        flex: 1;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.3rem 0.5rem;
        border: 1px solid #dee2e6;
        border-radius: 3px;
        background-color: #f8f9fa;
    }

    .financial-label {
        font-weight: 600;
        font-size: 0.65rem;
        color: #495057;
        white-space: nowrap;
    }

    .financial-value {
        font-weight: 500;
        font-size: 0.7rem;
        color: #000;
        text-align: right;
    }

    // Amélioration du tableau des prestations pour gérer le débordement
    .services {
        font-size: 0.55rem !important;

        thead th {
            font-size: 0.55rem;
            padding: 0.15rem 0.3rem !important;
            font-weight: 600;
            line-height: 1.1;
        }

        tbody td {
            font-size: 0.55rem;
            padding: 0.15rem 0.3rem !important;
            line-height: 1.1;
            max-height: 4.5rem;
            overflow: hidden;
        }

        td.service-title {
            max-width: 140px;
            strong {
                font-size: 0.55rem;
            }
        }

        td.description {
            max-width: 170px;
            font-size: 0.52rem;
            line-height: 1.1;
            max-height: 4.5rem;
            overflow: hidden;
            text-overflow: ellipsis;
        }
    }

    // Réduire l'espace vertical pour permettre plus de prestations
    .pdf__content {
        .row.mt-2 {
            margin-top: 0.2rem !important;
        }
        .row.mt-3 {
            margin-top: 0.4rem !important;
        }
    }

    // Réduire la taille du header pour gagner de l'espace
    .pdf__header {
        margin-bottom: 8px;

        .title {
            font-size: 0.7rem;
            margin-bottom: 0;
            line-height: 1.2;
        }

        .info--medium {
            font-size: 0.65rem;
            line-height: 1.2;
        }
    }

    // S'assurer que les sections bordées sont compactes
    .section--bordered {
        margin: 3px 0;
        padding: 3px;

        .title {
            font-size: 0.65rem;
            margin-bottom: 0.1rem;
            line-height: 1.2;
        }

        .info {
            font-size: 0.65rem;
            line-height: 1.2;
        }
    }
</style>