<template>
    <div class="pdf-container">
        <div class="pdf-page">
            <!-- Header -->
            <div class="header">
                <div class="logo-section">
                    <img v-if="companyLogo" :src="companyLogo" alt="Logo" class="company-logo">
                </div>
                <div class="header-info">
                    <h1>Compte Rendu - Prospects</h1>
                    <p class="report-date">{{ reportDate }}</p>
                </div>
            </div>

            <!-- Summary -->
            <div class="summary-section">
                <p><strong>Nombre de prospects sélectionnés :</strong> {{ prospectsData.length }}</p>
            </div>

            <!-- Table -->
            <div class="table-container">
                <table class="prospects-table">
                    <thead>
                        <tr>
                            <th>Nom</th>
                            <th>Statut</th>
                            <th>Date création</th>
                            <th>Date RDV</th>
                            <th>Heure</th>
                            <th>Commercial</th>
                            <th>Téléopérateur</th>
                            <th>Code postal</th>
                            <th>Téléphone</th>
                            <th>Commentaire</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(prospect, index) in prospectsData" :key="index">
                            <td>{{ prospect.Nom }}</td>
                            <td>{{ prospect.Statut }}</td>
                            <td>{{ prospect['Date création'] }}</td>
                            <td>{{ prospect['Date RDV'] }}</td>
                            <td>{{ prospect.Heure }}</td>
                            <td>{{ prospect.Commercial }}</td>
                            <td>{{ prospect['Téléopérateur'] }}</td>
                            <td>{{ prospect['Code postal'] }}</td>
                            <td>{{ prospect['Téléphone'] }}</td>
                            <td class="comment-cell">{{ prospect.Commentaire }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- Footer -->
            <div class="footer">
                <p>Document généré le {{ reportDate }}</p>
                <p>Groupe EMC - Tous droits réservés</p>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'ProspectsReportPdf',
    props: {
        prospectsData: {
            type: Array,
            required: true
        },
        reportDate: {
            type: String,
            required: true
        }
    },
    computed: {
        companyLogo() {
            // You can customize this based on the company
            return null; // Or return a logo URL if needed
        }
    }
}
</script>

<style scoped lang="scss">
.pdf-container {
    background: white;
    font-family: 'Arial', sans-serif;
    color: #333;
    padding: 20px 20px 40px 20px;
}

.pdf-page {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 3px solid #4a90e2;
    padding-bottom: 20px;
    margin-bottom: 30px;
}

.logo-section {
    .company-logo {
        max-height: 60px;
        width: auto;
    }
}

.header-info {
    text-align: right;

    h1 {
        color: #4a90e2;
        font-size: 28px;
        margin: 0 0 10px 0;
        font-weight: bold;
    }

    .report-date {
        color: #666;
        font-size: 14px;
        margin: 0;
    }
}

.summary-section {
    background: #f5f5f5;
    padding: 15px 20px;
    border-radius: 8px;
    margin-bottom: 25px;

    p {
        margin: 0;
        font-size: 14px;
    }
}

.table-container {
    margin-bottom: 30px;
    overflow-x: auto;
}

.prospects-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 11px;

    thead {
        background: #4a90e2;
        color: white;

        th {
            padding: 12px 8px;
            text-align: left;
            font-weight: bold;
            border: 1px solid #3a7bc8;
        }
    }

    tbody {
        tr {
            &:nth-child(even) {
                background: #f9f9f9;
            }

            &:hover {
                background: #f0f7ff;
            }
        }

        td {
            padding: 10px 8px;
            border: 1px solid #ddd;
            vertical-align: top;

            &.comment-cell {
                max-width: 350px;
                word-wrap: break-word;
                white-space: normal;
                font-size: 10px;
                line-height: 1.4;
            }
        }
    }
}

.footer {
    text-align: center;
    padding: 20px 10px 30px 10px;
    margin-top: 30px;
    border-top: 2px solid #e0e0e0;
    color: #777;
    font-size: 11px;

    p {
        margin: 5px 0;
        line-height: 1.6;
    }
}

/* Print styles */
@media print {
    .pdf-container {
        padding: 0;
    }

    .prospects-table {
        page-break-inside: avoid;
    }
}
</style>
