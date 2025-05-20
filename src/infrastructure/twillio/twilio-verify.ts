import twilio from 'twilio';
import { config } from '../../config';

const client = twilio(config.twilio.accountSid, config.twilio.authToken);
const verifyService = client.verify.v2.services(config.twilio.verifyServiceSid);

export const normalizePhoneNumber = (phoneNumber: string): string => {
    let normalizedNumber = phoneNumber.replace(/\D/g, ''); // Remove non-digit characters
    if (normalizedNumber.length === 10) {
        normalizedNumber = `+1${normalizedNumber}`; // Add country code for US numbers
    } else if (normalizedNumber.length === 11 && normalizedNumber.startsWith('1')) {
        normalizedNumber = `+${normalizedNumber}`; // Add '+' for US numbers with country code
    } else if (!normalizedNumber.startsWith('+')) {
        normalizedNumber = `+${normalizedNumber}`; // Add '+' for international numbers
    }
    return normalizedNumber;
}

export const sendVerificationCode = async (phoneNumber: string): Promise<boolean> => {
    try {
        await verifyService.verifications.create({
            to: normalizePhoneNumber(phoneNumber),
            channel: 'sms'
        });
        return true;
    } catch (error) {
        console.error('Error sending verification code:', error);
        return false;
    }
};

export const verifyCode = async (phoneNumber: string, code: string): Promise<boolean> => {
    try {
        const verification = await verifyService.verificationChecks.create({
            to: normalizePhoneNumber(phoneNumber),
            code: code
        });
        return verification.status === 'approved';
    } catch (error) {
        console.error('Error verifying code:', error);
        return false;
    }
};
