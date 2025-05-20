import twilio from 'twilio';
import { config } from '../../config';

const client = twilio(config.twilio.accountSid, config.twilio.authToken);
const verifyService = client.verify.v2.services(config.twilio.verifyServiceSid);

export const sendVerificationCode = async (phoneNumber: string): Promise<boolean> => {
    try {
        await verifyService.verifications.create({
            to: phoneNumber,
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
            to: phoneNumber,
            code: code
        });
        return verification.status === 'approved';
    } catch (error) {
        console.error('Error verifying code:', error);
        return false;
    }
};
