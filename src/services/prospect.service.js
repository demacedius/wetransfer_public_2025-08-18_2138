class ProspectService {
    constructor() {
        this.statusList = [
            {
                label: "A venir",
                color: "primary"
            },
            {
                label: "ABS/NRP",
                color: "danger"
            },
            {
                label: "RDC",
                color: "danger"
            },
            {
                label: "Entrée sans suite",
                color: "warning"
            },
            {
                label: "Vente",
                color: "success"
            },
            {
                label: "HORS CIBLE",
                color: "secondary"
            },
            {
                label: "PARTIEL",
                color: "warning"
            },
            {
                label: "A REPLACER",
                color: "info"
            },
            {
                label: "HORS SECTEUR",
                color: "secondary"
            },
            {
                label: "EN RDV",
                color: "primary"
            },
            {
                label: "REF AUTRE société",
                color: "secondary"
            }
        ];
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
}

export default new ProspectService();