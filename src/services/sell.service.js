import moment from 'moment';

class SellService {
    constructor() {
        this.statusList = [
            {
              label: "En attente FDR",
              color: "light"
            },
            {
              label: "Dossier incomplet",
              color: "warning" // Jaune Bootstrap
            },
            {
              label: "VENTE A REVOIR",
              color: "warning" // Jaune Bootstrap
            },
            {
              label: "En attente pose",
              color: "info" // Bleu Bootstrap (compatible dropdown)
            },
            {
              label: "En attente paiement",
              color: "primary"
            },
            {
              label: "Encaissée",
              color: "success"
            },
            {
              label: "Annulée",
              color: "danger"
            },
            {
              label: "Impayé",
              color: "warning" // Orange (Bootstrap compatible)
            },
            {
              label: "Black List",
              color: "dark"
            },
            {
              label: "Autre",
              color: "secondary"
            }
        ];
        this.sourcesList = [
            "R1",
            "REF",
            "VA"
        ];
        this.financialSection = {
            price: 0,
            deposit: 0,
            credit: 0,
            monthly: 0,
            monthlyWithIns: 0,
            total: 0,
            duration: '',
            rate: 0,
            taeg: 0,
            months: ''
          }
    }

    getStatusColor(s) {
        var color = '';
        this.statusList.map((status) => {
            if (status.label == s) {
                color = status.color;
            }
        });
        return color;
    }

    getDate(created_date) {
        if (created_date) {
            let arr = created_date.split(' ');
            return arr[0];
          } else {
            return '';
          }
    }

    getTime(created_date) {
        if (created_date) {
            // Gérer différents formats de date
            let date;
            if (created_date.includes(' ')) {
                // Format "25/06/2024 11:30" ou "2024-06-25 11:30:00"
                if (created_date.includes('/')) {
                    // Format DD/MM/YYYY HH:mm
                    const parts = created_date.split(' ');
                    const dateParts = parts[0].split('/');
                    const timePart = parts[1] || '00:00';
                    // Convertir en format ISO
                    const isoDate = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}T${timePart}`;
                    date = new Date(isoDate);
                } else {
                    // Format ISO ou MySQL
                    date = new Date(created_date);
                }
            } else {
                // Format sans heure
                date = new Date(created_date);
            }
            
            // Vérifier si la date est valide
            if (isNaN(date.getTime())) {
                // Si invalid, extraire l'heure du texte si possible
                const timeMatch = created_date.match(/(\d{1,2}):(\d{2})/);
                if (timeMatch) {
                    return timeMatch[0];
                }
                return '-';
            }
            
            return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        } else {
            return '-';
        }
    }

    getNumber(id, created_date, company) {
        if (created_date) {
            let momentObj = moment(created_date, "DD/MM/YYYY H:i");
            let year = momentObj.format('YYYY');
            let month = momentObj.format('MM');

            const prefix = company && company.prefix ? company.prefix : 'XX';
            return year + '-' + month + '-' + prefix + '-' + id;
          } else {
            return '';
          }
    }
}

export default new SellService();