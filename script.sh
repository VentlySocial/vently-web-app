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
            --secret-string "ACbeaf73be73e6648158e12705574a22d7" \
            --profile dev \
            --region us-west-1

        aws secretsmanager create-secret \
            --name "vently/dev/twilio-auth-token" \
            --secret-string "395b5cfe44b49b8e925deb57ef7270fb" \
            --profile dev \
            --region us-west-1

        aws secretsmanager create-secret \
            --name "vently/dev/twilio-verify-service-sid" \
            --secret-string "VAbf05b735012e8efbf78f2a58edaad3ed" \
            --profile dev \
            --region us-west-1

        aws secretsmanager create-secret \
            --name "vently/dev/twilio-sid" \
            --secret-string "SKf95ed999aa5eaee76ade4c075c9edf25" \
            --profile dev \
            --region us-west-1

        aws secretsmanager create-secret \
            --name "vently/dev/twilio-secret" \
            --secret-string "zWpcK83SzBgdBHtqX2RbIvKRDJt2MWJz" \
            --profile dev \
            --region us-west-1