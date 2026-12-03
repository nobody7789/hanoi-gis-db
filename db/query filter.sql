SELECT 'roads' AS bang, COUNT(*) FROM public.roads
UNION ALL SELECT 'buildings', COUNT(*) FROM public.buildings
UNION ALL SELECT 'points', COUNT(*) FROM public.points
UNION ALL SELECT 'pois', COUNT(*) FROM public.pois;

-- Tách loại tiện ích (quán, cafe...) từ cột other_tags ra cột riêng
ALTER TABLE public.points ADD COLUMN IF NOT EXISTS amenity text;
UPDATE public.points
SET amenity = substring(other_tags from '"amenity"=>"([^"]*)"');

-- Đếm nhà có hình học không hợp lệ
SELECT COUNT(*) FROM public.buildings WHERE NOT ST_IsValid(geom);

SELECT 'roads' AS bang, COUNT(*) AS tong,
       COUNT(*) FILTER (WHERE highway IN ('primary','secondary','tertiary','trunk','residential')) AS dung_dieu_kien
FROM public.roads
UNION ALL
SELECT 'buildings', COUNT(*), COUNT(*) FILTER (WHERE building IS NOT NULL)
FROM public.buildings
UNION ALL
SELECT 'points', COUNT(*), COUNT(*) FILTER (WHERE name IS NOT NULL)
FROM public.points;

DELETE FROM public.roads
WHERE highway IS NULL
   OR highway NOT IN ('primary','secondary','tertiary','trunk','residential');

DELETE FROM public.buildings WHERE building IS NULL;

DELETE FROM public.points WHERE name IS NULL;
