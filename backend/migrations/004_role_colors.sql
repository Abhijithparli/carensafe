-- A colour per network role (same palette as tags), shown on the tree cards, chips and legends.
ALTER TABLE network_roles
    ADD COLUMN color text NOT NULL DEFAULT 'slate'
        CHECK (color IN ('slate', 'indigo', 'emerald', 'amber', 'rose', 'sky', 'violet', 'pink'));

-- Existing roles get a distinct colour by rank (rank 1 indigo, 2 violet, …; low ranks slate)
UPDATE network_roles
SET color = (ARRAY['indigo', 'violet', 'sky', 'emerald', 'amber', 'rose', 'pink', 'slate'])[LEAST(rank, 8)];
