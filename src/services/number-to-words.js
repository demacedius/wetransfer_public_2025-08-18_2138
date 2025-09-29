class NumberToWords {
  constructor() {
    this.units = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'];
    this.teens = ['dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
    this.tens = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];
  }

  convertLessThanThousand(number) {
    let result = '';
    
    // Centaines
    const hundreds = Math.floor(number / 100);
    if (hundreds > 0) {
      if (hundreds === 1) {
        result = 'cent';
      } else {
        result = this.units[hundreds] + ' cent';
        if (number % 100 === 0 && hundreds > 1) {
          result += 's';
        }
      }
    }
    
    // Dizaines et unités
    const remainder = number % 100;
    if (remainder > 0) {
      if (result) result += ' ';
      
      if (remainder < 10) {
        result += this.units[remainder];
      } else if (remainder < 20) {
        result += this.teens[remainder - 10];
      } else {
        const tensDigit = Math.floor(remainder / 10);
        const unitsDigit = remainder % 10;
        
        if (tensDigit === 7 || tensDigit === 9) {
          // 70-79 et 90-99
          result += this.tens[tensDigit];
          if (tensDigit === 7) {
            result += unitsDigit === 1 ? ' et ' : '-';
            result += this.teens[unitsDigit];
          } else {
            result += '-' + this.teens[unitsDigit];
          }
        } else if (tensDigit === 8 && unitsDigit === 0) {
          // 80
          result += 'quatre-vingts';
        } else {
          result += this.tens[tensDigit];
          if (unitsDigit === 1 && tensDigit !== 8) {
            result += ' et un';
          } else if (unitsDigit > 0) {
            result += '-' + this.units[unitsDigit];
          }
        }
      }
    }
    
    return result;
  }

  convertToWords(amount) {
    if (amount === 0) return 'zéro euro';
    
    const euros = Math.floor(amount);
    const cents = Math.round((amount - euros) * 100);
    
    let result = '';
    
    // Millions
    const millions = Math.floor(euros / 1000000);
    if (millions > 0) {
      result = this.convertLessThanThousand(millions);
      result += millions === 1 ? ' million' : ' millions';
    }
    
    // Milliers
    const thousands = Math.floor((euros % 1000000) / 1000);
    if (thousands > 0) {
      if (result) result += ' ';
      if (thousands === 1) {
        result += 'mille';
      } else {
        result += this.convertLessThanThousand(thousands) + ' mille';
      }
    }
    
    // Centaines, dizaines et unités
    const remainder = euros % 1000;
    if (remainder > 0) {
      if (result) result += ' ';
      result += this.convertLessThanThousand(remainder);
    }
    
    // Ajout de "euro(s)"
    if (euros === 0) {
      result = 'zéro';
    }
    result += euros <= 1 ? ' euro' : ' euros';
    
    // Centimes
    if (cents > 0) {
      result += ' et ';
      if (cents === 1) {
        result += 'un centime';
      } else {
        result += this.convertLessThanThousand(cents) + ' centimes';
      }
    }
    
    // Mettre en majuscule la première lettre
    return result.charAt(0).toUpperCase() + result.slice(1);
  }
}

export default new NumberToWords();