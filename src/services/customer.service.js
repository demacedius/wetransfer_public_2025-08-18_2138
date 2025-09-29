class CustomerService {
    constructor() {
        this.statusList = [
            {
                label: "En cours",
                color: "primary"
            },
            {
              label: "Annulé",
              color: "danger"
            },
            {
              label: "Litige",
              color: "danger"
            },
            {
              label: "Encaissé",
              color: "success"
            },
            {
              label: "Impayé",
              color: "warning"
            },
            {
              label: "Black List",
              color: "dark"
            }
        ];
        this.fullStatusList = [
            {
                label: "Prospect",
                color: "info"
            },
            {
                label: "En cours",
                color: "primary"
            },
            {
              label: "Annulé",
              color: "danger"
            },
            {
              label: "Litige",
              color: "danger"
            },
            {
              label: "Encaissé",
              color: "success"
            },
            {
              label: "Impayé",
              color: "warning"
            },
            {
              label: "Black List",
              color: "dark"
            }
        ];
    }

    getStatusColor(s) {
        var color = '';
        this.fullStatusList.map((status) => {
            if (status.label == s) {
                color = status.color;
            }
        });
        return color;
    }
}

export default new CustomerService();