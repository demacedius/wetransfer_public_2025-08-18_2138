export default class Sell {
    constructor(
        customer,
        createdDate,
        telesalesperson,
        paymentMethod,
        status,
        company,
        source,
        workDate,
        followup,
        fees
    ) {
        this.customer = customer;
        this.createdDate = createdDate;
        this.telesalesperson = telesalesperson;
        this.paymentMethod = paymentMethod;
        this.status = status;
        this.company = company;
        this.source = source;
        this.workDate = workDate;
        this.followup = followup;
        this.fees = fees;
        
        // Nouveaux champs avancés
        this.discountAmount = null;
        this.discountType = null; // 'percentage' ou 'amount'
        this.encashmentDate = null;
        this.fdrDate = null;
        this.depositAmount = null;
        this.balanceAmount = null;
        this.additionalSellers = [];
        this.customStatusComment = null;
        this.fileFeesDisabled = false;
        this.hasOfferedServices = false;
        this.offeredServicesDescription = null;
        this.items = []; // Prestations temporaires pour le wizard
    }
}