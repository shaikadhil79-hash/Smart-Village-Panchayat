ALTER TABLE IF EXISTS certificate_applications
ALTER COLUMN user_id TYPE bigint
USING CASE
    WHEN user_id IS NULL THEN NULL
    WHEN trim(user_id::text) = '' THEN NULL
    WHEN trim(user_id::text) ~ '^[0-9]+$' THEN trim(user_id::text)::bigint
    ELSE NULL
END;

ALTER TABLE IF EXISTS certificate_applications
ALTER COLUMN assigned_officer_id TYPE bigint
USING CASE
    WHEN assigned_officer_id IS NULL THEN NULL
    WHEN trim(assigned_officer_id::text) = '' THEN NULL
    WHEN trim(assigned_officer_id::text) ~ '^[0-9]+$' THEN trim(assigned_officer_id::text)::bigint
    ELSE NULL
END;

ALTER TABLE IF EXISTS certificate_applications
ALTER COLUMN approved_by TYPE bigint
USING CASE
    WHEN approved_by IS NULL THEN NULL
    WHEN trim(approved_by::text) = '' THEN NULL
    WHEN trim(approved_by::text) ~ '^[0-9]+$' THEN trim(approved_by::text)::bigint
    ELSE NULL
END;
