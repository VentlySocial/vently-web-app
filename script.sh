# Delete all secrets
aws secretsmanager list-secrets \
    --query 'SecretList[*].Id' \
    --profile dev \
    --region us-west-1 \
    --output text | while read -r secret_name; do
    aws secretsmanager delete-secret \
        --secret-id "$secret_name" \
        --force-delete-without-recovery \
        --profile dev \
        --region us-west-1
    echo "Deleted secret: $secret_name"     
done



aws secretsmanager delete-secret \
        --secret-id "Vently-Twilio-Secret" \
        --force-delete-without-recovery \
        --profile dev \
        --region us-west-1


aws secretsmanager delete-secret \
        --secret-id "Vently-Twilio-VerifyServiceSid" \
        --force-delete-without-recovery \
        --profile dev \
        --region us-west-1

aws secretsmanager delete-secret \
        --secret-id "Vently-Twilio-AccountSid" \
        --force-delete-without-recovery \
        --profile dev \
        --region us-west-1


        # Create Twilio secrets
        aws secretsmanager create-secret \
            --name "vently/dev/twilio-account-sid" \
            --secret-string "***REMOVED***" \
            --profile dev \
            --region us-west-1

        aws secretsmanager create-secret \
            --name "vently/dev/twilio-auth-token" \
            --secret-string "***REMOVED***" \
            --profile dev \
            --region us-west-1

        aws secretsmanager create-secret \
            --name "vently/dev/twilio-verify-service-sid" \
            --secret-string "***REMOVED***" \
            --profile dev \
            --region us-west-1

        aws secretsmanager create-secret \
            --name "vently/dev/twilio-sid" \
            --secret-string "***REMOVED***" \
            --profile dev \
            --region us-west-1

        aws secretsmanager create-secret \
            --name "vently/dev/twilio-secret" \
            --secret-string "***REMOVED***" \
            --profile dev \
            --region us-west-1