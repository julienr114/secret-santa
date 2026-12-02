-- Les doublons d'une liste (ticket 203) : un même compte relié deux fois
-- dans une même liste (« Anaïs » d'une famille et « Moi » d'Anaïs).
-- Lecture seule. Julien décide quoi en faire ; rien n'est corrigé ici.
-- Avec --file, wrangler n'affiche pas les lignes d'un SELECT : coller la
-- requête ci-dessous dans --command, sur une seule ligne.
--   pnpm wrangler d1 execute secret-santa --remote --command "<la requête>"
-- (en local : --local)
SELECT
  list_id,
  title,
  account_id,
  COUNT(*) AS fois,
  GROUP_CONCAT(first_name, ' / ') AS prenoms
FROM (
  SELECT
    l.id AS list_id,
    l.title AS title,
    m.first_name AS first_name,
    CASE WHEN m.is_self = 1 THEN m.account_id ELSE m.linked_account_id END AS account_id
  FROM gift_list_people p
  JOIN family_members m ON m.id = p.member_id
  JOIN gift_lists l ON l.id = p.list_id
  WHERE m.placeholder = 0
)
WHERE account_id IS NOT NULL
GROUP BY list_id, account_id
HAVING COUNT(*) > 1
ORDER BY list_id;
