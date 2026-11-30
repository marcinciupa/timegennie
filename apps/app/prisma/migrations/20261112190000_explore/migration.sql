-- Explore (#T1553): Public or Link only for a shared creation, hearts, and what was made from an uploaded picture.
-- Only adds: four columns with defaults, one table, two indexes. Every link that exists stays Link only
-- (listedAt null), as it was promised when it was made. An image from before this migration starts with the new
-- columns at their defaults and never reads them.

ALTER TABLE "Generation" ADD COLUMN "listedAt" TIMESTAMP(3);
ALTER TABLE "Generation" ADD COLUMN "exploreBlockedAt" TIMESTAMP(3);
ALTER TABLE "Generation" ADD COLUMN "likeCount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Generation" ADD COLUMN "fromPhoto" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "Like" (
    "userId" TEXT NOT NULL,
    "generationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Like_pkey" PRIMARY KEY ("userId","generationId")
);

CREATE INDEX "Like_generationId_idx" ON "Like"("generationId");
CREATE INDEX "Like_userId_createdAt_idx" ON "Like"("userId", "createdAt");
CREATE INDEX "Generation_listedAt_idx" ON "Generation"("listedAt");
CREATE INDEX "Generation_likeCount_listedAt_idx" ON "Generation"("likeCount", "listedAt");

ALTER TABLE "Like" ADD CONSTRAINT "Like_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Like" ADD CONSTRAINT "Like_generationId_fkey" FOREIGN KEY ("generationId") REFERENCES "Generation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- What exists already: made from an uploaded picture (a photo to animate, an end frame, a face, reference pictures,
-- pictures to edit) …
UPDATE "Generation" SET "fromPhoto" = true
WHERE inputs IS NOT NULL AND jsonb_typeof(inputs) = 'object' AND (
     COALESCE(inputs->>'first', '') <> ''
  OR COALESCE(inputs->>'last', '') <> ''
  OR COALESCE(inputs->>'face', '') <> ''
  OR COALESCE(inputs->>'faceFile', '') <> ''
  OR (jsonb_typeof(inputs->'refs') = 'array' AND jsonb_array_length(inputs->'refs') > 0)
  OR (jsonb_typeof(inputs->'images') = 'array' AND jsonb_array_length(inputs->'images') > 0)
);

-- … or from something that was: the video that animates such an image, its HD version, a scene with a character whose
-- picture came from a photo. Chains are short (photo, character, frame, video, HD), so five rounds reach the end.
DO $$
BEGIN
  FOR round IN 1..5 LOOP
    UPDATE "Generation" g SET "fromPhoto" = true
    FROM "Generation" p
    WHERE g."fromPhoto" = false AND p."fromPhoto" = true AND (g."sourceId" = p.id OR g."parentId" = p.id);

    UPDATE "Generation" g SET "fromPhoto" = true
    FROM "CastItem" c JOIN "Generation" p ON p.id = c."generationId"
    WHERE g."fromPhoto" = false AND p."fromPhoto" = true
      AND g.inputs IS NOT NULL AND jsonb_typeof(g.inputs) = 'object' AND jsonb_typeof(g.inputs->'castIds') = 'array'
      AND g.inputs->'castIds' ? c.id;
  END LOOP;
END $$;
