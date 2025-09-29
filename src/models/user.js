export default class User {
    constructor(firstname, lastname, roles, email, enabled, binomialAllowed) {
        this.firstname = firstname;
        this.lastname = lastname;
        this.roles = roles;
        this.email = email;
        this.enabled = enabled;
        this.binomialAllowed = binomialAllowed;
    }
} 