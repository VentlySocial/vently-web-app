import { ValidationError } from '../business-logic/base-service';

export const normalizePhoneNumber = (phoneNumber: string): string => {
    // Implement the normalization logic here
    let normalizedNumber = phoneNumber.replace(/\D/g, ''); // Remove non-digit characters
    if (normalizedNumber.length === 10) {
        normalizedNumber = `+1${normalizedNumber}`; // Add country code for US numbers
    } else if (normalizedNumber.length === 11 && normalizedNumber.startsWith('1')) {
        normalizedNumber = `+${normalizedNumber}`; // Add '+' for US numbers with country code
    } else {
        throw new ValidationError('Phone number must start with a US phone number');
    }
    return normalizedNumber;
}