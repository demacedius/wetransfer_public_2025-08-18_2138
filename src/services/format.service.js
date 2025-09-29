class FormatService {
    unformatPrice(price) {
        return parseFloat(price.toString().replace(' ', '').replace(',', '.'));
    }
    
    formatPrice(price) {
        return price.toString().replace('.', ',');
    }
}

export default new FormatService();